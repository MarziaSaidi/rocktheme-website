"use client";

import { useEffect } from "react";

import { createFrameGuard } from "./frameGuard";
import { createPointerSource } from "./pointerSource";

/**
 * Contact: the invitation answers back (docs/typography-motion-system.md, §5).
 *
 * - The headline: once its ripple has finished (never during it), moonlight
 *   follows the pointer across the letters. Anton has no axes, so light is
 *   all it does.
 *
 * Mouse only, and only while the footer is on screen; boxes are read when the
 * pointer arrives and on scroll or resize, never once per frame. Every loop
 * parks when settled, and the headline goes back to plain type. If frames
 * start to slip while it answers (the shared frame guard, frameGuard.ts), it
 * lets go and rests for the visit, as the hero's field does.
 */

/**
 * The headline's light: its margin, in px, and strength. 65% of the first
 * cut (0.7), so it answers the pointer without competing with the headline.
 */
const HEADLINE = { pad: 40, light: 0.455 };

export function ContactListen({ targetId }: Readonly<{ targetId: string }>) {
  useEffect(() => {
    const heading = document.getElementById(targetId);
    const footer = heading?.closest("footer");
    const capable = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
    );
    if (!heading || !footer || !capable.matches) return;
    const inners = [...heading.querySelectorAll<HTMLElement>("[data-line-inner]")];

    // Boxes, read when needed and dropped on scroll or resize.
    let boxes: {
      heading: DOMRect;
      inners: DOMRect[];
    } | null = null;
    const read = () =>
      (boxes ??= {
        heading: heading.getBoundingClientRect(),
        inners: inners.map((inner) => inner.getBoundingClientRect()),
      });

    let px = 0;
    let py = 0;
    // Headline light.
    let lit = false;
    let light = 0;
    let lightTarget = 0;
    let lx = 0;
    let ly = 0;
    let frame = 0;
    let last = 0;

    const ripple = () => heading.dataset.ripple === "done";

    const clearHeadline = () => {
      if (!lit) return;
      lit = false;
      inners.forEach((inner) => {
        for (const property of [
          "color",
          "background-image",
          "-webkit-background-clip",
          "background-clip",
        ]) {
          inner.style.removeProperty(property);
        }
        if (!inner.getAttribute("style")) inner.removeAttribute("style");
      });
    };

    const paint = () => {
      // Headline: a soft disc of moonlight over the porcelain fill.
      if (light > 0.002 && ripple()) {
        const { inners: rects } = read();
        lit = true;
        inners.forEach((inner, index) => {
          const box = rects[index]!;
          const alpha = Math.round(light * HEADLINE.light * 100);
          inner.style.color = "transparent";
          inner.style.setProperty("-webkit-background-clip", "text");
          inner.style.backgroundClip = "text";
          inner.style.backgroundImage = `radial-gradient(1.4em 1.1em at ${(lx - box.left).toFixed(1)}px ${(ly - box.top).toFixed(1)}px, color-mix(in srgb, var(--color-text-moonlit) ${alpha}%, transparent) 0%, transparent 100%), linear-gradient(var(--color-text-primary), var(--color-text-primary))`;
        });
      } else {
        clearHeadline();
      }
    };

    const guard = createFrameGuard();
    // The guard tripped: the light lets go, then parks.
    const rest = () => {
      footer.dataset.contactGuard = "tripped";
      lightTarget = 0;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - (last || now)) / 1000, 1 / 30) || 1 / 60;
      if (last !== 0 && !guard.tripped && guard.sample(now - last)) rest();
      last = now;
      if (!ripple()) {
        light = 0;
        lightTarget = 0;
      }
      const follow = 1 - Math.exp(-10 * dt);
      lx += (px - lx) * follow;
      ly += (py - ly) * follow;
      light += (lightTarget - light) * (1 - Math.exp(-(lightTarget > light ? 7 : 3.5) * dt));
      paint();
      const moving =
        Math.abs(lightTarget - light) > 0.002 ||
        (light > 0.002 && Math.abs(px - lx) + Math.abs(py - ly) > 0.3);
      if (moving) {
        frame = requestAnimationFrame(tick);
      } else {
        frame = 0;
        last = 0;
        // Settled exactly, so nothing is left a hair off its shipped pose.
        if (lightTarget === 0) light = 0;
        paint();
      }
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const pointer = createPointerSource();
    let unsubscribe: (() => void) | null = null;
    const onPointer = (sample: { x: number; y: number; inside: boolean }) => {
      if (guard.tripped) return;
      px = sample.x;
      py = sample.y;
      const box = read();
      // The headline, after its ripple.
      const h = box.heading;
      const nearHeading =
        sample.inside &&
        ripple() &&
        px > h.left - HEADLINE.pad &&
        px < h.right + HEADLINE.pad &&
        py > h.top - HEADLINE.pad &&
        py < h.bottom + HEADLINE.pad;
      if (nearHeading && lightTarget === 0 && light < 0.02) {
        lx = px;
        ly = py;
      }
      lightTarget = nearHeading ? 1 : 0;
      wake();
    };

    // Listening only while the footer is on screen.
    const visible = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        boxes = null;
        unsubscribe ??= pointer.subscribe(onPointer);
      } else {
        unsubscribe?.();
        unsubscribe = null;
        lightTarget = 0;
        wake();
      }
    });
    visible.observe(footer);
    const forget = () => {
      boxes = null;
    };
    // The ripple replays each time the invitation returns: the light never plays over it.
    const rippleWatch = new MutationObserver(() => {
      if (!ripple()) {
        light = 0;
        lightTarget = 0;
        clearHeadline();
      }
    });
    rippleWatch.observe(heading, { attributes: true, attributeFilter: ["data-ripple"] });
    window.addEventListener("scroll", forget, { passive: true });
    window.addEventListener("resize", forget);

    return () => {
      visible.disconnect();
      rippleWatch.disconnect();
      unsubscribe?.();
      pointer.destroy();
      window.removeEventListener("scroll", forget);
      window.removeEventListener("resize", forget);
      if (frame) cancelAnimationFrame(frame);
      light = 0;
      paint();
      delete footer.dataset.contactGuard;
    };
  }, [targetId]);

  return null;
}
