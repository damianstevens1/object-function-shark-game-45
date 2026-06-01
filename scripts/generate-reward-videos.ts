import { readFileSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { questions } from "../src/data/questions";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");
const imageDir = join(root, "public", "assets", "images");
const videoReferenceDir = join(root, "public", "assets", "video-references");
const videoDir = join(root, "public", "assets", "videos");
const candidateVideoDir = join(root, "public", "assets", "video-candidates");
const force = process.argv.includes("--force");
const publish = process.argv.includes("--publish");
const only = getArgValue("--only");
const limit = Number(getArgValue("--limit") ?? 0);

const API_BASE = "https://api.x.ai/v1";
const MODEL = "grok-imagine-video";
const VIDEO_DURATION_SECONDS = 6;
const VIDEO_LENGTH_GUIDANCE =
  "Target 4-6 seconds. A 3-8 second result is acceptable if the action is clear. Start the main action within the first 1-2 seconds and avoid unnecessary dead time.";
const VIDEO_QUALITY_PRIORITIES =
  "Priority order: obvious object, obvious action/function, not creepy or confusing, mostly stable camera, consistent object, reasonably short and usable, style consistent enough with the app.";

type StartResponse = {
  request_id?: string;
  id?: string;
  error?: { message?: string };
};

type PollResponse = {
  status?: string;
  video?: { url?: string };
  output?: { url?: string };
  url?: string;
  error?: { message?: string };
};

loadLocalEnv();

const apiKey = process.env.XAI_API_KEY;
if (!apiKey) {
  console.error("Missing XAI_API_KEY. Set it in your shell or local .env file before running.");
  process.exit(1);
}

const outputDir = publish ? videoDir : candidateVideoDir;
mkdirSync(outputDir, { recursive: true });

const targets = questions.filter((question) => !only || question.correct.id === only);
const selectedTargets = limit > 0 ? targets.slice(0, limit) : targets;

if (only && targets.length === 0) {
  console.error(`No question found for --only ${only}`);
  process.exit(1);
}

for (const question of selectedTargets) {
  const answerId = question.correct.id;
  const imagePath = getReferenceImagePath(answerId);
  const outputPath = join(outputDir, `${answerId}.mp4`);

  if (existsSync(outputPath) && !force) {
    console.log(`skip ${answerId}: ${publish ? "published video" : "review candidate"} already exists`);
    continue;
  }

  if (!existsSync(imagePath)) {
    console.warn(`skip ${answerId}: missing image ${imagePath}`);
    continue;
  }

  try {
    console.log(`start ${answerId}: ${question.videoAction}`);
    const dataUri = imageToDataUri(imagePath);
    const prompt = buildPrompt(question.videoAction, answerId);
    const requestId = await startVideoRequest(prompt, dataUri);
    const videoUrl = await pollForVideo(requestId);
    await downloadVideo(videoUrl, outputPath);
    console.log(`saved ${publish ? "published video" : "review candidate"} ${answerId}: ${outputPath}`);
    if (!publish) {
      console.log(`review first; publish only approved files to ${videoDir}`);
    }
  } catch (error) {
    console.warn(`failed ${answerId}: ${error instanceof Error ? error.message : String(error)}`);
  }
}

function getReferenceImagePath(answerId: string) {
  const framedReference = join(videoReferenceDir, `${answerId}.jpg`);
  if (existsSync(framedReference)) {
    return framedReference;
  }

  return join(imageDir, `${answerId}.jpg`);
}

function buildPrompt(action: string, answerId: string) {
  if (answerId === "vacuum") {
    return [
      `Create a child-friendly toddler learning video from this reference image. ${VIDEO_LENGTH_GUIDANCE}`,
      VIDEO_QUALITY_PRIORITIES,
      "Use the reference as the main visual style and keep the vacuum easy to recognize.",
      "Keep the vacuum mostly visible with comfortable space around it. Avoid awkward zooming, cropping, pasted-photo borders, or inset-window effects.",
      "The scene should show one clear vacuum, not a confusing duplicate or split-screen layout.",
      "Show the vacuum gently being pushed forward and back on a clean floor.",
      "A partial hand, forearm, or lower legs may appear if it helps show the function, but avoid faces or extra distracting objects.",
      "Preserve the vacuum's identity, shape, color, and appearance. Use gentle motion, a mostly stable camera, a clean bright background, no text, no logos, no scary movement, and no morphing."
    ].join(" ");
  }

  return [
    `Create a child-friendly toddler learning video from this reference image. ${VIDEO_LENGTH_GUIDANCE}`,
    VIDEO_QUALITY_PRIORITIES,
    "Preserve the object's identity, shape, color, and appearance.",
    `Show the object performing this action: ${action}.`,
    "Keep the main object easy to recognize and mostly visible. Avoid awkward zooming, important cropping, picture-in-picture, inset-window effects, or confusing duplicates.",
    "If a person is needed to show the function, a simple partial hand, forearm, or lower legs is fine; avoid faces and extra distracting objects.",
    "Use a clean bright background, mostly stable camera, smooth gentle motion, no text, no logos, no scary movement, no morphing, and no extra confusing objects."
  ].join(" ");
}

async function startVideoRequest(prompt: string, imageUrl: string) {
  const response = await fetch(`${API_BASE}/videos/generations`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      image: { url: imageUrl },
      duration: VIDEO_DURATION_SECONDS
    })
  });

  const payload = (await response.json().catch(() => ({}))) as StartResponse;
  if (!response.ok) {
    throw new Error(payload.error?.message ?? `xAI start request failed with ${response.status}`);
  }

  const requestId = payload.request_id ?? payload.id;
  if (!requestId) {
    throw new Error("xAI response did not include a request id");
  }

  return requestId;
}

async function pollForVideo(requestId: string) {
  const started = Date.now();
  const timeoutMs = 10 * 60 * 1000;

  while (Date.now() - started < timeoutMs) {
    await wait(5000);
    const response = await fetch(`${API_BASE}/videos/${requestId}`, {
      headers: { "Authorization": `Bearer ${apiKey}` }
    });
    const payload = (await response.json().catch(() => ({}))) as PollResponse;

    if (!response.ok) {
      throw new Error(payload.error?.message ?? `xAI poll failed with ${response.status}`);
    }

    const status = String(payload.status ?? "").toLowerCase();
    if (["done", "completed", "succeeded", "success"].includes(status)) {
      const url = payload.video?.url ?? payload.output?.url ?? payload.url;
      if (!url) {
        throw new Error("video completed but no URL was returned");
      }
      return url;
    }

    if (["failed", "expired", "canceled", "cancelled"].includes(status)) {
      throw new Error(`video request ${status}`);
    }

    console.log(`poll ${requestId}: ${status || "pending"}`);
  }

  throw new Error(`timed out waiting for ${requestId}`);
}

async function downloadVideo(url: string, outputPath: string) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`video download failed with ${response.status}`);
  }
  const bytes = Buffer.from(await response.arrayBuffer());
  writeFileSync(outputPath, bytes);
}

function imageToDataUri(path: string) {
  const bytes = readFileSync(path);
  return `data:image/jpeg;base64,${bytes.toString("base64")}`;
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function loadLocalEnv() {
  const envPath = join(root, ".env");
  if (!existsSync(envPath)) {
    return;
  }

  const lines = readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }
    const separator = trimmed.indexOf("=");
    if (separator === -1) {
      continue;
    }
    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim().replace(/^['"]|['"]$/g, "");
    process.env[key] ??= value;
  }
}

function getArgValue(name: string) {
  const equalsArg = process.argv.find((arg) => arg.startsWith(`${name}=`));
  if (equalsArg) {
    return equalsArg.slice(name.length + 1);
  }

  const index = process.argv.indexOf(name);
  if (index >= 0) {
    return process.argv[index + 1];
  }

  return undefined;
}
