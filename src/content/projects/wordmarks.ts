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
    share: { wide: 0.135, narrow: 0.34 },
  },
  forma: {
    src: "/images/projects/forma/logo.png",
    aspect: 900 / 185,
    share: { wide: 0.16, narrow: 0.36 },
  },
  "quill-and-pigeon": {
    src: "/images/projects/quill-and-pigeon/logo.png",
    aspect: 1600 / 180,
    share: { wide: 0.18, narrow: 0.46 },
  },
  survue: {
    src: "/images/projects/survue/logo.png",
    aspect: 720 / 185,
    share: { wide: 0.16, narrow: 0.32 },
  },
};

/** Below this width the narrow share applies (matches the phone layout). */
export const WORDMARK_NARROW_MAX = 767;
