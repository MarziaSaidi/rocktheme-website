"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

const Paused = createContext<readonly [boolean, (paused: boolean) => void]>([false, () => {}]);

/** Holds the gallery's one pause switch, read by every film and live piece in it. */
export function GalleryMotion({ children }: Readonly<{ children: ReactNode }>) {
  return <Paused value={useState(false)}>{children}</Paused>;
}

export const useGalleryPause = () => useContext(Paused);
export const useGalleryPaused = () => useContext(Paused)[0];
