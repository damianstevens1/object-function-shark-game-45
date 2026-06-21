let audioContext: AudioContext | null = null;
let currentAudio: HTMLAudioElement | null = null;
const activeAudio = new Map<HTMLAudioElement, () => void>();
const decodedAudioCache = new Map<string, Promise<AudioBuffer>>();
let speechTimer: number | null = null;
let speechCancel: (() => void) | null = null;
let playToken = 0;
let stopCurrentEffect: (() => void) | null = null;
let stopCurrentPromptAudio: (() => void) | null = null;

export type PlaybackResult = "completed" | "failed" | "cancelled";

function getAudioContext() {
  audioContext ??= new AudioContext();
  return audioContext;
}

export async function unlockAudioPlayback() {
  const ctx = getAudioContext();
  await resumeAudioContext(ctx);
  const now = ctx.currentTime;
  const source = ctx.createBufferSource();
  const gain = ctx.createGain();
  source.buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * 0.025)), ctx.sampleRate);
  gain.gain.setValueAtTime(0.0001, now);
  source.connect(gain);
  gain.connect(ctx.destination);
  source.start(now);
  source.stop(now + 0.025);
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

  const played = await playDecodedAudioToEnd(src, token);
  if (played === "failed" && token === playToken) {
    return speakCardText(fallbackText, {}, token);
  }

  return played;
}

export function preloadSharkBiteSound() {
  getAudioContext();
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
    let safetyTimer: number | null = null;
    const finish = (result: PlaybackResult) => {
      if (settled) {
        return;
      }
      settled = true;
      if (safetyTimer) {
        window.clearTimeout(safetyTimer);
      }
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
      safetyTimer = window.setTimeout(() => finish("failed"), estimateSpeechMsFromText(text) + 1800);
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

  if (stopCurrentPromptAudio) {
    stopCurrentPromptAudio();
    stopCurrentPromptAudio = null;
  }

  if (stopCurrentEffect) {
    stopCurrentEffect();
    stopCurrentEffect = null;
  }

  if ("speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export async function playSuccessSound() {
  const ctx = getAudioContext();
  await resumeAudioContext(ctx);
  const now = ctx.currentTime;
  playTone(ctx, 523.25, now, 0.11, 0.08);
  playTone(ctx, 659.25, now + 0.11, 0.12, 0.08);
  playTone(ctx, 783.99, now + 0.23, 0.16, 0.09);
}

export async function playSharkTreatSound() {
  const ctx = getAudioContext();
  await resumeAudioContext(ctx);
  const now = ctx.currentTime;
  [0, 0.18, 0.36].forEach((offset) => {
    playTone(ctx, 180, now + offset, 0.045, 0.075, "square");
    playTone(ctx, 140, now + offset + 0.055, 0.035, 0.045, "triangle");
  });
  playTone(ctx, 740, now + 0.56, 0.11, 0.045, "sine");
}

export async function playSharkBiteSound() {
  const ctx = getAudioContext();
  await resumeAudioContext(ctx);
  return playProceduralBiteEffect(ctx);
}

export async function playTryAgainSound() {
  const ctx = getAudioContext();
  await resumeAudioContext(ctx);
  const now = ctx.currentTime;
  playTone(ctx, 349.23, now, 0.12, 0.045, "sine");
  playTone(ctx, 293.66, now + 0.12, 0.16, 0.04, "sine");
}

function playProceduralBiteEffect(ctx: AudioContext): Promise<PlaybackResult> {
  return new Promise((resolve) => {
    const sources: AudioScheduledSourceNode[] = [];
    const cleanupNodes: AudioNode[] = [];
    let finishTimer: number | null = null;
    let settled = false;

    const finish = (result: PlaybackResult) => {
      if (settled) {
        return;
      }
      settled = true;
      if (finishTimer) {
        window.clearTimeout(finishTimer);
      }
      if (stopCurrentEffect === stopEffect) {
        stopCurrentEffect = null;
      }
      cleanupNodes.forEach((node) => {
        try {
          node.disconnect();
        } catch {
          // Nodes may already be disconnected by the browser after ending.
        }
      });
      resolve(result);
    };

    const stopEffect = () => {
      sources.forEach((source) => {
        try {
          source.stop();
        } catch {
          // The sound may already have finished.
        }
      });
      finish("cancelled");
    };

    try {
      const now = ctx.currentTime + 0.02;
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.88, now);
      master.gain.setValueAtTime(0.88, now + 0.56);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.78);
      master.connect(ctx.destination);
      cleanupNodes.push(master);

      scheduleBiteTone(ctx, master, sources, cleanupNodes, now, 130, 62, 0.11, 0.44, "square");
      scheduleBiteTone(ctx, master, sources, cleanupNodes, now + 0.12, 98, 54, 0.13, 0.33, "triangle");
      scheduleBiteTone(ctx, master, sources, cleanupNodes, now + 0.31, 118, 66, 0.10, 0.26, "square");
      scheduleBiteTone(ctx, master, sources, cleanupNodes, now + 0.48, 440, 220, 0.08, 0.1, "sine");

      scheduleCrunchBurst(ctx, master, sources, cleanupNodes, now + 0.02, 0.08, 0.42, 1800, 1.4);
      scheduleCrunchBurst(ctx, master, sources, cleanupNodes, now + 0.17, 0.13, 0.55, 1250, 1.7);
      scheduleCrunchBurst(ctx, master, sources, cleanupNodes, now + 0.33, 0.16, 0.46, 2300, 1.2);
      scheduleCrunchBurst(ctx, master, sources, cleanupNodes, now + 0.51, 0.11, 0.28, 2850, 1);

      stopCurrentEffect = stopEffect;
      finishTimer = window.setTimeout(() => finish("completed"), 860);
    } catch {
      finish("failed");
    }
  });
}

function scheduleBiteTone(
  ctx: AudioContext,
  destination: AudioNode,
  sources: AudioScheduledSourceNode[],
  cleanupNodes: AudioNode[],
  startTime: number,
  startFrequency: number,
  endFrequency: number,
  duration: number,
  volume: number,
  type: OscillatorType
) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFrequency, startTime);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  oscillator.connect(gain);
  gain.connect(destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.03);
  sources.push(oscillator);
  cleanupNodes.push(oscillator, gain);
}

function scheduleCrunchBurst(
  ctx: AudioContext,
  destination: AudioNode,
  sources: AudioScheduledSourceNode[],
  cleanupNodes: AudioNode[],
  startTime: number,
  duration: number,
  volume: number,
  frequency: number,
  q: number
) {
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  source.buffer = createNoiseBuffer(ctx, duration);
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(frequency, startTime);
  filter.Q.setValueAtTime(q, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(destination);
  source.start(startTime);
  source.stop(startTime + duration + 0.02);
  sources.push(source);
  cleanupNodes.push(source, filter, gain);
}

function createNoiseBuffer(ctx: AudioContext, duration: number) {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const channel = buffer.getChannelData(0);

  for (let i = 0; i < sampleCount; i += 1) {
    const envelope = 1 - i / sampleCount;
    channel[i] = (Math.random() * 2 - 1) * envelope;
  }

  return buffer;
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

async function playDecodedAudioToEnd(src: string, token: number): Promise<PlaybackResult> {
  try {
    const ctx = getAudioContext();
    const ready = await resumeAudioContext(ctx);
    if (!ready) {
      return "failed";
    }
    if (token !== playToken) {
      return "cancelled";
    }

    const buffer = await loadDecodedAudio(src);
    if (token !== playToken) {
      return "cancelled";
    }

    return new Promise<PlaybackResult>((resolve) => {
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();
      let settled = false;
      let endTimer: number | null = null;

      const finish = (result: PlaybackResult) => {
        if (settled) {
          return;
        }
        settled = true;
        if (endTimer) {
          window.clearTimeout(endTimer);
        }
        if (stopCurrentPromptAudio === stopAudio) {
          stopCurrentPromptAudio = null;
        }
        try {
          source.disconnect();
          gain.disconnect();
        } catch {
          // The browser may disconnect ended nodes first.
        }
        resolve(result);
      };

      const stopAudio = () => {
        try {
          source.stop();
        } catch {
          // The source may not have started yet or may already have ended.
        }
        finish("cancelled");
      };

      try {
        source.buffer = buffer;
        gain.gain.setValueAtTime(1, ctx.currentTime);
        source.connect(gain);
        gain.connect(ctx.destination);
        source.onended = () => finish("completed");
        stopCurrentPromptAudio = stopAudio;
        source.start();
        endTimer = window.setTimeout(() => finish("completed"), buffer.duration * 1000 + 350);
      } catch {
        finish("failed");
      }
    });
  } catch {
    return "failed";
  }
}

async function loadDecodedAudio(src: string) {
  const cached = decodedAudioCache.get(src);
  if (cached) {
    return cached;
  }

  const loaded = fetch(src, { cache: "force-cache" })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`Unable to load ${src}`);
      }
      return response.arrayBuffer();
    })
    .then((data) => getAudioContext().decodeAudioData(data));

  decodedAudioCache.set(src, loaded);
  return loaded;
}

async function resumeAudioContext(ctx: AudioContext) {
  if (ctx.state === "running") {
    return true;
  }

  try {
    await Promise.race([ctx.resume(), wait(450)]);
  } catch {
    return false;
  }

  return String(ctx.state) === "running";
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

function estimateSpeechMsFromText(text: string) {
  const wordCount = String(text || "").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1400, wordCount * 430);
}
