# Cabin builder

`builder.ts` owns one GLTFLoader result, safe routes, movement state and GPU
resources. `builderAnimation.ts` owns the AnimationMixer, root-motion removal,
loop preparation and boot grounding. `world.ts` updates the actor in the existing
render loop and disposes it before scenery teardown. The character participates
in the existing staged shader warm-up. Mobile keeps receiving shadows but skips
character shadow casting. No dependencies or additional animation loops were added.

## Asset and animation

`public/assets/cabin/characters/builder.glb` is the supplied
`3d+character+model.glb`, copied without changing materials, textures or skeleton.
Unlike the first two exports, this file has one 4.958-second animation with 195
channels. Despite its in-place name, the take advances at the hips. The cloned
playback clip removes horizontal travel, retaining bounded sway; authored travel
sets world speed to approximately 0.923m/s at the character's 1.65m scale.
The final 0.2 seconds blend into the initial pose to smooth the generated take's
loop seam. The source clip remains unchanged. Forward is +Z in this export.

Pauses hold the current walk pose without resetting animation time. There is no
standing idle clip. New animation states should select explicit clips; don't
synthesize missing wave/sit/build animations.

## Placement and route

World units are metres. Spawn and candidate waypoints come from the existing
cabin/porch routing bounds. Points and straight connections are sampled against
the existing world collider and nearby scenery triangles with body clearance,
once at loading. Four points validate. The front connection is blocked by scenery;
the connected route follows the other three sides. Spawn is near (1.8, 0, 7.5).
The actor turns before starting a new leg, eases movement and animation together,
and pauses for 1.5–3.5 seconds at arrivals. No raycasts run during updates.

A bounded set of boot vertices is skinned each frame to place the lowest boot on
the same terrain height function used by the world. This is ground correction,
not independent foot IK; slopes and held walk poses can still look imperfect.

## Verification

Run `node --import tsx --test scripts/check-builder.ts` for real-asset checks of
root drift across loops, measured speed, boot grounding and paused playback.
The test uses placeholder textures because Node has no image decoder; Chrome
smoke checks exercise the original textures on desktop and touch-sized viewports.
Development performance marks `cabin:builder-arrival` record completed waypoints.
The initial `cabin:builder-animated` mark records speed, validated routes and spawn.

The embedded source is approximately 11MiB and is preserved unoptimized. Local
browser checks are not physical-phone or slow-network performance benchmarks.

The final Chrome patrol check completed the west, north and east legs with
three waypoint arrivals and variable pauses, without console errors or height
drift. Touch-sized Chrome also loaded and animated without console errors.
The production loading check passed its median budgets: 2,614ms to the first
frame (budget 3,500ms) and 360ms longest freeze (budget 800ms). One cold run was
slower (4,232ms / 809ms), so slow-network and physical-device testing remains useful.
Repository-wide checks still report existing failures outside the changed files:
81 lint errors, formatting issues in 17 files, and five scene-registry/performance
assertions. Changed-file lint/format, typecheck, content validation, all ten scroll
tests, the builder regression test and the production build pass.
