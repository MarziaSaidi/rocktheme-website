# Mission Control demo

Draft case-study route: `/work/mission-control`.

The 1600 × 870 silent MP4 records the real production app with clearly labelled sample returns. It includes a live OpenAI assessment, staff note, approval, and persisted event history. No store is connected and no payment is issued. There are no captions, voiceover, fabricated UI states, or promotional overlays.

Capture uses browser frames at approximately eight captures per second, encoded into an H.264 MP4 at 30 fps with fast-start metadata. Failed takes and gaps between recording segments are excluded. The source UI and generated assessment are unaltered. This is an edited browser workflow capture, not a native desktop screen recording.

The project record is marked `draft`, is included in the homepage index with the shared demo and sinking/rising wordmark transition, and uses the existing case-study video player. No deployment or Git push was performed.

The transparent white wordmark is outlined from the same Caveat 600 lettering used by the app. The SVG is the editable source; the PNG is used by the existing WebGL texture and reflection system.
