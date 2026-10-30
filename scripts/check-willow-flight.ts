import assert from "node:assert/strict";
import { test } from "node:test";
import { Vector3 } from "three";
import {
  sampleAboutRiverJourney,
  riverDeparturePresence,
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
  sampleAboutRiverJourney(0.12, config, a);
  assert.ok(a.target.clone().sub(a.eye).z < 0.1);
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
  sampleAboutRiverJourney(0.7, config, result);
  assert.ok(result.eye.distanceTo(new Vector3(...toWorld(config.frame, [0, 5.5, 25]))) < 1e-9);
  assert.ok(result.target.distanceTo(new Vector3(...toWorld(config.frame, [0, 12, -30]))) < 1e-9);
  assert.equal(result.fov, 43);
  sampleAboutRiverJourney(1, config, result);
  assert.ok(result.eye.distanceTo(new Vector3(...config.footer.eye)) < 1e-9);
  assert.ok(result.target.distanceTo(new Vector3(...config.footer.target)) < 1e-9);
  assert.equal(result.fov, 42);
  assert.equal(riverDeparturePresence(1), 1);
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
