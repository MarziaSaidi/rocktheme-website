/**
 * Channel between the entry gate and the scene.
 *
 * The gate flies its own camera through the stone doorway. When that camera
 * reaches the lake, both scenes use the receiving Work composition and one
 * logo-reveal progress. The gate then releases an already composed page.
 */

import type { Wordmark } from "@/content/projects/wordmarks";

/** The receiving Work composition, published before the entry reaches it. */
export type EntryDestination = Readonly<{
  mark: Wordmark;
  eye: readonly [number, number, number];
  target: readonly [number, number, number];
  fov: number;
  narrow: boolean;
  gutter: number;
}>;

let destination: EntryDestination | null = null;
let entryProgress: number | null = null;
let entryScale = 1;
let entryStack = 0;
export const readEntryStack = () => entryStack;
const entryOffset: [number, number] = [0, 0];
export const readEntryOffset = () => entryOffset;
export const readEntryScale = () => entryScale;
export const setEntryScale = (scale: number, x = 0, y = 0, stack = 0) => {
  entryStack = Math.max(0, Math.min(1, stack));
  entryOffset[0] = x;
  entryOffset[1] = y;
  entryScale = Math.max(0.01, Math.min(1, scale));
};
export const readEntryDestination = () => destination;
export const publishEntryDestination = (next: EntryDestination | null) => {
  destination = next;
};
export const readEntryProgress = () => entryProgress;
export const setEntryProgress = (next: number | null) => {
  entryProgress = next === null ? null : Math.max(0, Math.min(1, next));
};

type Listener = () => void;

const listeners = new Set<Listener>();
export function requestEntryArrival(): void {
  listeners.forEach((listener) => listener());
}

export function subscribeEntryArrival(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/*
 * Loading order. The doorway is the first thing a visitor sees, so the
 * landscape behind the gate holds its own (much heavier) downloads until the
 * doorway is standing. The gate says when; a timeout keeps the landscape from
 * waiting forever on a failed or blocked doorway.
 */

let doorwayStanding = false;
const doorwayWaiters = new Set<Listener>();

export function markDoorwayStanding(): void {
  doorwayStanding = true;
  doorwayWaiters.forEach((resume) => resume());
  doorwayWaiters.clear();
}

/** Resolves once the doorway stands, the gate is gone, or `limitMs` passes. */
export function afterDoorway(limitMs = 8000): Promise<void> {
  if (doorwayStanding || !document.querySelector("[data-site-entry]")) {
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    const done = () => {
      window.clearTimeout(timer);
      doorwayWaiters.delete(done);
      resolve();
    };
    const timer = window.setTimeout(done, limitMs);
    doorwayWaiters.add(done);
  });
}

/** The entry gesture starts weather independently of the visitor's sound choice. */
let experienceEnteredAt: number | null = null;
const experienceListeners = new Set<(enteredAt: number) => void>();

export function markExperienceEntered(): void {
  experienceEnteredAt = performance.now();
  experienceListeners.forEach((listener) => listener(experienceEnteredAt!));
}

/** A late-loading main scene receives the original gesture time. */
export function subscribeExperienceEntry(listener: (enteredAt: number) => void): () => void {
  experienceListeners.add(listener);
  if (experienceEnteredAt !== null) listener(experienceEnteredAt);
  return () => {
    experienceListeners.delete(listener);
  };
}
