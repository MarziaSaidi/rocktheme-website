import Link from "next/link";

import { DotArrow } from "@/components/primitives/DotArrow";
import {
  galleryRows,
  madeLabel,
  playgroundPieces,
  type PlaygroundPiece,
} from "@/content/playground/pieces";

import { GalleryMotion } from "./motion";
import { PieceFilm } from "./PieceFilm";
import { pieceStages } from "./pieceStages";
import styles from "./Playground.module.css";

const hrefOf = (piece: PlaygroundPiece) => `/work/playground/${piece.slug}`;

function Tile({ piece }: Readonly<{ piece: PlaygroundPiece }>) {
  return (
    <li className={styles.tile}>
      <Link className={styles.open} href={hrefOf(piece)}>
        <span className={styles.screen}>
          <PieceFilm film={piece.film} still={piece.still} className={styles.media} />
        </span>
        <span className={styles.name}>
          <span className={styles.title}>
            {piece.title}
            <DotArrow className={styles.arrow} />
          </span>
          <time className={styles.made} dateTime={piece.made}>
            {madeLabel(piece.made)}
          </time>
        </span>
        <span className={styles.line}>{piece.line}</span>
      </Link>
    </li>
  );
}

/** Every piece on one page: the newest one live at the top, the rest in rows beneath. */
export function Playground({
  next,
}: Readonly<{ next: Readonly<{ title: string; href: string }> }>) {
  const [newest, ...rest] = playgroundPieces;
  if (!newest) return null;
  const Live = pieceStages[newest.slug];
  const rows = galleryRows(rest.length);

  return (
    <GalleryMotion>
      <article className={styles.page} data-case-reel="">
        <header className={styles.hero} data-playground-hero="">
          <h1 className={styles.heading}>Playground</h1>
          <p className={styles.intro}>
            Small pieces I make to try one idea at a time. They all run live.
          </p>
          {Live ? (
            <Live made={<time dateTime={newest.made}>{madeLabel(newest.made)}</time>} />
          ) : null}
        </header>

        {rows.map((size, row) => {
          const start = rows.slice(0, row).reduce((sum, n) => sum + n, 0);
          return (
            <ul
              key={start}
              className={styles.row}
              data-size={size}
              data-flip={row % 4 === 2 || undefined}
            >
              {rest.slice(start, start + size).map((piece) => (
                <Tile key={piece.slug} piece={piece} />
              ))}
            </ul>
          );
        })}

        <Link className={styles.next} href={next.href}>
          <span className={styles.nextLabel}>Next project</span>
          <span className={styles.nextTitle}>{next.title}</span>
        </Link>
      </article>
    </GalleryMotion>
  );
}
