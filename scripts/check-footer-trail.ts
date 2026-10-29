import assert from "node:assert/strict";
import test from "node:test";
import { responsiveTrailAnchors, trailScale } from "../src/webgl/modules/trailScale";

const anchors = (x: number, span: number, y = 0) => ({
  heading: { x, y, width: span * 0.52, height: 60 },
  plane: { x: x + span * 0.6, y, width: span * 0.4, height: 80 },
});

test("desktop spread and travel remain exactly as authored", () => {
  assert.deepEqual(trailScale(1440, 900, anchors(240, 1000)), { spread: 1, travel: 1 });
  assert.deepEqual(trailScale(1280, 720, anchors(200, 900)), { spread: 0.8, travel: 1 });
});

test("phone and tablet paths shrink with the composition, not a tall screen", () => {
  const phone = trailScale(320, 900, anchors(24, 272));
  const tablet = trailScale(768, 1024, anchors(152, 580));
  assert.ok(phone.spread < tablet.spread);
  assert.equal(phone.spread, phone.travel);
  assert.equal(tablet.spread, tablet.travel);
  // Scrolling the same composition cannot change its proportions or direction.
  assert.deepEqual(trailScale(320, 900, anchors(24, 272, -500)), phone);
  assert.equal(trailScale(320, 1200, anchors(24, 272)).spread, phone.spread);
});

test("stacked mobile anchors keep the box exit to the right of the headline entry", () => {
  const stacked = {
    heading: { x: 24, y: 100, width: 272, height: 70 },
    plane: { x: 24, y: 280, width: 272, height: 110 },
  };
  const mapped = responsiveTrailAnchors(320, stacked);
  const boxExit = mapped.plane!.x - mapped.plane!.width * 0.15;
  const headlineEntry = mapped.heading!.x + mapped.heading!.width * 0.97;
  assert.ok(boxExit > headlineEntry, "particles must continue left toward the headline");
  assert.equal(mapped.heading!.y, stacked.heading.y);
  assert.equal(mapped.plane!.y, stacked.plane.y);
  assert.equal(responsiveTrailAnchors(1440, stacked), stacked);
});
