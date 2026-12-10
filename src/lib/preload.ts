"use client";

// One-shot signal: "the first scene's opening frames are decoded".
// ImageSequence (with `preload`) resolves it; Preloader and the hero intro wait for it.
let resolveReady: () => void = () => {};

export const firstFramesReady = new Promise<void>((resolve) => {
  resolveReady = resolve;
});

export const markFirstFramesReady = () => resolveReady();

/** Wait until the first `n` images have loaded and decoded (errors count as done). */
export const waitForFrames = (imgs: HTMLImageElement[], n = 30) =>
  Promise.all(imgs.slice(0, n).map((im) => im.decode().catch(() => {}))).then(() => undefined);
