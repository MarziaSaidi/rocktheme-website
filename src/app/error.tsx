"use client";

import { useEffect } from "react";

import { LostPath, lostStyles } from "@/components/lost/LostPath";
import { DotArrow } from "@/components/primitives/DotArrow";
import { pageLandmarkIds } from "@/config/sections";

export default function ErrorPage({
  error,
  retry,
}: Readonly<{ error: Error & { digest?: string }; retry: () => void }>) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id={pageLandmarkIds.main}>
      <LostPath
        title="The lights went out"
        body="Something broke while this page was loading. Trying again usually fixes it."
      >
        <button type="button" className={lostStyles.way} onClick={() => retry()}>
          Try again <DotArrow />
        </button>
        {/* A full load, not a route change: whatever failed starts fresh. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a className={lostStyles.way} href="/">
          Back to the work <DotArrow />
        </a>
      </LostPath>
    </main>
  );
}
