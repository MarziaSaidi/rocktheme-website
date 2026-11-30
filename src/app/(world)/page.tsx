import { WorkIndex, type IndexDemo, type IndexProject } from "@/components/work/WorkIndex";
import { pageLandmarkIds } from "@/config/sections";
import {
  getCaseStudyStages,
  getFeaturedProjects,
  getProjectRoute,
  type Project,
} from "@/content/projects";
import { WORDMARKS } from "@/content/projects/wordmarks";

/**
 * Authored banner films, shown only on the Work index before each case study.
 * Sources live in design/work-films; case-study media stays in the project records.
 */
const BANNER_FILMS: Record<string, string> = {
  "quill-and-pigeon": "Quill & Pigeon: spreadsheet cells, date validation, and contact import",
  survue:
    "Survue: a car comes up behind the rider, the road turns green, amber, then red, and the app switches to light mode",
  forma: "Forma: pick a day and a class, see the balance drop from 200 to 160, then book",
  kairo: "Kairo: a visitor’s words become a demo, then a plain-language refinement updates it",
};

/** One short line under each logo on the Work index; case studies keep the full description. */
const INDEX_SUMMARIES: Record<string, string> = {
  "quill-and-pigeon": "A spreadsheet contact import that catches mistakes.",
  survue: "A bike app that warns cyclists of cars behind.",
  forma: "A studio app for booking classes with credits.",
  kairo: "A product demo that adapts to each visitor.",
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

export default function Home() {
  const projects: IndexProject[] = getFeaturedProjects().map((project) => ({
    slug: project.slug,
    title: project.title,
    year: String(project.year),
    role: project.role.join(" + "),
    category: project.category,
    summary: INDEX_SUMMARIES[project.slug] ?? project.shortDescription,
    href: getProjectRoute(project),
    wordmark: WORDMARKS[project.slug] ?? null,
    demo: demoOf(project),
  }));

  return (
    <main id={pageLandmarkIds.main}>
      <WorkIndex projects={projects} />
    </main>
  );
}
