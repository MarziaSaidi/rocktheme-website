/**
 * Each featured project's own wordmark and its share of the Work page.
 * The page and the lake scene read the same metadata.
 */
export type Wordmark = Readonly<{
  src: string;
  /** Width over height of the image. */
  aspect: number;
  /** Share of the viewport's width the logo spans, on a wide screen and on a phone. */
  share: Readonly<{ wide: number; narrow: number }>;
}>;

export const WORDMARKS: Readonly<Record<string, Wordmark>> = {
  kairo: {
    src: "/images/projects/kairo/logo.png",
    aspect: 1280 / 504,
    share: { wide: 0.22, narrow: 0.58 },
  },
  "mission-control": {
    src: "/images/projects/mission-control/logo.png",
    aspect: 1200 / 185,
    share: { wide: 0.32, narrow: 0.78 },
  },
  "quill-and-pigeon": {
    src: "/images/projects/quill-and-pigeon/logo.png",
    aspect: 1600 / 180,
    share: { wide: 0.3, narrow: 0.8 },
  },
  survue: {
    src: "/images/projects/survue/logo.png",
    aspect: 720 / 185,
    share: { wide: 0.26, narrow: 0.56 },
  },
};

/** Below this width the narrow share applies (matches the phone layout). */
export const WORDMARK_NARROW_MAX = 767;
