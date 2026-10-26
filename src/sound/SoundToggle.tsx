"use client";

import { useSyncExternalStore, type CSSProperties } from "react";

import styles from "./SoundToggle.module.css";
import {
  getServerSoundState,
  getSoundState,
  setSoundState,
  subscribeSoundState,
  writeStoredPreference,
} from "./soundStore";

/** The dots of the wave, left to right. */
const DOTS = Array.from({ length: 15 }, (_, index) => index);

/**
 * Sound on/off control: the frame's round button.
 *
 * A real button with a real pressed state and a text label for assistive
 * technology. Inside a dashed circle, a line of dots lies flat while sound is
 * off and ripples as a wave only while sound is actually running: whenever
 * the scene is making sound, something on screen is visibly doing so.
 *
 * Pressing it is the user gesture the engine needs, which is why enabling
 * happens here and nowhere automatic.
 */
export function SoundToggle({ className }: Readonly<{ className?: string }>) {
  const state = useSyncExternalStore(subscribeSoundState, getSoundState, getServerSoundState);

  if (state.unsupported) {
    return null;
  }

  const toggle = () => {
    const next = !state.enabled;
    setSoundState({ enabled: next });
    writeStoredPreference(next);
  };

  return (
    <button
      type="button"
      className={className ? `${styles.toggle} ${className}` : styles.toggle}
      onClick={toggle}
      data-sound-control=""
      aria-pressed={state.enabled}
      data-running={state.ready ? "" : undefined}
    >
      <span className={styles.label}>Sound {state.enabled ? "on" : "off"}</span>
      <svg
        className={styles.mark}
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
        focusable="false"
      >
        <rect className={styles.dashed} x="0.5" y="0.5" width="31" height="31" rx="15.5" />
        <rect className={styles.solid} x="0.5" y="0.5" width="31" height="31" rx="15.5" />
        <g className={styles.wave}>
          {DOTS.map((index) => (
            <rect
              key={index}
              className={styles.dot}
              x={8.2 + index * 1.04}
              y="15.125"
              width="1.75"
              height="1.75"
              rx="0.875"
              style={{ "--dot": index } as CSSProperties}
            />
          ))}
        </g>
      </svg>
    </button>
  );
}
