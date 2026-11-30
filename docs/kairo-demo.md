# Kairo demo

Draft route: `/work/kairo`. Kairo is included in the shared homepage index with the same recording and underwater wordmark system.

The current silent recording, `product-demo-refinement.mp4`, shows the actual production app: describe a piano-teaching need, generate a live Claude demo, select a time, open Refine, request a 60-minute lesson and a 30-minute buffer, regenerate using the earlier context, and complete the revised workflow through confirmation. Names, calendars and bookings are fictional; no real booking, calendar connection or email delivery occurs.

The roughly 43-second, 1600 × 870 H.264 MP4 has no captions, voiceover, promotional overlays or fabricated UI states. It contains browser frames captured at approximately eight per second and encoded at 30 fps. The first generation's wait and a static hold are trimmed; every recorded interaction is retained. Gaps between capture segments are excluded. The earlier recording is retained as `product-demo.mp4` but is no longer referenced by the case study or homepage.

The case study leads with the supplied product/engineering framing and headline. It separates product strategy, bounded composition and interaction design, without inventing research findings or measured business outcomes. The snowy landscape appears in the real interface; it is not the central case-study argument.

The white night-scene logo preserves the app's Onest 650 wordmark and rounded-square ring mark. The outlined SVG is the editable source; the PNG feeds the existing texture/reflection system. Kairo's source repository is unchanged. No deployment or Git push was performed.

## 2026-11-30 — Scenario and implementation evidence

The case study now follows the piano example throughout the worked journey. `piano-request.png` and `piano-generated.png` are exact frames at 4 and 8 seconds of the existing 42.8-second recording, extracted with FFmpeg without cropping, compositing or changing UI text. At 4 seconds, the visitor has entered the piano request while the recorded dentist starter is still shown. At 8 seconds, the generated 30-minute piano workflow has replaced the starter. The original screenshot/video assets remain unchanged; the demo video now uses the generated piano frame as its poster.

The dentist text in the cleared upper field is a placeholder, not submitted context. This is established by read-only inspection of `src/components/Landing.tsx` (`setInput('')` after successful generation) and `ExperienceLab.tsx` (the empty input displays `pack.placeholder`) in `/Users/marziasaidi/Projects/kairo`. The portfolio labels the distinction rather than modifying screenshot pixels or claiming the app ambiguity has been fixed.

Other source-backed behavior:
- `GeneratedDemo.tsx` sends earlier context with the refinement but initializes a fresh workflow after success. Selected time and entered answers are reset. A failed refinement preserves the current demo and refinement input, with an error explaining that the experience is still available.
- `api/demo/route.ts` validates the specification and product capabilities, requests one repair and rejects a second invalid specification. This is not proof of semantic correctness for all possible text.
- `lib/demo.ts` computes availability and invalidates a selected time when changed constraints make it unavailable.

The recovery section is an implementation explanation, not a screenshot or recording of a reproduced failure. No new generation requests, API calls, user sessions, model-performance measurements or changes to the Kairo source project were made. The original recording trims generation waits, so its duration is not evidence of typical response latency. Product-understanding and standard-tour comparisons remain proposed research.
