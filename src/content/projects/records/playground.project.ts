import type { Project } from "../project.types";

/**
 * The Playground's place in the project list. Its page is its own
 * (app/work/playground), built from content/playground/pieces.ts; the
 * record only links it to the projects around it.
 */
export const playgroundProject = {
  id: "playground",
  slug: "playground",
  title: "Playground",
  order: 10,
  year: 2026,
  category: "Interactive pieces",
  role: ["Concept and art direction"],
  featured: true,
  enabled: true,
  contentStatus: "draft",
  placeholderFields: [],
  homepageImage: {
    kind: "image",
    src: "/images/projects/playground/work-motion-poster.jpg",
    alt: "An open silk folding fan with a green koi pond on it.",
    width: 1280,
    height: 720,
  },
  caseStudyUrl: "/work/playground",
  visualEmphasis: "standard",
  scenePlacement: "far",
  accentBehavior: "project",
  shortDescription: "Small interactive pieces, made to try one idea each.",
  accentColor: "#B793D2",
  seo: {
    title: "Playground — small interactive pieces",
    description:
      "Small interactive pieces that run live in the browser. Open one and play with it.",
  },
  caseStudy: {
    colors: { bg: "#8cc8ea", text: "#020d16", highlight: "#020d16", plate: "#a9d6ef" },
    blocks: [{ id: "next", type: "next-project", projectSlug: "survue" }],
  },
  nextProjectSlug: "survue",
} satisfies Project;
