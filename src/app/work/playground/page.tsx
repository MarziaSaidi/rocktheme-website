import type { Metadata } from "next";

import { Playground } from "@/components/playground/Playground";
import { pageLandmarkIds } from "@/config/sections";
import { getNextProject, getProjectRoute, requireProjectBySlug } from "@/content/projects";

const project = requireProjectBySlug("playground");

export const metadata: Metadata = {
  title: project.seo.title,
  description: project.seo.description,
  alternates: { canonical: project.caseStudyUrl },
};

export default function PlaygroundPage() {
  const next = getNextProject(project);

  return (
    <main id={pageLandmarkIds.main}>
      <Playground next={{ title: next.title, href: getProjectRoute(next) }} />
    </main>
  );
}
