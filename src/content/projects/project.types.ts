export const PROJECT_BLOCK_TYPES = [
  "hero",
  "introduction",
  "text",
  "image",
  "video",
  "gallery",
  "split-text-media",
  "metrics",
  "quote",
  "process",
  "next-project",
] as const;

/**
 * Documented layout variants.
 *
 * Content chooses a named variant and never supplies CSS. There is no
 * `className`, `style` or raw HTML field anywhere in this schema: a record can
 * only pick from these values, the validator rejects anything else, and the
 * renderer maps each name to a data attribute its own stylesheet owns.
 *
 * Adding a variant means adding a value here, a rule in the renderer's CSS, and
 * a line in `docs/how-to-add-or-replace-project.md`. It never means letting a
 * record describe its own appearance.
 */
export const BLOCK_LAYOUT = {
  /**
   * How far a media block reaches.
   * - `column` sits inside the reading measure
   * - `wide` breaks out past the text
   * - `full` runs edge to edge
   */
  width: ["column", "wide", "full"],
  /** Which side the media takes in a split block. */
  mediaPosition: ["left", "right"],
  /** Column count for gallery and metric grids. */
  columns: ["two", "three", "four"],
  /**
   * Weight of a text block.
   * - `body` is normal running copy
   * - `lead` is a larger opening or pull passage
   */
  tone: ["body", "lead"],
} as const;

export type BlockWidth = (typeof BLOCK_LAYOUT.width)[number];
export type BlockMediaPosition = (typeof BLOCK_LAYOUT.mediaPosition)[number];
export type BlockColumns = (typeof BLOCK_LAYOUT.columns)[number];
export type BlockTone = (typeof BLOCK_LAYOUT.tone)[number];

export type ProjectBlockType = (typeof PROJECT_BLOCK_TYPES)[number];
export type ProjectContentStatus = "placeholder" | "draft" | "final";
export const PROJECT_VISUAL_EMPHASIS = ["standard", "dominant"] as const;
export const PROJECT_SCENE_PLACEMENTS = ["near", "mid", "far"] as const;
export const PROJECT_ACCENT_BEHAVIORS = ["project", "neutral"] as const;
export type ProjectVisualEmphasis = (typeof PROJECT_VISUAL_EMPHASIS)[number];
export type ProjectScenePlacement = (typeof PROJECT_SCENE_PLACEMENTS)[number];
export type ProjectAccentBehavior = (typeof PROJECT_ACCENT_BEHAVIORS)[number];

export type ImageMedia = Readonly<{
  kind: "image";
  src: string;
  alt: string;
  width: number;
  height: number;
  isPlaceholder?: boolean;
}>;

export type VideoMedia = Readonly<{
  kind: "video";
  src: string;
  title: string;
  poster: ImageMedia;
  transcript?: string;
  isPlaceholder?: boolean;
}>;

export type ProjectMedia = ImageMedia | VideoMedia;

type BlockBase = Readonly<{
  id: string;
  isPlaceholder?: boolean;
}>;

/**
 * Opening media for the case study. The page heading, category, role and year
 * come from the project record itself, so a hero block never repeats them.
 */
export type HeroBlock = BlockBase &
  Readonly<{
    type: "hero";
    media: ImageMedia;
    caption?: string;
  }>;

/** The opening prose, set larger than running copy. */
export type IntroductionBlock = BlockBase &
  Readonly<{
    type: "introduction";
    body: readonly string[];
  }>;

export type TextBlock = BlockBase &
  Readonly<{
    type: "text";
    heading?: string;
    body: readonly string[];
    tone?: BlockTone;
  }>;

export type ImageBlock = BlockBase &
  Readonly<{
    type: "image";
    media: ImageMedia;
    caption?: string;
    width?: BlockWidth;
  }>;

export type VideoBlock = BlockBase &
  Readonly<{
    type: "video";
    media: VideoMedia;
    caption?: string;
    width?: BlockWidth;
  }>;

export type GalleryBlock = BlockBase &
  Readonly<{
    type: "gallery";
    images: readonly ImageMedia[];
    caption?: string;
    columns?: BlockColumns;
  }>;

export type SplitTextMediaBlock = BlockBase &
  Readonly<{
    type: "split-text-media";
    heading?: string;
    body: readonly string[];
    media: ProjectMedia;
    mediaPosition: BlockMediaPosition;
  }>;

export type MetricsBlock = BlockBase &
  Readonly<{
    type: "metrics";
    heading?: string;
    columns?: BlockColumns;
    metrics: readonly Readonly<{
      label: string;
      value: string;
      context?: string;
      isPlaceholder?: boolean;
    }>[];
  }>;

export type QuoteBlock = BlockBase &
  Readonly<{
    type: "quote";
    quote: string;
    attribution: Readonly<{
      name: string;
      role?: string;
    }>;
  }>;

export type ProcessBlock = BlockBase &
  Readonly<{
    type: "process";
    heading?: string;
    steps: readonly Readonly<{
      title: string;
      description: string;
      isPlaceholder?: boolean;
    }>[];
  }>;

export type NextProjectBlock = BlockBase &
  Readonly<{
    type: "next-project";
    projectSlug: string;
  }>;

export type CaseStudyBlock =
  | HeroBlock
  | IntroductionBlock
  | TextBlock
  | ImageBlock
  | VideoBlock
  | GalleryBlock
  | SplitTextMediaBlock
  | MetricsBlock
  | QuoteBlock
  | ProcessBlock
  | NextProjectBlock;

export type ProjectSeo = Readonly<{
  title: string;
  description: string;
}>;

/** Project-specific facts shown in the persistent rail and mobile disclosure. */
/**
 * The cover's facts. They read as one ledger with the same labels on every
 * case study (Role, Status, Timeline, Deliverables), so a reader who has seen
 * one cover knows where to look on the next.
 */
export type CaseStudyInfo = Readonly<{
  /** Always-visible project context, separate from the detailed process stories. */
  about?: Readonly<{
    summary: string;
    description: string;
    contribution: string;
  }>;
  timeline?: string;
  /** A quieter second line under the role, e.g. "Independent project". */
  roleNote?: string;
  /** What came of the work, e.g. "Shipped to production". `externalUrl` links from this row. */
  status?: string;
  /** What was designed and what was coded, one short phrase each. */
  deliverables?: Readonly<{ design?: string; code?: string }>;
  /** The deliverables row's label when a case study words it differently, e.g. "My work". */
  deliverablesLabel?: string;
  company?: string;
  team?: string;
  responsibilities?: readonly string[];
  tools?: readonly string[];
  platform?: string;
  projectType?: string;
  externalUrl?: string;
  externalLabel?: string;
}>;

/** A part of an image the story's copy names, in percent of the image. */
export type FocusRegion = Readonly<{ x: number; y: number; width: number; height: number }>;

export type StoryVisual =
  | Readonly<{
      type: "image";
      media: ImageMedia;
      fit?: "contain" | "cover";
      zoomable?: boolean;
      /** Stays lit while the rest of the image dims; on phones it comes forward. */
      focus?: readonly FocusRegion[];
      /** A portrait cut of the same image for screens under 64rem, e.g. a stacked diagram. */
      mobile?: ImageMedia;
    }>
  | Readonly<{
      type: "video";
      media: VideoMedia;
      fit?: "contain" | "cover";
      playback?: "controls" | "silent-loop";
      /** A short name for the player, e.g. "Prototype". */
      label?: string;
      /** Source pixels to trim from the recording's edges (letterboxing, a device's backdrop). */
      crop?: Readonly<{ top: number; right: number; bottom: number; left: number }>;
      /** Corner radius of a recorded device, in percent of the trimmed width and height. */
      corner?: readonly [number, number];
      /**
       * A phone screen shown in the frame under 64rem, where a desktop recording
       * would be too small to read. The action still plays the recording.
       */
      mobile?: ImageMedia;
    }>
  | Readonly<{
      type: "comparison";
      before: ImageMedia;
      after: ImageMedia;
      beforeLabel?: string;
      afterLabel?: string;
    }>
  | Readonly<{ type: "group"; images: readonly ImageMedia[]; fit?: "contain" | "cover" }>
  | Readonly<{
      type: "sequence";
      heading?: string;
      tone?: "dark" | "paper";
      layout?: "row" | "board" | "mosaic";
      /**
       * `loop` is a short muted MP4 of the screen's own motion, exported from the
       * design file. It plays in place of `media`, which stays as its still: the
       * poster, the reduced-motion frame and the image in the screen explorer.
       */
      items: readonly Readonly<{ label: string; media: ImageMedia; loop?: string }>[];
    }>
  | Readonly<{
      type: "palette";
      colors: readonly Readonly<{ label: string; value: `#${string}` }>[];
    }>
  | Readonly<{
      type: "typography";
      family: "Helvetica Neue";
      examples: readonly Readonly<{ label: string; text: string }>[];
    }>
  | Readonly<{
      type: "assets";
      layout: "icons" | "components";
      items: readonly Readonly<{ label: string; media: ImageMedia }>[];
    }>
  | Readonly<{
      type: "spacing";
      steps: readonly Readonly<{ value: number; label: string }>[];
    }>
  | Readonly<{ type: "code"; code: string; language?: string; label?: string }>;

export type CaseStudyStory = Readonly<{
  id: string;
  /** Previous story links retained when visible summaries are consolidated. */
  anchorAliases?: readonly string[];
  eyebrow?: string;
  title: string;
  description: string;
  /** Short visible copy; the full description stays available in Read more. */
  summary?: string;
  /** Pointers on original screenshot coordinates (percent), optionally tied to a shot. */
  annotations?: readonly Readonly<{
    x: number;
    y: number;
    title: string;
    body: string;
    shot?: number;
  }>[];
  visual?: StoryVisual;
  caption?: string;
  supportingPoints?: readonly string[];
  metric?: Readonly<{ value: string; label: string }>;
  quote?: Readonly<{ text: string; attribution?: string }>;
  decision?: string;
  /** Another approach that was tried or weighed, and why it lost. */
  considered?: string;
  /** What the decision cost. */
  tradeoff?: string;
  constraint?: string;
  outcome?: string;
  /** What is still unproven and how it would be checked. */
  next?: string;
  supportingVideo?: Readonly<{ media: VideoMedia; label: string }>;
  durationSeconds?: number;
  /**
   * Whole words of the title that carry the case study's title signature: the
   * phrase ruled under once an ink title lands, or the word an approach title
   * steps through urgency on (docs/typography-motion-system.md, §5).
   */
  emphasis?: string;
}>;

/**
 * The case study's colour field, taken from the app's own screens: light
 * screens give a light page, dark screens a dark one.
 */
export type CaseStudyColors = Readonly<{
  /** The page. */
  bg: `#${string}`;
  /** Titles and copy. At least 7:1 on `bg`. */
  text: `#${string}`;
  /** Labels, the main button, and each frame before its image arrives. At least 4.5:1 on `bg`. */
  highlight: `#${string}`;
  /** The panel the screens sit on. */
  plate: `#${string}`;
}>;

/** How the case-study reel presents this project. */
export type CaseStudyReel = Readonly<{
  /** The story whose visual fills the screen as a full-height square. */
  fullStory?: string;
}>;

export type CaseStudyStage = Readonly<{
  id: string;
  label: string;
  /**
   * `pair`: exactly two stories, shown side by side as two states of one step.
   * `faq`: the stories become one list of questions; one opens at a time.
   */
  layout?: "pair" | "faq";
  stories: readonly CaseStudyStory[];
}>;

export type Project = Readonly<{
  /** Stable content identity. It does not depend on display order. */
  id: string;
  slug: string;
  title: string;
  order: number;
  year: number;
  category: string;
  role: readonly string[];
  featured: boolean;
  enabled: boolean;
  contentStatus: ProjectContentStatus;
  placeholderFields: readonly string[];
  homepageImage: ImageMedia;
  caseStudyUrl: `/work/${string}`;
  visualEmphasis: ProjectVisualEmphasis;
  scenePlacement: ProjectScenePlacement;
  accentBehavior: ProjectAccentBehavior;
  shortDescription: string;
  accentColor: `#${string}`;
  seo: ProjectSeo;
  caseStudy: Readonly<{
    /** Keep evidence stable for case studies intended to be read at the visitor's pace. */
    storyPlayback?: "auto" | "manual";
    /** How story titles arrive: written in ("ink") or closing in ("approach"). */
    titleSignature?: "ink" | "approach";
    /** New projects can author stages directly; legacy block records are adapted. */
    stages?: readonly CaseStudyStage[];
    blocks?: readonly CaseStudyBlock[];
    info?: CaseStudyInfo;
    /** The page's colours. Without them the page derives a dark field from `accentColor`. */
    colors?: CaseStudyColors;
    reel?: CaseStudyReel;
  }>;
  nextProjectSlug: string;
}>;
