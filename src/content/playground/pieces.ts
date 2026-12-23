/**
 * Every piece in the Playground, newest first. To add one: put its film and
 * still in public/, add it here, and add its live component in
 * components/playground/pieceStages.tsx. The gallery lays itself out.
 */
export type PlaygroundPiece = Readonly<{
  slug: string;
  title: string;
  /** Year and month, "2026-12". */
  made: `${number}-${number}`;
  /** One line: what it is and what you can do with it. */
  line: string;
  film: string;
  still: string;
}>;

export const playgroundPieces: readonly PlaygroundPiece[] = [
  {
    slug: "koi-fan",
    title: "Koi Fan",
    made: "2026-12",
    line: "A silk fan with a living pond on it. Feed the koi, or move the fan and watch them scatter.",
    film: "/media/playground/koi-fan.mp4",
    still: "/images/playground/koi-fan.jpg",
  },
];

export const getPiece = (slug: string) => playgroundPieces.find((piece) => piece.slug === slug);

/** The piece after this one, round the loop; none while there is only one. */
export function getNextPiece(slug: string): PlaygroundPiece | undefined {
  if (playgroundPieces.length < 2) return undefined;
  const index = playgroundPieces.findIndex((piece) => piece.slug === slug);
  return playgroundPieces[(index + 1) % playgroundPieces.length];
}

/** "December 2026" */
export const madeLabel = (made: PlaygroundPiece["made"]) =>
  new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${made}-01T00:00:00Z`),
  );

/**
 * How many pieces stand in each row under the newest one: twos and threes in
 * turn, never a lone piece at the end of a longer list.
 */
export function galleryRows(count: number): number[] {
  const rows: number[] = [];
  let left = count;
  let next = 2;
  while (left > 0) {
    const take = left <= 3 ? left : left === 4 ? 2 : next;
    rows.push(take);
    left -= take;
    next = next === 2 ? 3 : 2;
  }
  return rows;
}
