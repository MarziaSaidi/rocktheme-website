import { projectRegistry } from "./projectRegistry";
import type { Project } from "./project.types";

const byOrder = (left: Project, right: Project) => left.order - right.order;

export function getAllProjects(options: { includeDisabled?: boolean } = {}): readonly Project[] {
  const projects = options.includeDisabled
    ? projectRegistry
    : projectRegistry.filter((project) => project.enabled);

  return [...projects].sort(byOrder);
}

export function getFeaturedProjects(): readonly Project[] {
  return getAllProjects().filter((project) => project.featured);
}

export function getProjectBySlug(
  slug: string,
  options: { includeDisabled?: boolean } = {},
): Project | undefined {
  return getAllProjects(options).find((project) => project.slug === slug);
}

export function requireProjectBySlug(
  slug: string,
  options: { includeDisabled?: boolean } = {},
): Project {
  const project = getProjectBySlug(slug, options);

  if (!project) {
    throw new Error(`Unknown project slug: ${slug}`);
  }

  return project;
}

export function getNextProject(project: Project): Project {
  return requireProjectBySlug(project.nextProjectSlug);
}

/** Invert the authored links; featured studies take priority over old draft branches. */
export function getPreviousProject(project: Project): Project | undefined {
  const candidates = getAllProjects().filter(
    (candidate) => candidate.slug !== project.slug && candidate.nextProjectSlug === project.slug,
  );
  return candidates.find((candidate) => candidate.featured) ?? candidates[0];
}

export function getProjectRoute(project: Pick<Project, "caseStudyUrl">): `/work/${string}` {
  return project.caseStudyUrl;
}

export function getProjectStaticParams(): readonly Readonly<{ slug: string }>[] {
  return getAllProjects().map(({ slug }) => ({ slug }));
}
