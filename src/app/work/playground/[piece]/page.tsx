import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { pieceStages } from "@/components/playground/pieceStages";
import { pageLandmarkIds } from "@/config/sections";
import { getNextPiece, getPiece, playgroundPieces } from "@/content/playground/pieces";

type PiecePageProps = Readonly<{ params: Promise<{ piece: string }> }>;

export const generateStaticParams = () => playgroundPieces.map(({ slug }) => ({ piece: slug }));

export async function generateMetadata({ params }: PiecePageProps): Promise<Metadata> {
  const piece = getPiece((await params).piece);
  if (!piece) return {};
  return {
    title: piece.title,
    description: piece.line,
    alternates: { canonical: `/work/playground/${piece.slug}` },
  };
}

/** One piece, live and full screen. */
export default async function PiecePage({ params }: PiecePageProps) {
  const { piece: slug } = await params;
  const Stage = pieceStages[slug];
  if (!Stage) notFound();
  const next = getNextPiece(slug);

  return (
    <main id={pageLandmarkIds.main}>
      <Stage
        next={next ? { title: next.title, href: `/work/playground/${next.slug}` } : undefined}
      />
    </main>
  );
}
