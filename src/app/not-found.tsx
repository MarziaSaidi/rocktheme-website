import type { Metadata } from "next";
import Link from "next/link";

import { LostPath, lostStyles } from "@/components/lost/LostPath";
import { DotArrow } from "@/components/primitives/DotArrow";
import { pageLandmarkIds } from "@/config/sections";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id={pageLandmarkIds.main}>
      <LostPath
        title="No path here"
        body="This page doesn’t exist, or it has moved. The work is still where it was."
      >
        <Link className={lostStyles.way} href="/">
          See the work <DotArrow />
        </Link>
        <Link className={lostStyles.way} href="/about">
          About Marzia <DotArrow />
        </Link>
      </LostPath>
    </main>
  );
}
