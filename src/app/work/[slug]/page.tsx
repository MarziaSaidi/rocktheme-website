import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CaseStudyReel } from "@/components/work/reel/CaseStudyReel";
import { buildReel } from "@/components/work/reel/reelItems";
import { pageLandmarkIds } from "@/config/sections";
import {
  getCaseStudyColors,
  getCaseStudyStages,
  getNextProject,
  getPreviousProject,
  getProjectBySlug,
  getProjectRoute,
  getProjectStaticParams,
} from "@/content/projects";

type CaseStudyPageProps = Readonly<{
  params: Promise<{ slug: string }>;
}>;

export function generateStaticParams() {
  // The Playground has its own page beside this one.
  return getProjectStaticParams().filter(({ slug }) => slug !== "playground");
}

export async function generateMetadata({ params }: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {};
  }

  return {
    title: project.seo.title,
    description: project.seo.description,
    alternates: { canonical: project.caseStudyUrl },
  };
}

/**
 * Case-study route: a reel built from the project's record.
 *
 * Every route, its metadata, its content, its colours and its next study come
 * from the registry. There is no per-project code path anywhere on this page.
 */
export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const next = getNextProject(project);
  const previous = getPreviousProject(project);
  const { intro, items } = buildReel(project, getCaseStudyStages(project));

  return (
    <main id={pageLandmarkIds.main} data-case-study-page="">
      <CaseStudyReel
        key={project.slug}
        slug={project.slug}
        intro={intro}
        items={items}
        colors={getCaseStudyColors(project)}
        previous={
          previous
            ? {
                title: previous.title,
                href: getProjectRoute(previous),
                colors: getCaseStudyColors(previous),
              }
            : undefined
        }
        next={
          next.slug !== project.slug
            ? { title: next.title, href: getProjectRoute(next), colors: getCaseStudyColors(next) }
            : undefined
        }
      />
    </main>
  );
}
