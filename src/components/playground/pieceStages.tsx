import dynamic from "next/dynamic";
import type { ComponentType, ReactNode } from "react";

/** What every live piece takes. */
export type PieceStageProps = Readonly<{
  /** In the gallery: when it was made. The piece then hangs over the page's title. */
  made?: ReactNode;
  /** Full screen: the way to the next piece, once there is one. */
  next?: Readonly<{ title: string; href: string }>;
}>;

/** Each piece's live component, loaded only when it is shown. */
export const pieceStages: Readonly<Record<string, ComponentType<PieceStageProps>>> = {
  "koi-fan": dynamic(() => import("@/components/koi-fan/KoiFanStage").then((m) => m.KoiFanStage)),
};
