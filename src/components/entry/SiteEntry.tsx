"use client";

import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

import { DotArrow } from "@/components/primitives/DotArrow";
import { siteContent } from "@/content/site/siteContent";

import {
  getServerSoundState,
  getSoundState,
  setSoundState,
  subscribeSoundState,
  writeStoredPreference,
} from "@/sound/soundStore";

import {
  markDoorwayStanding,
  markExperienceEntered,
  requestEntryArrival,
  setEntryProgress,
  setEntryScale,
} from "@/webgl/entryChannel";

import styles from "./SiteEntry.module.css";
import { IntroDoorway, type IntroDoorwayHandle } from "./IntroDoorway";

/** The pages the entrance stands in front of. */
const ENTRANCE_PATHS = new Set(["/", "/about", "/my-world", "/experiment"]);

const ENTRY_KEY = "marzia-saidi:entered";
const ENTRY_EVENT = "marzia-saidi:entry-change";

/*
 * Set once the visitor is inside the site in this page load: through the
 * arch, or straight onto a case study. Moving within the site (a case study
 * back to the index) then never raises the gate again, whatever the sound.
 */
let insideSite = false;

function markInsideSite(): void {
  if (insideSite) return;
  insideSite = true;
  try {
    window.sessionStorage.setItem(ENTRY_KEY, "true");
  } catch {
    // A blocked storage API only means the intro returns on reload.
  }
  window.dispatchEvent(new Event(ENTRY_EVENT));
  // Let in without the gate (a reload, a case study): the remembered sound
  // setting starts now, or on the first press if the browser holds it back.
  window.dispatchEvent(new Event("marzia-saidi:sound-entry"));
}

function hasEntered(): boolean {
  try {
    if (new URLSearchParams(window.location.search).get("entry") === "preview") return false;
    if (insideSite) return true;
    // A reload keeps the visitor on the page they were on; only a new tab
    // or session walks through the arch again.
    return window.sessionStorage.getItem(ENTRY_KEY) === "true";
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

/** Atmosphere handoff once the entry and Work composition agree. */
const REVEAL_MS = 760;

/*
 * The journey can be skipped: straight away for a visitor who has seen it
 * before (on another day, in another tab), after a short beat for a first
 * visit, so the first click never skips by accident.
 */
const SEEN_KEY = "marzia-saidi:journey-seen";
const SKIP_AFTER_MS = 1500;

function hasSeenJourney(): boolean {
  try {
    return window.localStorage.getItem(SEEN_KEY) === "true";
  } catch {
    return false;
  }
}

function rememberJourney(): void {
  try {
    window.localStorage.setItem(SEEN_KEY, "true");
  } catch {
    // Without storage the skip simply waits its short beat every time.
  }
}

export function SiteEntry({ children }: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const onStudy = pathname?.startsWith("/work/") ?? false;
  // An address that leads nowhere says so at once, without the walk in.
  const hasEntrance = ENTRANCE_PATHS.has(pathname);
  useEffect(() => {
    if (onStudy) markInsideSite();
  }, [onStudy]);
  // A link to a case study (from a CV or an email) opens on the work, not the entrance.
  if (!hasEntrance) return <>{children}</>;
  return <CinematicEntry>{children}</CinematicEntry>;
}
function CinematicEntry({ children }: Readonly<{ children: React.ReactNode }>) {
  const [forcedEntered, setForcedEntered] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [skippable, setSkippable] = useState(false);
  // One setting before the one way in: sound starts on, where the browser has it.
  const [soundChoice, setSoundChoice] = useState(true);
  const gate = useRef<HTMLElement>(null);
  const doorway = useRef<IntroDoorwayHandle>(null);
  const revealTimer = useRef<number | null>(null);
  const sound = useSyncExternalStore(subscribeSoundState, getSoundState, getServerSoundState);
  const storedEntry = useSyncExternalStore(subscribeEntry, hasEntered, () => false);
  const entered = storedEntry || forcedEntered;
  const withSound = soundChoice && !sound.unsupported;

  useEffect(() => {
    if (!entered) setEntryProgress(0);
    return () => setEntryProgress(null);
  }, [entered]);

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
    if (!entered) return;
    markDoorwayStanding();
    markInsideSite();
  }, [entered]);

  useEffect(() => {
    return () => {
      if (revealTimer.current !== null) {
        window.clearTimeout(revealTimer.current);
      }
    };
  }, []);

  /*
   * The camera and mark have arrived together. Let the real page show through
   * the same composition, then release scrolling and keyboard interaction.
   */
  const reveal = useCallback(() => {
    if (revealTimer.current !== null) return;
    rememberJourney();
    setSkippable(false);
    // Skip and the directed ending both leave the real logo at its rest.
    setEntryProgress(1);
    setEntryScale(1);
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

  /* Once the journey is under way it can be skipped: the button, or Escape. */
  useEffect(() => {
    if (!leaving) return;
    const timer = window.setTimeout(
      () => setSkippable(true),
      // Even at once, only after the two ways in have faded: on a phone they share the corner.
      hasSeenJourney() ? 320 : SKIP_AFTER_MS,
    );
    return () => window.clearTimeout(timer);
  }, [leaving]);

  useEffect(() => {
    if (!skippable) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") reveal();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [skippable, reveal]);

  /* One entrance; the sound setting decides whether it is heard. */
  const enter = (audible: boolean) => {
    if (leaving) {
      return;
    }

    markExperienceEntered();

    // This update reaches SoundProvider synchronously, while the click still
    // counts as a user gesture for Web Audio and media playback.
    setSoundState({ enabled: audible, ready: false });
    writeStoredPreference(audible);
    window.dispatchEvent(new Event("marzia-saidi:sound-entry"));
    setLeaving(true);
    // Entering before the doorway loaded: the landscape must not keep waiting.
    markDoorwayStanding();
    doorway.current?.enter();
  };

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
            <div className={styles.sound} role="group" aria-label="Sound">
              <span className={styles.soundLabel} aria-hidden="true">
                Sound
              </span>
              <button
                className={styles.soundOption}
                type="button"
                aria-pressed={withSound}
                onClick={() => setSoundChoice(true)}
                disabled={leaving || sound.unsupported}
                aria-describedby={sound.unsupported ? "entry-sound-note" : undefined}
              >
                On
              </button>
              <button
                className={styles.soundOption}
                type="button"
                aria-pressed={!withSound}
                onClick={() => setSoundChoice(false)}
                disabled={leaving}
              >
                Off
              </button>
            </div>
            <button
              className={styles.enter}
              type="button"
              onClick={() => enter(withSound)}
              disabled={leaving}
            >
              Enter
              <span className={styles.visuallyHidden}>
                {withSound ? " with sound" : " without sound"}
              </span>
              <DotArrow className={styles.enterArrow} />
            </button>
            {sound.unsupported && (
              <span id="entry-sound-note" className={styles.visuallyHidden}>
                Sound is not available in this browser.
              </span>
            )}
          </div>
          {leaving && (
            <button
              className={styles.skip}
              type="button"
              data-shown={skippable ? "" : undefined}
              tabIndex={skippable ? 0 : -1}
              aria-hidden={!skippable}
              onClick={reveal}
            >
              Skip
              <span className={styles.skipKey} aria-hidden="true">
                {" "}
                · Esc
              </span>
            </button>
          )}
        </section>
      )}
    </>
  );
}
