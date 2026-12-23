import assert from "node:assert/strict";
import test from "node:test";
import {
  getAllProjects,
  getNextProject,
  getPreviousProject,
  requireProjectBySlug,
} from "../src/content/projects/projectLoader";
import { advanceBoundary, type BoundaryProgress } from "../src/components/work/reel/reelBoundary";

test("featured case studies have reciprocal forward and previous destinations, including wraparound", () => {
  for (const project of getAllProjects().filter((project) => project.featured)) {
    assert.equal(getPreviousProject(getNextProject(project))?.slug, project.slug);
    assert.equal(getNextProject(getPreviousProject(project)!).slug, project.slug);
  }
});

test("previous destinations prefer the live featured sequence over old placeholder branches", () => {
  assert.equal(getPreviousProject(requireProjectBySlug("forma"))?.slug, "survue");
  assert.equal(getPreviousProject(requireProjectBySlug("playground"))?.slug, "forma");
  assert.equal(getPreviousProject(requireProjectBySlug("survue"))?.slug, "playground");
  assert.equal(getPreviousProject(requireProjectBySlug("qalin")), undefined);
});

test("continued forward and reverse edge input fill at the same rate", () => {
  let next: BoundaryProgress = { direction: null, progress: 0 };
  let previous: BoundaryProgress = { direction: null, progress: 0 };
  for (let i = 0; i < 8; i++) {
    next = advanceBoundary(next, { atNext: true, atPrevious: false, push: 1, dt: 0.05 });
    previous = advanceBoundary(previous, { atNext: false, atPrevious: true, push: -1, dt: 0.05 });
    assert.equal(next.progress, previous.progress);
  }
  assert.deepEqual(next, { direction: "next", progress: 1 });
  assert.deepEqual(previous, { direction: "previous", progress: 1 });
});

test("ordinary scrolling and movement away from an edge cannot trigger a carry", () => {
  let state: BoundaryProgress = { direction: null, progress: 0 };
  for (let i = 0; i < 50; i++)
    state = advanceBoundary(state, { atNext: false, atPrevious: false, push: -1, dt: 0.05 });
  assert.deepEqual(state, { direction: null, progress: 0 });
  state = advanceBoundary(state, { atNext: false, atPrevious: true, push: -1, dt: 0.1 });
  assert(state.progress > 0);
  state = advanceBoundary(state, { atNext: false, atPrevious: true, push: 1, dt: 0.05 });
  assert.deepEqual(state, { direction: null, progress: 0 });
});

test("an isolated edge pulse decays without navigating", () => {
  let state = advanceBoundary(
    { direction: null, progress: 0 },
    { atPrevious: true, atNext: false, push: -1, dt: 0.05 },
  );
  for (let i = 0; i < 40; i++)
    state = advanceBoundary(state, { atPrevious: true, atNext: false, push: 0, dt: 0.05 });
  assert.equal(state.progress, 0);
});

test("switching edges cannot reuse accumulated progress", () => {
  const previous = advanceBoundary(
    { direction: "next", progress: 0.9 },
    { atPrevious: true, atNext: false, push: -1, dt: 0.05 },
  );
  assert.equal(previous.direction, "previous");
  assert(previous.progress < 0.2);
});
