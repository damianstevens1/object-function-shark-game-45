let audioContext: AudioContext | null = null;
let currentAudio: HTMLAudioElement | null = null;
const activeAudio = new Map<HTMLAudioElement, () => void>();
let speechTimer: number | null = null;
let speechCancel: (() => void) | null = null;
let playToken = 0;

export type PlaybackResult = "completed" | "failed" | "cancelled";

function getAudioContext() {
  audioContext ??= new AudioContext();
  return audioContext;
}

type PlayAudioOptions = {
  delayMs?: number;
};

export async function playAudioOrSpeak(src: string, fallbackText: string, options: PlayAudioOptions = {}) {
  stopSpokenAudio();
  const token = ++playToken;
  await wait(options.delayMs ?? 1000);
  if (token !== playToken) {
    return "cancelled";
  }

  const hasAudioFile = await audioFileExists(src);
  if (token !== playToken) {
    return "cancelled";
  }

  if (!hasAudioFile) {
    return speakCardText(fallbackText, {}, token);
  }

  const played = await playFileToEnd(src, token);
  if (played === "failed" && token === playToken) {
    return speakCardText(fallbackText, {}, token);
  }

  return played;
}

type SpeakOptions = {
  delayMs?: number;
  voiceStyle?: "boy" | "girl" | "warm_adult" | "neutral";
};

export function speakCardText(text: string, options: SpeakOptions = {}, existingToken?: number) {
  if (!("speechSynthesis" in window)) {
    return Promise.resolve<PlaybackResult>("failed");
  }

  const token = existingToken ?? beginNewPlayback();
  return new Promise<PlaybackResult>((resolve) => {
    let settled = false;
    const finish = (result: PlaybackResult) => {
      if (settled) {
        return;
      }
      settled = true;
      speechCancel = null;
      resolve(result);
    };
    speechCancel = () => finish("cancelled");
    speechTimer = window.setTimeout(() => {
      if (token !== playToken) {
        finish("cancelled");
        return;
      }

    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const preferred = pickLandonStyleVoice(voices);

    if (preferred) {
      utterance.voice = preferred;
    }

    utterance.rate = options.voiceStyle === "warm_adult" ? 0.86 : 0.92;
    utterance.pitch =
      options.voiceStyle === "girl"
        ? 1.16
        : options.voiceStyle === "boy"
          ? 1.04
          : options.voiceStyle === "warm_adult"
            ? 0.96
            : 1;
    utterance.volume = 1;
      utterance.onend = () => finish("completed");
      utterance.onerror = () => finish("failed");
    window.speechSynthesis.speak(utterance);
    }, options.delayMs ?? 0);
  });
}

function beginNewPlayback() {
  stopSpokenAudio();
  playToken += 1;
  return playToken;
}

export function stopSpokenAudio() {
  playToken += 1;
  if (speechTimer) {
    window.clearTimeout(speechTimer);
    speechTimer = null;
  }
  if (speechCancel) {
    speechCancel();
    speechCancel = null;
  }

  if (currentAudio) {
    pauseAndUnload(currentAudio);
    currentAudio = null;
  }

  activeAudio.forEach((cancel, audio) => {
    pauseAndUnload(audio);
    cancel();
  });
  activeAudio.clear();

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export async function playSuccessSound() {
  const ctx = getAudioContext();
  await ctx.resume();
  const now = ctx.currentTime;
  playTone(ctx, 523.25, now, 0.11, 0.08);
  playTone(ctx, 659.25, now + 0.11, 0.12, 0.08);
  playTone(ctx, 783.99, now + 0.23, 0.16, 0.09);
}

export async function playSharkTreatSound() {
  const ctx = getAudioContext();
  await ctx.resume();
  const now = ctx.currentTime;
  [0, 0.18, 0.36].forEach((offset) => {
    playTone(ctx, 180, now + offset, 0.045, 0.075, "square");
    playTone(ctx, 140, now + offset + 0.055, 0.035, 0.045, "triangle");
  });
  playTone(ctx, 740, now + 0.56, 0.11, 0.045, "sine");
}

export async function playTryAgainSound() {
  const ctx = getAudioContext();
  await ctx.resume();
  const now = ctx.currentTime;
  playTone(ctx, 349.23, now, 0.12, 0.045, "sine");
  playTone(ctx, 293.66, now + 0.12, 0.16, 0.04, "sine");
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  startTime: number,
  duration: number,
  volume: number,
  type: OscillatorType = "triangle"
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
}

function playFileToEnd(src: string, token: number): Promise<PlaybackResult> {
  return new Promise((resolve) => {
    const audio = new Audio(src);
    let settled = false;
    let started = false;
    let endTimer: number | null = null;
    const startTimer = window.setTimeout(() => {
      if (!started) {
        finish("failed");
      }
    }, 3000);
    const finish = (result: PlaybackResult) => {
      if (settled) {
        return;
      }
      settled = true;
      window.clearTimeout(startTimer);
      if (endTimer) {
        window.clearTimeout(endTimer);
      }
      activeAudio.delete(audio);
      if (currentAudio === audio) {
        currentAudio = null;
      }
      resolve(result);
    };
    currentAudio = audio;
    activeAudio.set(audio, () => finish("cancelled"));
    audio.preload = "auto";
    audio.oncanplay = () => {
      if (token !== playToken || !activeAudio.has(audio)) {
        pauseAndUnload(audio);
        finish("cancelled");
        return;
      }
      started = true;
      const durationMs = Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration * 1000
        : estimateSpeechMsFromSrc(src);
      endTimer = window.setTimeout(() => finish("completed"), durationMs + 700);
      audio
        .play()
        .then(() => undefined)
        .catch(() => finish("failed"));
    };
    audio.onended = () => finish("completed");
    audio.onerror = () => finish("failed");
    audio.load();
  });
}

function pauseAndUnload(audio: HTMLAudioElement) {
  audio.pause();
  try {
    audio.currentTime = 0;
  } catch {
    // Some browsers throw if the media has not loaded metadata yet.
  }
  audio.removeAttribute("src");
  audio.load();
}

async function audioFileExists(src: string) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 900);

  try {
    const response = await fetch(src, {
      method: "HEAD",
      cache: "no-store",
      signal: controller.signal
    });
    return response.ok;
  } catch {
    return src.endsWith(".mp3");
  } finally {
    window.clearTimeout(timeout);
  }
}

function pickLandonStyleVoice(voices: SpeechSynthesisVoice[]) {
  return [...voices].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? null;
}

function scoreVoice(voice: SpeechSynthesisVoice) {
  const name = voice.name.toLowerCase();
  const lang = voice.lang.toLowerCase();
  let score = 0;

  if (lang.startsWith("en-us")) score += 8;
  else if (lang.startsWith("en")) score += 4;
  if (/andrew|brian|christopher|guy|roger|eric|steffan/.test(name)) score += 10;
  if (/ana|samantha|ava|zoe|aria|allison|jenny|emma/.test(name)) score -= 6;
  if (/natural|neural|premium|enhanced/.test(name)) score += 4;
  if (/compact|default|microsoft david/.test(name)) score -= 4;

  return score;
}

function wait(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

function estimateSpeechMsFromSrc(src: string) {
  if (/\/a04\.mp3$/.test(src)) {
    return 4500;
  }

  if (/\/a\d+\.mp3$/.test(src)) {
    return 3800;
  }

  return 3400;
}
