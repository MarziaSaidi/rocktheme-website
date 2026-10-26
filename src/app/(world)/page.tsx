import { WorkIndex, type IndexProject } from "@/components/work/WorkIndex";
import { pageLandmarkIds } from "@/config/sections";
import { getFeaturedProjects, getProjectRoute } from "@/content/projects";
import { WORDMARKS } from "@/content/projects/wordmarks";

export default function Home() {
  const projects: IndexProject[] = getFeaturedProjects().map((project) => ({
    slug: project.slug,
    title: project.title,
    year: String(project.year),
    role: project.role.join(" + "),
    category: project.category,
    href: getProjectRoute(project),
    wordmark: WORDMARKS[project.slug] ?? null,
  }));

  return (
    <main id={pageLandmarkIds.main}>
      <WorkIndex projects={projects} />
    </main>
  );
}
