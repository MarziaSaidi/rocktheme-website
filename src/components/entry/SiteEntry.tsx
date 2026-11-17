"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { siteContent } from "@/content/site/siteContent";

import {
  getServerSoundState,
  getSoundState,
  readEntrySoundDefault,
  setSoundState,
  subscribeSoundState,
  writeStoredPreference,
} from "@/sound/soundStore";

import {
  markDoorwayStanding,
  markExperienceEntered,
  requestEntryArrival,
} from "@/webgl/entryChannel";

import styles from "./SiteEntry.module.css";
import { IntroDoorway, type IntroDoorwayHandle } from "./IntroDoorway";

const ENTRY_KEY = "marzia-saidi:entered";
const ENTRY_EVENT = "marzia-saidi:entry-change";

function hasEntered(): boolean {
  try {
    // Audible playback is blocked on reload by some browsers. Bring back the
    // choice so a fresh click can reliably start the remembered sound setting.
    return (
      window.sessionStorage.getItem(ENTRY_KEY) === "true" &&
      window.sessionStorage.getItem("marzia-saidi:sound") !== "on"
    );
  } catch {
    return false;
  }
}

function rememberEntry(): void {
  try {
    window.sessionStorage.setItem(ENTRY_KEY, "true");
  } catch {
    // A blocked storage API only means the intro returns on reload.
  }
  window.dispatchEvent(new Event(ENTRY_EVENT));
}

function subscribeEntry(listener: () => void): () => void {
  window.addEventListener(ENTRY_EVENT, listener);
  return () => window.removeEventListener(ENTRY_EVENT, listener);
}

/** The stored sound choice only changes through this page, so nothing to subscribe to. */
const subscribeNever = () => () => undefined;

/** How long the page takes to fade up out of the passage's black. */
const REVEAL_MS = 1100;

export function SiteEntry({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  // A link to a case study (from a CV or an email) opens on the work, not the entrance.
  if (pathname?.startsWith("/work/")) return <>{children}</>;
  return <CinematicEntry>{children}</CinematicEntry>;
}
function CinematicEntry({ children }: Readonly<{ children: React.ReactNode }>) {
  const [forcedEntered, setForcedEntered] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const gate = useRef<HTMLElement>(null);
  const doorway = useRef<IntroDoorwayHandle>(null);
  const revealTimer = useRef<number | null>(null);
  const enterRef = useRef<(withSound: boolean) => void>(() => undefined);
  const sound = useSyncExternalStore(subscribeSoundState, getSoundState, getServerSoundState);
  // The switch under Enter: on unless the visitor turned sound off this session.
  const storedSoundOn = useSyncExternalStore(subscribeNever, readEntrySoundDefault, () => true);
  const [soundChoice, setSoundChoice] = useState<boolean | null>(null);
  const soundOn = soundChoice ?? storedSoundOn;
  const storedEntry = useSyncExternalStore(subscribeEntry, hasEntered, () => false);
  const entered = storedEntry || forcedEntered;

  /*
   * While the gate is up, scrolling belongs to it: it walks the camera round
   * the doorway. The page underneath must not move until a choice is made.
   */
  useEffect(() => {
    if (entered) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => {
      root.style.overflow = previous;
    };
  }, [entered]);

  /*
   * A reload after entering hydrates with the gate up for one render, which is
   * long enough for the landscape to start waiting on a doorway that unmounts
   * before it stands. With the gate gone there is nothing to wait for.
   */
  useEffect(() => {
    if (entered) markDoorwayStanding();
  }, [entered]);

  useEffect(() => {
    return () => {
      if (revealTimer.current !== null) {
        window.clearTimeout(revealTimer.current);
      }
    };
  }, []);

  /*
   * The passage has closed to black: the page fades up out of it while the
   * hero camera glides into its rest, then the gate goes.
   */
  const reveal = useCallback(() => {
    if (revealTimer.current !== null) return;
    gate.current?.setAttribute("data-revealing", "");
    requestEntryArrival();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    revealTimer.current = window.setTimeout(
      () => {
        rememberEntry();
        setForcedEntered(true);
      },
      reducedMotion ? 240 : REVEAL_MS,
    );
  }, []);

  /* One way in; the switch only decides whether sound comes with it. */
  const enter = (withSound: boolean) => {
    if (leaving) {
      return;
    }

    markExperienceEntered();

    // This update reaches SoundProvider synchronously, while the click still
    // counts as a user gesture for Web Audio and media playback.
    setSoundState({ enabled: withSound, ready: false });
    writeStoredPreference(withSound);
    window.dispatchEvent(new Event("marzia-saidi:sound-entry"));
    setLeaving(true);
    // Entering before the doorway loaded: the landscape must not keep waiting.
    markDoorwayStanding();
    doorway.current?.enter();
  };

  const withSound = soundOn && !sound.unsupported;

  useEffect(() => {
    enterRef.current = enter;
  });

  /* Return enters from anywhere on the gate, without moving focus on load. */
  useEffect(() => {
    if (entered) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Enter" || event.repeat) return;
      const target = event.target as HTMLElement | null;
      if (target && target !== document.body && target.closest("button, a, input, textarea"))
        return;
      event.preventDefault();
      enterRef.current(withSound);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [entered, withSound]);

  return (
    <>
      <div className={styles.site} aria-hidden={!entered} inert={!entered}>
        {children}
      </div>

      {!entered && (
        <section
          ref={gate}
          className={styles.gate}
          data-site-entry=""
          data-leaving={leaving ? "" : undefined}
          aria-label="Enter the portfolio"
        >
          <div className={styles.sky} aria-hidden="true" />
          {/* The frame's corner, as on every page behind the gate. */}
          <p className={styles.name}>
            {siteContent.name.split(" ").map((part) => (
              <span key={part}>{part}</span>
            ))}
          </p>
          <IntroDoorway ref={doorway} surface={gate} onCrossed={reveal} />
          <div className={styles.choices}>
            <button
              className={styles.enter}
              type="button"
              onClick={() => enter(withSound)}
              disabled={leaving}
              aria-label={sound.unsupported ? "Enter" : `Enter, sound ${withSound ? "on" : "off"}`}
            >
              Enter
            </button>
            {sound.unsupported ? null : (
              <button
                className={styles.soundSwitch}
                type="button"
                role="switch"
                aria-checked={soundOn}
                onClick={() => setSoundChoice(!soundOn)}
                disabled={leaving}
              >
                <span
                  className={styles.soundDot}
                  data-on={soundOn ? "" : undefined}
                  aria-hidden="true"
                />
                <span>Sound</span>
                <span
                  className={styles.soundState}
                  data-active={soundOn ? "" : undefined}
                  aria-hidden="true"
                >
                  On
                </span>
                <span className={styles.soundSlash} aria-hidden="true">
                  /
                </span>
                <span
                  className={styles.soundState}
                  data-active={soundOn ? undefined : ""}
                  aria-hidden="true"
                >
                  Off
                </span>
              </button>
            )}
          </div>
        </section>
      )}
    </>
  );
}
