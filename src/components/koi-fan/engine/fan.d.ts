export type KoiFan = Readonly<{
  /** One slow sweep toward the viewer. */
  swing(): void;
  /** Drops food; without a place, somewhere in the open water. */
  feed(x?: number, y?: number): void;
  /** What is under a pointer. */
  at(
    point: Readonly<{ clientX: number; clientY: number; pointerType?: string }>,
  ): "water" | "tassel" | null;
  /** Where the fan hangs and how much is in view, in fan units. */
  frame(view: readonly [number, number], pivot: readonly [number, number]): void;
  /** Holds the picture still, or lets it run on. */
  pause(on: boolean): void;
  destroy(): void;
}>;

export function createLivingFan(
  canvas: HTMLCanvasElement,
  options?: Readonly<{
    view?: readonly [number, number];
    pivot?: readonly [number, number];
    quality?: "high" | "low";
    /** The pond texture's width in pixels. */
    pondWidth?: number;
    /** 1 is the finished, open fan. */
    fold?: number;
  }>,
): KoiFan;
