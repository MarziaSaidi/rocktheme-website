"use client";

import { useEffect } from "react";

import { createPointerSource } from "./pointerSource";

/**
 * Gold site pointer, with backdrop-adaptive colors on case studies.
 *
 * The centre point is written straight from the pointer sample with no easing,
 * so it is always exactly under the physical cursor. Only the ring eases, and
 * only slightly, which is what the direction means by the cursor never lagging
 * far enough to feel inaccurate.
 *
 * It only appears for a fine pointer. On touch and pen the native cursor and
 * default behaviour are untouched, and the native cursor is only hidden once
 * this component has actually painted a ring.
 *
 * Its size says what is under it (docs/typography-motion-system.md, §5): at
 * rest the 48px ring; over a link it tightens a little rather than growing
 * over the label; over an important action (`data-cursor="action"`) it
 * tightens further and brightens; pressed, it contracts toward the dot. The
 * ring is always 48px in layout and changes size by `scale` (cursor.css), so
 * nothing is laid out per frame; this loop only eases the position.
 */

const INTERACTIVE_SELECTOR =
  'a[href], button, [role="button"], input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
const ACTION_SELECTOR = '[data-cursor="action"]';
/** Controls that answer the pointer themselves: the ring steps aside. */
const BARE_SELECTOR = '[data-cursor="bare"]';

type CursorTarget = "action" | "link" | "bare" | null;

/** Ring easing per frame. Low enough to feel weighted, high enough to track. */
const RING_EASE = 0.22;

function targetOf(element: Element | null): CursorTarget {
  if (!element) return null;
  if (element.closest(BARE_SELECTOR)) return "bare";
  if (element.closest(ACTION_SELECTOR)) return "action";
  if (element.closest(INTERACTIVE_SELECTOR)) return "link";
  return null;
}

export function CustomCursor() {
  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let root: HTMLDivElement | null = null;
    let ring: HTMLDivElement | null = null;
    let dot: HTMLDivElement | null = null;
    let keyline: HTMLDivElement | null = null;
    let contentObserver: MutationObserver | null = null;
    let pointerSource: ReturnType<typeof createPointerSource> | null = null;
    let unsubscribe: (() => void) | null = null;
    let frame = 0;
    let hitTestTimer = 0;

    let ringX = 0;
    let ringY = 0;
    let pointerX = 0;
    let pointerY = 0;
    let target: CursorTarget = null;
    let visible = false;

    const tick = () => {
      if (!ring || !dot) {
        frame = 0;
        return;
      }

      const ease = reducedMotion.matches ? 1 : RING_EASE;
      ringX += (pointerX - ringX) * ease;
      ringY += (pointerY - ringY) * ease;

      // The `translate` property, not `transform`: it applies after the ring's
      // `scale`, so a size change never moves the ring off the pointer.
      ring.style.translate = `${ringX.toFixed(2)}px ${ringY.toFixed(2)}px`;
      // Case studies keep the native pointer for immediate, precise targeting;
      // their dot is a softly following secondary mark. Elsewhere the dot
      // remains immediate because it is still the primary custom pointer.
      const follows = document.documentElement.hasAttribute("data-reel");
      dot.style.transform = `translate3d(${(follows ? ringX : pointerX).toFixed(2)}px, ${(follows ? ringY : pointerY).toFixed(2)}px, 0) translate(-50%, -50%)`;
      if (keyline) keyline.style.transform = dot.style.transform;

      const settled = Math.abs(pointerX - ringX) < 0.1 && Math.abs(pointerY - ringY) < 0.1;

      frame = settled ? 0 : requestAnimationFrame(tick);
    };

    const requestFrame = () => {
      if (frame === 0) {
        frame = requestAnimationFrame(tick);
      }
    };

    const teardownVisuals = () => {
      if (frame !== 0) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      if (hitTestTimer !== 0) {
        window.clearTimeout(hitTestTimer);
        hitTestTimer = 0;
      }
      unsubscribe?.();
      unsubscribe = null;
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      window.removeEventListener("wheel", scheduleHitTest);
      document.removeEventListener("scroll", scheduleHitTest, true);
      contentObserver?.disconnect();
      contentObserver = null;
      pointerSource?.destroy();
      pointerSource = null;
      root?.remove();
      keyline?.remove();
      keyline = null;
      root = null;
      ring = null;
      dot = null;
      delete document.documentElement.dataset.customCursor;
      visible = false;
    };

    const setTarget = (element: Element | null) => {
      const next = targetOf(element);
      if (!root || next === target) return;
      target = next;
      root.toggleAttribute("data-cursor-interactive", next !== null);
      if (next) root.dataset.cursorTarget = next;
      else delete root.dataset.cursorTarget;
    };

    // The element under the pointer, the moment it changes.
    const onOver = (event: PointerEvent) => {
      if (event.pointerType === "mouse") setTarget(event.target as Element | null);
    };
    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") root?.toggleAttribute("data-cursor-press", true);
    };
    const onUp = () => root?.removeAttribute("data-cursor-press");

    /*
     * Content can also move under a still pointer (the page scrolls, a card
     * arrives), which fires no pointerover; a short timer re-checks then.
     */
    const scheduleHitTest = () => {
      if (hitTestTimer !== 0) {
        return;
      }

      hitTestTimer = window.setTimeout(() => {
        hitTestTimer = 0;
        setTarget(document.elementFromPoint(pointerX, pointerY));
      }, 60);
    };

    const setupVisuals = () => {
      if (root) {
        return;
      }

      root = document.createElement("div");
      root.dataset.cursorRoot = "";
      root.setAttribute("aria-hidden", "true");

      ring = document.createElement("div");
      ring.dataset.cursorRing = "";

      dot = document.createElement("div");
      dot.dataset.cursorDot = "";

      root.append(ring, dot);
      document.body.append(root);
      // Keep a tiny non-blended edge around the adaptive center. Inversion
      // alone has little contrast on middle gray, so this stays two-tone.
      keyline = document.createElement("div");
      keyline.dataset.cursorKeyline = "";
      keyline.setAttribute("aria-hidden", "true");
      document.body.append(keyline);
      document.addEventListener("pointerover", onOver);
      document.addEventListener("pointerdown", onDown);
      document.addEventListener("pointerup", onUp);
      document.addEventListener("pointercancel", onUp);
      window.addEventListener("wheel", scheduleHitTest, { passive: true });
      document.addEventListener("scroll", scheduleHitTest, true);
      // Re-evaluate stationary pointers when a route, menu or dialog changes.
      // Ignore attributes: cursor transforms must not trigger their own observer.
      contentObserver = new MutationObserver(scheduleHitTest);
      contentObserver.observe(document.body, { childList: true, subtree: true });

      pointerSource = createPointerSource();
      unsubscribe = pointerSource.subscribe((sample) => {
        pointerX = sample.x;
        pointerY = sample.y;

        if (!visible) {
          // Jump the ring into place on the first sample so it never flies in
          // from the origin, and only then hide the native cursor.
          ringX = pointerX;
          ringY = pointerY;
          visible = true;
          root?.toggleAttribute("data-cursor-visible", true);
          document.documentElement.dataset.customCursor = "";
        }

        root?.toggleAttribute("data-cursor-outside", !sample.inside);
        scheduleHitTest();
        requestFrame();
      });
    };

    const sync = () => {
      if (finePointer.matches) {
        setupVisuals();
      } else {
        teardownVisuals();
      }
    };

    sync();
    finePointer.addEventListener("change", sync);

    return () => {
      finePointer.removeEventListener("change", sync);
      teardownVisuals();
    };
  }, []);

  return null;
}
