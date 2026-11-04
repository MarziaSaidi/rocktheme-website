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
 * The work playing small under its logo: the same recording that opens the
 * project's case study, framed the same way (a phone where the recording is
 * of a device, a browser otherwise).
 */
function demoOf(project: Project): IndexDemo | null {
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
    summary: project.shortDescription,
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
