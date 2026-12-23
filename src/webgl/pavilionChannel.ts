/** The selected exhibit, shared by the ordinary page and its 3D display. */
export type PavilionExhibit = Readonly<{
  slug: string;
  src: string;
  poster: string;
  aspect: number;
}>;
let hovered = false;
/** The pointer is on the screen's link: the scene brings the film's light up. */
export const setPavilionHover = (next: boolean) => {
  hovered = next;
};
export const readPavilionHover = () => hovered;

let exhibit: PavilionExhibit | null = null;
const listeners = new Set<() => void>();

export function publishPavilionExhibit(next: PavilionExhibit | null) {
  exhibit = next;
  listeners.forEach((listener) => listener());
}

export function readPavilionExhibit() {
  return exhibit;
}

/** For a scene that only draws on demand (reduced motion) and so never polls. */
export function subscribePavilionExhibit(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The camera's flight into the screen; the picture is what fills the view at its end. */
export type PavilionFlight = Readonly<{
  /** The study's own colour, which floods the stone as the camera leaves. */
  tint: string;
  picture: Promise<HTMLCanvasElement>;
  onEnd: (picture: HTMLCanvasElement | null) => void;
}>;
let flight: PavilionFlight | null = null;
export const startPavilionFlight = (next: PavilionFlight | null) => {
  flight = next;
};
export const readPavilionFlight = () => flight;
