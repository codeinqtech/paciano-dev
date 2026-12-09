/**
 * Capture a poster frame from a local video file (admin upload).
 * Works without server ffmpeg — uses <video> + canvas in the browser.
 */
export async function captureVideoThumbnail(
  videoFile: File,
  options?: {
    seekSeconds?: number;
    maxWidth?: number;
    quality?: number;
  },
): Promise<File> {
  const seekSeconds = options?.seekSeconds ?? 0.35;
  const maxWidth = options?.maxWidth ?? 1200;
  const quality = options?.quality ?? 0.84;

  const objectUrl = URL.createObjectURL(videoFile);

  try {
    const video = document.createElement("video");
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.src = objectUrl;

    await waitForEvent(video, "loadeddata");

    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    const seekTo =
      duration > 0
        ? Math.min(Math.max(seekSeconds, 0), Math.max(duration - 0.05, 0))
        : 0;

    video.currentTime = seekTo;
    await waitForEvent(video, "seeked");

    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (vw < 1 || vh < 1) {
      throw new Error("Video has no readable dimensions.");
    }

    const scale = Math.min(1, maxWidth / vw);
    const w = Math.max(1, Math.round(vw * scale));
    const h = Math.max(1, Math.round(vh * scale));

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas not supported.");
    }

    ctx.drawImage(video, 0, 0, w, h);

    const blob = await canvasToWebpBlob(canvas, quality);
    if (!blob) {
      throw new Error("Could not encode thumbnail.");
    }

    const stem =
      videoFile.name.replace(/\.[^.]+$/i, "").trim() || "review_video";

    return new File([blob], `${stem}-thumb.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function waitForEvent(
  target: HTMLVideoElement,
  name: "loadeddata" | "seeked",
): Promise<void> {
  return new Promise((resolve, reject) => {
    const onOk = () => {
      cleanup();
      resolve();
    };
    const onErr = () => {
      cleanup();
      reject(new Error(`Video ${name} failed.`));
    };
    const cleanup = () => {
      target.removeEventListener(name, onOk);
      target.removeEventListener("error", onErr);
    };

    target.addEventListener(name, onOk, { once: true });
    target.addEventListener("error", onErr, { once: true });
  });
}

function canvasToWebpBlob(
  canvas: HTMLCanvasElement,
  quality: number,
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/webp", quality);
  });
}