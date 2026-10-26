/**
 * Each featured project's own logo, as its company publishes it (taken from
 * their websites), and how much of the screen's width it takes when it rises
 * out of the lake on the Work page. Kept free of three.js and React: the page
 * and the scene both read it.
 */
export type Wordmark = Readonly<{
  src: string;
  /** Width over height of the image. */
  aspect: number;
  /** Share of the viewport's width the logo spans, on a wide screen and on a phone. */
  share: Readonly<{ wide: number; narrow: number }>;
}>;

export const WORDMARKS: Readonly<Record<string, Wordmark>> = {
  "quill-and-pigeon": {
    src: "/images/projects/quill-and-pigeon/logo.png",
    aspect: 1600 / 180,
    share: { wide: 0.39, narrow: 0.8 },
  },
  survue: {
    src: "/images/projects/survue/logo.png",
    aspect: 720 / 185,
    share: { wide: 0.26, narrow: 0.56 },
  },
};

/** Below this width the narrow share applies (matches the phone layout). */
export const WORDMARK_NARROW_MAX = 767;
