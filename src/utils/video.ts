export async function preloadVideo(src: string): Promise<boolean> {
  try {
    const response = await fetchWithTimeout(src, 2500);
    const contentType = response.headers.get("content-type") ?? "";
    if (!response.ok || !contentType.includes("video/")) {
      return false;
    }
  } catch {
    return false;
  }

  return new Promise((resolve) => {
    const video = document.createElement("video");
    let settled = false;
    const finish = (available: boolean) => {
      if (settled) {
        return;
      }
      settled = true;
      window.clearTimeout(timeout);
      resolve(available);
    };
    const timeout = window.setTimeout(() => finish(false), 6000);
    video.preload = "metadata";
    video.muted = true;
    video.onloadedmetadata = () => finish(true);
    video.onerror = () => finish(false);
    video.src = src;
  });
}

async function fetchWithTimeout(src: string, timeoutMs: number) {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(src, {
      method: "HEAD",
      signal: controller.signal,
      cache: "no-store"
    });
  } finally {
    window.clearTimeout(timeout);
  }
}
