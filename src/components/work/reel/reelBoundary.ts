export type ReelDirection = "previous" | "next";
export type BoundaryProgress = Readonly<{ direction: ReelDirection | null; progress: number }>;

/** A carry needs continued input toward an edge; moving away cancels it. */
export function advanceBoundary(
  state: BoundaryProgress,
  input: Readonly<{ atPrevious: boolean; atNext: boolean; push: number; dt: number }>,
): BoundaryProgress {
  const direction =
    input.atPrevious && input.push < 0
      ? "previous"
      : input.atNext && input.push > 0
        ? "next"
        : null;
  if (direction) {
    return {
      direction,
      progress: Math.min(1, (state.direction === direction ? state.progress : 0) + input.dt * 3),
    };
  }
  const stillAtEdge =
    state.direction === "previous" ? input.atPrevious : state.direction === "next" && input.atNext;
  if (!stillAtEdge || input.push !== 0) return { direction: null, progress: 0 };
  return { direction: state.direction, progress: Math.max(0, state.progress - input.dt * 0.2) };
}
