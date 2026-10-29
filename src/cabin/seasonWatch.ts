import { Color, Group, InstancedMesh, Object3D, PointLight, SRGBColorSpace } from "three";
import { varyingProperty } from "three/tsl";
import { MeshStandardNodeMaterial } from "three/webgpu";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { HALL } from "./stations";

type Keep = <T extends { dispose: () => void }>(item: T) => T;
export const WATCH_POSITION = [-10.4, HALL.floor + 4.1, -18] as const;
const WIDTH = 5.8;
const NAMES = ["SPRING", "SUMMER", "AUTUMN", "WINTER"];
const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const random = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Sample the four paintings into the physical tile grid, never a flat image plane. */
async function seasonalColors(columns: number, rows: number): Promise<Color[][]> {
  const image = new Image();
  image.src = "/assets/cabin/season-keeper-atlas.png";
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = columns;
  canvas.height = rows;
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  return NAMES.map((_, season) => {
    context.drawImage(
      image,
      ((season % 2) * image.width) / 2,
      (Math.floor(season / 2) * image.height) / 2,
      image.width / 2,
      image.height / 2,
      0,
      0,
      columns,
      rows,
    );
    const pixels = context.getImageData(0, 0, columns, rows).data;
    return Array.from({ length: columns * rows }, (_, i) =>
      new Color().setRGB(
        pixels[i * 4]! / 255,
        pixels[i * 4 + 1]! / 255,
        pixels[i * 4 + 2]! / 255,
        SRGBColorSpace,
      ),
    );
  });
}

export async function buildSeasonWatch(keep: Keep, mobile: boolean) {
  const columns = mobile ? 120 : 156;
  const rows = mobile ? 78 : 102;
  const step = WIDTH / columns;
  const height = rows * step;
  const colors = await seasonalColors(columns, rows);
  const group = new Group();
  group.position.set(...WATCH_POSITION);
  group.userData.kind = "season-watch";
  const points = Array.from({ length: columns * rows }, (_, i) => {
    const seed = random(i);
    const angle = random(i + 72) * Math.PI * 2;
    return {
      x: ((i % columns) + 0.5) * step - WIDTH / 2,
      y: height / 2 - (Math.floor(i / columns) + 0.5) * step,
      seed,
      dx: Math.cos(angle) * (1.2 + seed * 2.1),
      dy: Math.sin(angle) * (0.8 + seed * 1.5) - 0.6,
      dz: 0.5 + random(i + 100) * 2.2,
      spin: random(i + 150) * Math.PI * 2,
    };
  });
  const material = keep(
    new MeshStandardNodeMaterial({
      color: "#ffffff",
      metalness: 0.2,
      roughness: 0.3,
      emissive: "#ffffff",
      emissiveIntensity: 0.58,
    }),
  );
  // The renderer uses node materials; preserve each tile's pigment in its soft glow.
  material.emissiveNode = varyingProperty("vec3", "vInstanceColor").mul(0.58);
  const tiles = keep(
    new InstancedMesh(
      keep(new RoundedBoxGeometry(step * 0.88, step * 0.88, step * 0.38, 1, step * 0.1)),
      material,
      points.length,
    ),
  );
  tiles.frustumCulled = false;
  group.add(tiles);
  const light = new PointLight("#e1e8ff", 65, 13, 2);
  light.position.set(-1.5, 3, 4);
  group.add(light);
  const dummy = new Object3D();
  let settledSeason = -1;
  let started: number | null = null;
  // Seed matrices and colors before the world's shader warm-up, even off screen.
  points.forEach((p, i) => {
    dummy.position.set(p.x, p.y, 0);
    dummy.updateMatrix();
    tiles.setMatrixAt(i, dummy.matrix);
    tiles.setColorAt(i, colors[0]![i]!);
  });
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  return {
    group,
    update(ms: number) {
      started ??= ms;
      const elapsed = (ms - started) / 1000;
      // Hold 5 seconds; burst outward, float for 2 seconds, then return tile by tile.
      const cycle = Math.floor(elapsed / 12);
      const phase = elapsed % 12;
      group.userData.phase = phase;
      const host = document.querySelector("[data-cabin-page]");
      if (host?.getAttribute("data-season") !== String(cycle % 4))
        host?.setAttribute("data-season", String(cycle % 4));
      const season = cycle % 4,
        next = (season + 1) % 4;
      if (phase < 5 && settledSeason === season) return;
      settledSeason = phase < 5 ? season : -1;
      points.forEach((p, i) => {
        const burstTime = clamp((phase - 5 - p.seed * 0.18) / 1.05);
        const scatter = 1 - Math.pow(1 - burstTime, 3);
        const returnAt = 8.2 + p.seed * 2.8;
        const rebuild = smooth((phase - returnAt) / 0.9);
        const amount = motion.matches ? 0 : scatter * (1 - rebuild);
        const drift = Math.max(0, phase - 6.2);
        dummy.position.set(
          p.x + (p.dx + Math.sin(elapsed * 0.7 + p.spin) * 0.2) * amount,
          p.y + (p.dy - Math.min(drift, 1.8) * 0.23 + Math.sin(elapsed + p.spin) * 0.18) * amount,
          (p.dz + Math.sin(elapsed * 0.6 + p.spin) * 0.24) * amount,
        );
        dummy.rotation.set(
          amount * (p.spin + elapsed * 0.22),
          amount * (p.spin * 0.7 + elapsed * 0.18),
          amount * p.spin * 0.4,
        );
        dummy.updateMatrix();
        tiles.setMatrixAt(i, dummy.matrix);
        tiles.setColorAt(
          i,
          colors[(motion.matches ? phase >= 8.2 : phase >= returnAt) ? next : season]![i]!,
        );
      });
      tiles.instanceMatrix.needsUpdate = true;
      if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
    },
  };
}
