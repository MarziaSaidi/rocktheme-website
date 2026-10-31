"use client";

import { useEffect } from "react";

import { emitSoundEvent } from "@/sound/soundEvents";

import { ENTRANCE_DECODE, playDecode, setDecodePhase } from "./decode";

/**
 * "In short", read by the river. While the column is pinned the rows arrive
 * one at a time, each in the first part of its share of the scroll: its label
 * decodes, its values print in, and the rows already read step back. After
 * the last one every row comes back to full light for one look, and then the
 * column lets go with the scroll as the camera leaves for Contact.
 *
 * The beat is written on the section as data-beat (-1 before the pin, 0 to 3
 * a row, 4 all of them); the CSS does the rest. The camera's push by the
 * willows is stretched over the same pin (riverHold in SceneCanvas).
 */

/** Where in the pin each beat starts: four rows, then all of them lit. */
const STARTS = [0, 0.2, 0.4, 0.6, 0.8] as const;
/** Slack, as a share of the viewport, in deciding that the stage is pinned. */
const PINNED = 0.02;

export function InShortStory() {
  useEffect(() => {
    const section = document.querySelector<HTMLElement>("[data-in-short]");
    const track = section?.querySelector<HTMLElement>("[data-river-hold]");
    if (!section || !track) return;
    // The same conditions as the bio's pinned story.
    const query = window.matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-height: 520px)",
    );
    const rows = [...section.querySelectorAll<HTMLElement>("[data-row]")];
    const dashes = [...section.querySelectorAll<HTMLElement>("[data-dash]")];
    const labels = rows.map((row) => [...row.querySelectorAll<HTMLElement>("dt [data-final]")]);
    let beat = -1;
    let frame = 0;
    const stops: (() => void)[] = [];
    const timers: number[] = [];

    const settle = () => {
      stops.splice(0).forEach((stop) => stop());
      timers.splice(0).forEach((timer) => window.clearTimeout(timer));
      rows.forEach((row) => delete row.dataset.arrive);
    };

    const show = (next: number) => {
      const forward = next > beat;
      const previous = beat;
      beat = next;
      if (next < 0) {
        delete section.dataset.beat;
        settle();
        labels.forEach((chars) => setDecodePhase(chars, "done"));
      } else section.dataset.beat = String(next);
      rows.forEach((row, index) => {
        row.dataset.state =
          next < 0 || index > Math.min(next, rows.length - 1)
            ? "off"
            : next >= rows.length
              ? "lit"
              : index === next
                ? "now"
                : "rest";
      });
      dashes.forEach((dash, index) => dash.toggleAttribute("data-on", index <= next));
      // Only a row arriving going forward is announced; scrolling back just relights.
      if (forward && next < rows.length) {
        for (let index = Math.max(0, previous + 1); index <= next; index++) {
          const row = rows[index]!;
          row.dataset.arrive = "";
          timers.push(window.setTimeout(() => delete row.dataset.arrive, 1400));
          stops.push(playDecode(labels[index]!, ENTRANCE_DECODE));
        }
        emitSoundEvent("statement:read");
      }
    };

    const sync = () => {
      frame = 0;
      const box = track.getBoundingClientRect();
      const viewport = window.innerHeight;
      const span = box.height - viewport;
      // Before the pin the column waits unseen, so nothing slides across the
      // moon; after it, the column stays lit as it leaves with the scroll.
      if (span <= 0 || box.top > viewport * PINNED) {
        if (beat !== -1) show(-1);
        return;
      }
      const progress = -box.top / span;
      let next = 0;
      while (next < STARTS.length - 1 && progress >= STARTS[next + 1]!) next++;
      if (next !== beat) show(next);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };

    const start = () => {
      section.dataset.motion = "ready";
      beat = -2;
      show(-1);
      window.addEventListener("scroll", request, { passive: true });
      window.addEventListener("resize", request);
      sync();
    };
    const stop = () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      cancelAnimationFrame(frame);
      frame = 0;
      settle();
      labels.forEach((chars) => setDecodePhase(chars, "done"));
      rows.forEach((row) => delete row.dataset.state);
      dashes.forEach((dash) => dash.removeAttribute("data-on"));
      delete section.dataset.beat;
      delete section.dataset.motion;
      beat = -1;
    };
    const apply = () => (query.matches ? start() : stop());
    let disposed = false;
    // Measure with the real fonts, as the bio does.
    void document.fonts.ready.then(() => {
      if (!disposed) apply();
    });
    const change = () => {
      stop();
      apply();
    };
    query.addEventListener("change", change);

    return () => {
      disposed = true;
      query.removeEventListener("change", change);
      stop();
    };
  }, []);

  return null;
}
