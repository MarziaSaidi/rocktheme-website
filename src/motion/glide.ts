/**
 * Glides the page to `top` on a curve the camera's spring can follow: long
 * for far, short for near. The visitor's own scroll always wins over it.
 * Returns a function that stops the glide.
 */
export function glideTo(top: number): () => void {
  const from = window.scrollY;
  const distance = top - from;
  if (Math.abs(distance) < 2) return () => {};
  const duration = Math.min(1800, 700 + Math.abs(distance) * 0.25);
  const start = performance.now();
  let frame = requestAnimationFrame(function step(now) {
    const t = Math.min(1, (now - start) / duration);
    const eased = t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    window.scrollTo({ top: from + distance * eased, behavior: "instant" });
    if (t < 1) frame = requestAnimationFrame(step);
  });
  const stop = () => cancelAnimationFrame(frame);
  window.addEventListener("wheel", stop, { once: true, passive: true });
  window.addEventListener("touchstart", stop, { once: true, passive: true });
  return stop;
}
