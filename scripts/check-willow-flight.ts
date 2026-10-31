import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import {
  sampleAboutRiverJourney,
  riverDeparturePresence,
  riverProgressAt,
  riverScrollAt,
  type AboutRiverJourney,
} from "../src/webgl/core/aboutRiverJourney";
import type { CameraPose } from "../src/webgl/core/cameraJourney";
import { toWorld } from "../src/webgl/core/chapterFrame";
const pose = (): CameraPose => ({ eye: new Vector3(), target: new Vector3(), fov: 0 });
const config: AboutRiverJourney = {
  frame: { origin: [100, 0, 160], yaw: -Math.PI * 0.75 },
  start: { eye: [-29.5, 1.55, 12], target: [-19.64, 3.2154, 12], fov: 42 },
  footer: { eye: [-12, 1.55, 38], target: [-12, 3.2154, 47.86034], fov: 42 },
  portrait: false,
  aspect: 1850 / 850,
};
test("arrival reveals solid geometry through camera movement", () => {
  for (const p of [0, 0.12, 0.25, 0.4, 0.55, 0.72]) {
    assert.equal(riverDeparturePresence(p), 1);
  }
  assert.equal(riverDeparturePresence(1), 1);
});
test("the route passes the crack before curving right without an intermediate stop", () => {
  const a = pose(),
    b = pose();
  sampleAboutRiverJourney(0, config, a);
  assert.ok(a.eye.distanceTo(new Vector3(...config.start.eye)) < 1e-9);
  // Still facing the crack: the look has only begun to lead the turn.
  sampleAboutRiverJourney(0.12, config, a);
  const startLook = new Vector3(...config.start.target).sub(new Vector3(...config.start.eye));
  assert.ok(a.target.clone().sub(a.eye).angleTo(startLook) < (5 * Math.PI) / 180);
  sampleAboutRiverJourney(0.3, config, a);
  assert.ok(a.eye.x > 18 && a.eye.z > 12);
  assert.ok(a.target.z > a.eye.z);
  for (const boundary of [0.25, 0.55, 0.72]) {
    sampleAboutRiverJourney(boundary - 0.000001, config, a);
    sampleAboutRiverJourney(boundary + 0.000001, config, b);
    assert.ok(a.eye.distanceTo(b.eye) < 0.003);
    assert.ok(a.target.distanceTo(b.target) < 0.003);
  }
});
test("In short retains the approved composition and Contact regains its original camera", () => {
  const result = pose();
  // The middle of the push is the approved composition.
  sampleAboutRiverJourney(0.635, config, result);
  assert.ok(result.eye.distanceTo(new Vector3(...toWorld(config.frame, [0, 5.5, 25]))) < 1e-9);
  assert.ok(result.target.distanceTo(new Vector3(...toWorld(config.frame, [0, 12, -30]))) < 1e-9);
  assert.ok(Math.abs(result.fov - 43) < 1e-9);
  sampleAboutRiverJourney(1, config, result);
  assert.ok(result.eye.distanceTo(new Vector3(...config.footer.eye)) < 1e-9);
  assert.ok(result.target.distanceTo(new Vector3(...config.footer.target)) < 1e-9);
  assert.equal(result.fov, 42);
  assert.equal(riverDeparturePresence(1), 1);
});
test("the look turns at an even rate under the comfort limit and the camera never parks before the settle", () => {
  // About 1860 px of scroll carry the route on a 1440 x 900 desktop, 1676 on a 375 x 812 phone.
  for (const [portrait, px, footerProgress] of [
    [false, 1860, 1.43],
    [true, 1676, 1.36],
  ] as const) {
    const route = { ...config, portrait, footerProgress, aspect: portrait ? 375 / 812 : 1.6 };
    const a = pose(),
      b = pose();
    let peakTurn = 0;
    for (let i = 0; i < footerProgress * 1000; i++) {
      const p = i / 1000;
      sampleAboutRiverJourney(p, route, a);
      sampleAboutRiverJourney(p + 0.001, route, b);
      const turn =
        (a.target.clone().sub(a.eye).angleTo(b.target.clone().sub(b.eye)) * 180) / Math.PI;
      peakTurn = Math.max(peakTurn, turn / (0.001 * px));
      if (p > 0.05 && p < 0.71) assert.ok(a.eye.distanceTo(b.eye) > 1e-5, `parked at ${p}`);
    }
    // Well inside the 0.2°/px comfort limit the scene checks hold the rest of the site to.
    assert.ok(peakTurn < 0.15, `portrait=${portrait}: peak turn ${peakTurn}°/px`);
  }
});
test("reversing scroll retraces every stage", () => {
  const a = pose(),
    b = pose();
  for (let i = 100; i >= 0; i--) {
    sampleAboutRiverJourney(i / 100, config, a);
    sampleAboutRiverJourney(1 - (100 - i) / 100, config, b);
    assert.ok(a.eye.distanceTo(b.eye) < 1e-9);
  }
});

test("desktop and mobile routes clear the entire mountain footprint plus a camera margin", () => {
  // Conservative horizontal radii from the supplied mountain GLB bounds,
  // scaled by the layouts in rift.ts; this includes both sides of the crack.
  for (const [portrait, centreX, centreZ, radius] of [
    [false, -5, 18.2, 7.5],
    [true, 10, 16.9, 6.8],
  ] as const) {
    const result = pose();
    for (let i = 0; i <= 2000; i++) {
      sampleAboutRiverJourney(i / 2000, { ...config, portrait }, result);
      const clearance = Math.hypot(result.eye.x - centreX, result.eye.z - centreZ) - radius;
      assert.ok(
        clearance >= 3,
        `portrait=${portrait}, progress=${i / 2000}, clearance=${clearance}`,
      );
    }
  }
});

test("the camera keeps gliding until footer content is framed", () => {
  const result = pose();
  const route = { ...config, footerProgress: 1.36 };
  sampleAboutRiverJourney(1, route, result);
  assert.ok(result.eye.distanceTo(new Vector3(...config.footer.eye)) > 20);
  sampleAboutRiverJourney(1.36, route, result);
  assert.ok(result.eye.distanceTo(new Vector3(...config.footer.eye)) < 1e-9);
  assert.equal(riverDeparturePresence(1), 1);
});

test("the pinned facts stretch the push, never the flight or a jump", () => {
  const even = { start: 1000, end: 3000 };
  assert.equal(riverProgressAt(2000, even), 0.5);
  const held = { start: 1000, end: 4600, hold: [2000, 3800] as const };
  // The flight and the departure keep their scroll; the push fills the pin.
  assert.ok(Math.abs(riverProgressAt(2000, held) - 0.55) < 1e-9);
  assert.ok(Math.abs(riverProgressAt(3800, held) - 0.72) < 1e-9);
  assert.equal(riverProgressAt(4600, held), 1);
  // Onward, gapless, and the push takes over at the flight's own rate.
  let last = 0;
  for (let scroll = 1000; scroll <= 5000; scroll += 1) {
    const p = riverProgressAt(scroll, held);
    assert.ok(p >= last && p - last < 0.001, `scroll ${scroll}: ${last} → ${p}`);
    last = p;
  }
  const before = riverProgressAt(2000, held) - riverProgressAt(1999, held);
  const after = riverProgressAt(2001, held) - riverProgressAt(2000, held);
  assert.ok(Math.abs(after / before - 1) < 0.01, `rate ${before} → ${after}`);
  // A reload lands back on the same progress.
  for (const p of [0.2, 0.6, 0.7, 0.9]) {
    assert.ok(Math.abs(riverProgressAt(riverScrollAt(p, held), held) - p) < 1e-6);
  }
});
