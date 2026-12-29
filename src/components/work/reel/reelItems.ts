import type {
  CaseStudyColors,
  CaseStudyStage,
  CaseStudyStory,
  ImageMedia,
  Project,
  StoryVisual,
} from "@/content/projects";

/**
 * Turns a case study's stages into the reel: an intro, then story cards and
 * frames in reading order, then the next study. Everything here is plain data
 * so the page renders on the server and the engine composes the frames.
 */

export type Shot = Readonly<{
  src: string;
  width: number;
  height: number;
  label?: string;
  alt?: string;
  /** A muted loop of the screen's motion, drawn in place of the still while it plays. */
  loop?: string;
}>;

export type FrameSpec =
  | Readonly<{ kind: "screens"; shots: readonly Shot[] }>
  | Readonly<{ kind: "row"; shots: readonly Shot[]; product?: boolean }>
  | Readonly<{
      kind: "video";
      src: string;
      poster: Shot;
      /** Poster pixels trimmed from each edge. */
      crop: Readonly<{ top: number; right: number; bottom: number; left: number }>;
      /** Corner radius of a recorded device, in percent of the trimmed size. */
      corner?: readonly [number, number];
      portrait: boolean;
    }>;

export type ReelFrame = Readonly<{
  type: "frame";
  key: string;
  spec: FrameSpec;
  /** Frame width over height on the desktop reel. */
  aspect: number;
  full: boolean;
  /** A portrait cut for the phone reel, when the record has one. */
  mobile?: FrameSpec;
  mobileAspect?: number;
  label: string;
  title?: string;
  annotations?: CaseStudyStory["annotations"];
}>;

export type ReelCard = Readonly<{
  type: "card";
  key: string;
  id: string;
  anchorAliases?: readonly string[];
  /** The stage's id, so a link to a stage (`#problem`) still lands on it. */
  stage: string;
  number: string;
  label: string;
  title: string;
  body: readonly string[];
  summary: string;
  points: readonly string[];
  notes: readonly (readonly [string, string])[];
  quote?: Readonly<{ text: string; attribution?: string }>;
  metric?: Readonly<{ value: string; label: string }>;
  /** Wider for longer stories, so a card never runs past the screen. */
  size: "s" | "m" | "l";
  /** No screen sits beside it, so it takes a wider measure and fewer lines. */
  textOnly?: boolean;
  /** Position within a chapter of several stories (1-based); later ones show 04.2, 04.3. */
  part?: number;
}>;

export type ReelAbout = Readonly<{
  type: "about";
  key: string;
  description: string;
  contribution: string;
  facts: readonly Readonly<{ label: string; value: string }>[];
}>;

/** A chapter shown as one list: each story's title opens its text below it. */
export type ReelFaq = Readonly<{
  type: "faq";
  key: string;
  id: string;
  anchorAliases?: readonly string[];
  stage: string;
  number: string;
  label: string;
  entries: readonly Readonly<{ id: string; title: string; body: readonly string[] }>[];
}>;

export type ReelItem = ReelFrame | ReelCard | ReelAbout | ReelFaq;

export type ReelIntro = Readonly<{
  meta: string;
  title: string;
  lead: readonly string[];
  lists: readonly Readonly<{ title: string; rows: readonly string[] }>[];
  link?: Readonly<{ label: string; href: string }>;
}>;

export type ReelNext = Readonly<{ title: string; href: string; colors: CaseStudyColors }>;

const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

const shot = (media: ImageMedia, label?: string, loop?: string): Shot => ({
  src: media.src,
  width: media.width,
  height: media.height,
  label,
  alt: media.alt,
  loop,
});

/** Shots of mixed shapes side by side at one height, with room for labels. */
function rowAspect(shots: readonly Shot[]): number {
  const widths = shots.reduce((sum, s) => sum + s.width / s.height, 0);
  const gaps = (shots.length - 1) * 0.16 * (widths / shots.length);
  return clamp(((widths + gaps) * 0.66) / 0.88, 1.5, 2.6);
}

function frameFor(visual: StoryVisual, key: string, full: boolean): ReelFrame | null {
  const make = (
    spec: FrameSpec,
    aspect: number,
    label: string,
    mobile?: FrameSpec,
    mobileAspect?: number,
  ): ReelFrame => ({
    type: "frame",
    key,
    spec,
    aspect: full ? 1 : aspect,
    full,
    mobile,
    // A row of screens side by side is wide; stacked on a phone it gets a
    // taller frame, so each screen is drawn large enough to read.
    mobileAspect:
      mobileAspect ?? (spec.kind === "row" && !full ? clamp(aspect / 1.9, 0.75, 1.4) : undefined),
    label,
  });

  switch (visual.type) {
    case "image": {
      const s = shot(visual.media);
      const ratio = s.width / s.height;
      const mobile = visual.mobile
        ? ({ kind: "screens", shots: [shot(visual.mobile)] } as const)
        : undefined;
      const mobileAspect = visual.mobile
        ? clamp(visual.mobile.width / visual.mobile.height, 0.5, 2.3)
        : undefined;
      if (ratio < 0.8) return make({ kind: "row", shots: [s] }, 0.9, visual.media.alt);
      return make(
        { kind: "screens", shots: [s] },
        clamp(ratio, 16 / 9, 2.3),
        visual.media.alt,
        mobile,
        mobileAspect,
      );
    }
    case "video": {
      const poster = shot(visual.media.poster);
      const crop = visual.crop ?? { top: 0, right: 0, bottom: 0, left: 0 };
      const portrait =
        poster.width - crop.left - crop.right < poster.height - crop.top - crop.bottom;
      const phone = visual.mobile ? shot(visual.mobile) : null;
      return make(
        { kind: "video", src: visual.media.src, poster, crop, corner: visual.corner, portrait },
        portrait ? 0.9 : 16 / 9,
        visual.media.title,
        phone ? { kind: "row", shots: [phone] } : undefined,
        phone ? 0.75 : undefined,
      );
    }
    case "group": {
      const shots = visual.images.map((m) => shot(m));
      const allPortrait = shots.every((s) => s.width / s.height < 0.8);
      return allPortrait
        ? make({ kind: "row", shots }, rowAspect(shots), visual.images.map((m) => m.alt).join(" "))
        : make({ kind: "screens", shots }, 16 / 9, visual.images.map((m) => m.alt).join(" "));
    }
    case "sequence": {
      const shots = visual.items.map((item) => shot(item.media, item.label, item.loop));
      const label = [
        visual.heading,
        ...visual.items.map((item) => `${item.label}: ${item.media.alt}`),
      ]
        .filter(Boolean)
        .join(" ");
      return make({ kind: "row", shots }, rowAspect(shots), label);
    }
    case "comparison": {
      const shots = [
        shot(visual.before, visual.beforeLabel ?? "Before"),
        shot(visual.after, visual.afterLabel ?? "After"),
      ];
      return make(
        { kind: "row", shots },
        rowAspect(shots),
        `${visual.before.alt} ${visual.after.alt}`,
      );
    }
    default:
      return null;
  }
}

function notesOf(story: CaseStudyStory): (readonly [string, string])[] {
  const notes: [string, string | undefined][] = [
    ["Decision", story.decision],
    ["Considered", story.considered],
    ["Trade-off", story.tradeoff],
    ["Constraint", story.constraint],
    ["Outcome", story.outcome],
    ["Next", story.next],
  ];
  return notes.filter((n): n is [string, string] => Boolean(n[1]));
}

function cardFor(
  story: CaseStudyStory,
  stage: string,
  number: string,
  label: string,
  body: readonly string[],
): ReelCard {
  const notes = notesOf(story);
  const points = story.supportingPoints ?? [];
  const length =
    story.title.length + (story.summary ?? body[0] ?? "").length + points.join("").length;
  return {
    type: "card",
    key: `card-${story.id}`,
    id: story.id,
    anchorAliases: story.anchorAliases,
    stage,
    number,
    label,
    title: story.title,
    body,
    summary: story.summary ?? body[0] ?? "",
    points,
    notes,
    quote: story.quote,
    metric: story.metric,
    size: length < 760 ? "s" : length < 1300 ? "m" : "l",
  };
}

export function buildReel(
  project: Project,
  stages: readonly CaseStudyStage[],
): Readonly<{ intro: ReelIntro; items: readonly ReelItem[] }> {
  const reel = project.caseStudy.reel;
  const info = project.caseStudy.info;
  const items: ReelItem[] = [];
  const first = stages[0]?.stories[0];
  const firstBody = first ? paragraphs(first.description) : [];
  const contributionNotes: readonly (readonly [string, string])[] = [
    ...(info?.roleNote ? [["Project context", info.roleNote] as const] : []),
    ...(info?.responsibilities?.length
      ? [["My contribution", info.responsibilities.join(" · ")] as const]
      : []),
    ...(info?.tools?.length ? [["Tools", info.tools.join(" · ")] as const] : []),
  ];

  stages.forEach((stage, stageIndex) => {
    const number = String(stageIndex + 1).padStart(2, "0");
    const [head, ...rest] = stage.stories;
    if (stage.layout === "faq" && head) {
      items.push({
        type: "faq",
        key: `faq-${stage.id}`,
        id: head.id,
        anchorAliases: rest.flatMap((s) => [s.id, ...(s.anchorAliases ?? [])]),
        stage: stage.id,
        number,
        label: stage.label,
        entries: stage.stories.map((s) => ({
          id: s.id,
          title: s.title,
          body: paragraphs(s.description),
        })),
      });
      return;
    }
    stage.stories.forEach((story, storyIndex) => {
      const part = stage.stories.length > 1 ? storyIndex + 1 : undefined;
      const isFirst = story === first;
      const full = reel?.fullStory === story.id;
      const storyFrame = story.visual ? frameFor(story.visual, `frame-${story.id}`, full) : null;
      // Only Survue opens with a photograph of the product alongside the app.
      const baseFrame =
        project.slug === "survue" && isFirst && storyFrame?.spec.kind === "row"
          ? {
              ...storyFrame,
              spec: { ...storyFrame.spec, product: true },
              mobile: { ...storyFrame.spec, product: true },
              aspect: 1.12,
              mobileAspect: 1.04,
            }
          : storyFrame;
      const frame = baseFrame
        ? { ...baseFrame, title: story.title, annotations: story.annotations }
        : null;
      const extra = story.supportingVideo
        ? frameFor(
            {
              type: "video",
              media: story.supportingVideo.media,
              label: story.supportingVideo.label,
            },
            `frame-${story.id}-video`,
            false,
          )
        : null;

      if (isFirst) {
        // Keep the opening product visual alongside the cover. Authored project
        // context follows it, before the existing process/highlight cards.
        if (frame) items.push(frame);
        if (info?.about) {
          const facts = [
            { label: "Role", value: project.role.join(" · ") },
            { label: "Timeline", value: info.timeline ?? String(project.year) },
            ...(info.team ? [{ label: "Collaborators", value: info.team }] : []),
            ...(info.projectType ? [{ label: "Project type", value: info.projectType }] : []),
            ...(info.platform ? [{ label: "Platform", value: info.platform }] : []),
            ...(info.status ? [{ label: "Status", value: info.status }] : []),
          ];
          items.push({
            type: "about",
            key: "about-project",
            description: info.about.description,
            contribution: info.about.contribution,
            facts,
          });
        }
        const rest = firstBody.slice(1);
        if (
          rest.length ||
          notesOf(story).length ||
          contributionNotes.length ||
          story.supportingPoints?.length
        ) {
          items.push({
            ...cardFor(story, stage.id, number, stage.label, story.summary ? firstBody : rest),
            notes: [...notesOf(story), ...contributionNotes],
          });
        }
        if (extra) items.push(extra);
        return;
      }
      const card = cardFor(story, stage.id, number, stage.label, paragraphs(story.description));
      // A text-only card has no screen beside it, so give it a wider measure:
      // fewer lines keeps a long card from growing up into the header.
      items.push({ ...card, part, ...(frame ? {} : { textOnly: true }) });
      if (frame) items.push(frame);
      if (extra) items.push(extra);
    });
  });

  const facts = [
    project.role[0],
    info?.timeline ?? String(project.year),
    info?.status,
    info?.platform,
  ].filter((f): f is string => Boolean(f));
  const lists = [
    facts.length ? { title: "Facts", rows: facts } : null,
    info?.responsibilities?.length
      ? { title: info.deliverablesLabel ?? "My work", rows: info.responsibilities.slice(0, 3) }
      : null,
  ].filter((l): l is { title: string; rows: string[] } => l !== null);

  return {
    intro: {
      meta: `${project.category} · ${project.year}`,
      title: project.title,
      lead: [
        info?.about?.summary ?? project.shortDescription,
        ...(first?.summary ? [] : firstBody.slice(0, 1)),
      ].filter((p, i, all) => all.indexOf(p) === i),
      lists: info?.about
        ? [
            { title: "Role", rows: [project.role.join(" · ")] },
            { title: "Timeline", rows: [info.timeline ?? String(project.year)] },
          ]
        : lists,
      link: info?.externalUrl
        ? { label: info.externalLabel ?? "Visit site", href: info.externalUrl }
        : undefined,
    },
    items,
  };
}
