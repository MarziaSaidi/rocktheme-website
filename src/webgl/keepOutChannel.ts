/**
 * Where the Work page's project words stand on screen, for the scene.
 *
 * The page registers a reader; the scene asks it each frame and fades the
 * logo's falling drops before they cross the words, so the copy is never
 * read through moving specks.
 */
let reader: (() => DOMRectReadOnly | null) | null = null;

export function setWordsKeepOut(next: (() => DOMRectReadOnly | null) | null): void {
  reader = next;
}

/** The words' box in CSS pixels, or null when there is none on screen. */
export function readWordsKeepOut(): DOMRectReadOnly | null {
  const rect = reader?.() ?? null;
  return rect && rect.width > 0 && rect.height > 0 ? rect : null;
}
