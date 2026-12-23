import { WorkIndex, type IndexDemo, type IndexProject } from "@/components/work/WorkIndex";
import { pageLandmarkIds } from "@/config/sections";
import {
  getCaseStudyColors,
  getCaseStudyStages,
  getFeaturedProjects,
  getProjectRoute,
  type Project,
} from "@/content/projects";
import { buildReel } from "@/components/work/reel/reelItems";
import type { CaseOpening } from "@/motion/caseFlight";
import { WORDMARKS } from "@/content/projects/wordmarks";

/**
 * Authored banner films, shown only on the Work index before each case study.
 * Sources live in design/work-films; case-study media stays in the project records.
 */
const BANNER_FILMS: Record<string, string> = {
  survue:
    "Survue: a car comes up behind the rider, the road turns green, amber, then red, and the app switches to light mode",
  forma: "Forma: pick a day and a class, see the balance drop from 200 to 160, then book",
  playground: "Koi Fan: koi swim across a silk fan, it makes one slow sweep, then food drops in",
};

/** One short line under each logo on the Work index; case studies keep the full description. */
const INDEX_SUMMARIES: Record<string, string> = {
  survue: "A bike app that warns cyclists of cars behind.",
  forma: "A studio app for booking classes with credits.",
  playground: "Small interactive pieces you can play with.",
};

/** Homepage previews are selected here; case-study media stays in the project records. */
function demoOf(project: Project): IndexDemo | null {
  const film = BANNER_FILMS[project.slug];
  if (film) {
    return {
      src: `/media/projects/${project.slug}/work-motion.mp4`,
      title: film,
      poster: `/images/projects/${project.slug}/work-motion-poster.jpg`,
      width: 1280,
      height: 720,
      crop: { top: 0, right: 0, bottom: 0, left: 0 },
      corner: null,
      device: "browser",
    };
  }
  const visual = getCaseStudyStages(project)[0]?.stories[0]?.visual;
  if (visual?.type !== "video" || visual.media.isPlaceholder) return null;
  return {
    src: visual.media.src,
    title: visual.media.title,
    poster: visual.media.poster.src,
    width: visual.media.poster.width,
    height: visual.media.poster.height,
    crop: visual.crop ?? { top: 0, right: 0, bottom: 0, left: 0 },
    corner: visual.corner ?? null,
    device: visual.corner ? "phone" : "browser",
  };
}

/** The frame its case study opens on, which the flight from the pavilion ends in. */
function openingOf(project: Project): CaseOpening | null {
  const { items } = buildReel(project, getCaseStudyStages(project));
  const frame = items.find((item) => item.type === "frame");
  if (!frame || frame.full) return null;
  return {
    spec: frame.spec,
    aspect: frame.aspect,
    mobile: frame.mobile,
    // The same fallback the frame uses for its phone shape (CaseStudyReel's Frame).
    mobileAspect: frame.mobileAspect ?? Math.max(frame.aspect, 0.8),
    colors: getCaseStudyColors(project),
  };
}

export default function Home() {
  const projects: IndexProject[] = getFeaturedProjects().map((project) => ({
    slug: project.slug,
    title: project.title,
    year: String(project.year),
    role: project.role.join(" + "),
    category: project.category,
    summary: INDEX_SUMMARIES[project.slug] ?? project.shortDescription,
    href: getProjectRoute(project),
    viewLabel: project.slug === "playground" ? "Open the playground" : undefined,
    wordmark: WORDMARKS[project.slug] ?? null,
    demo: demoOf(project),
    opening: openingOf(project),
  }));

  return (
    <main id={pageLandmarkIds.main}>
      <WorkIndex projects={projects} />
    </main>
  );
}
