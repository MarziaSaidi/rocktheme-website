/** The selected exhibit, shared by the ordinary page and its 3D display. */
export type PavilionExhibit = Readonly<{
  slug: string;
  src: string;
  poster: string;
  aspect: number;
}>;
let exhibit: PavilionExhibit | null = null;
export function publishPavilionExhibit(next: PavilionExhibit | null) {
  exhibit = next;
}
export function readPavilionExhibit() {
  return exhibit;
}
