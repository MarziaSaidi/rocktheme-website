# Survue case-study asset map

The case study is authored in `src/content/projects/records/survue.project.ts`. Original images live under `public/images/projects/survue/story/`; the interaction prototype is under `public/media/projects/survue/`.

| Stage | Stories | Evidence |
| --- | ---: | --- |
| Overview | 1 | Visitor-controlled prototype video; role, design question and built scope |
| Problem | 1 | Original user-flow diagram with mobile alternative |
| App structure | 1 | Original Welcome, Pair, Home, Detection and Settings wireframes |
| Warning screen | 2 | Three annotated concepts; green, yellow and red state explorer |
| Outcome | 2 | Pairing, Gallery and Settings screens; contribution and proposed rider evaluation |

Survue uses `storyPlayback: "manual"`. Existing authored stage IDs (`context`, `problem`, `structure`, `detection`, `delivery`) and story IDs are retained. `validation-plan` adds a proposed testing story, not completed research.

## Original versus reconstructed artifacts

Welcome, Pair, Home, Detection, and Settings are the original wireframes used in the current process board. Retrospective Ready and Gallery low-fidelity files remain in the asset folder but are not included in the current case-study record. Do not describe those unused files as original process evidence.

## Evidence boundaries

The current record states founding product design and C# implementation with two engineering interns, using Figma, C#, and .NET. It does not document exact implementation ownership, a production release, road testing, detection thresholds or accuracy, or measured safety outcomes. The copy preserves the established contribution and explicitly separates interface evidence from these unverified claims.

The owner confirmed on 2026-11-30 that there is no redesign. The hi-fi screens in the case study (pairing, the three ride states, Gallery, Settings) belong to the same Survue project. The `v4` asset filenames do not establish a separate project or a 2026 redesign. An earlier version of this note incorrectly described them that way; do not use that description as project history. The red state now reads “High risk”, so the earlier “Level Risk 1” mismatch no longer appears. Six of them carry their Figma motion as muted MP4 loops in `public/media/projects/survue/` (ride-green, ride-yellow, ride-red, pair-nearby, finish-setup, gallery), exported at 2x/60 fps with Figma's video export. Settings has no timeline and stays a still. The ride timelines run about 32 s but all their motion is in the first 2.6 s, so the ride loops are cut to the first 4 s. The PNGs stay as posters, the reduced-motion frame and the explorer fallback. The Overview demo (`survue-demo.mp4`, 42 s, 784x1616, an iPhone shell from the Forma studio with a Dynamic Island, on the case-study plate colour) is cut from the same Figma exports along the file’s two prototype flows, using their transitions: slide-in (0.4 s spring) for Get started, opening a clip and Alert style, a 0.25 s dissolve elsewhere, and hard cuts with the prototype timeouts in the ride loop (1.5, 1.8, 2.6, 4.1 s). Welcome, Home, Ride saved, Clip and Alert style use stills, because their Figma timelines are 600 s and Figma only exports up to 5 minutes. A soft touch mark shows each tap. It ends by tapping the sun in Settings › Appearance: light mode spreads out from that button, then a light Green and Yellow ride state show that the whole app follows the theme. Warning comprehension, non-color cues, and connection-loss behavior are presented as future validation priorities, not completed work.

Individual Searching, Connecting, My Recordings detail, expanded Sound, and expanded User Warnings screens are not available. Their absence is documented here rather than narrated as asset-production notes in the portfolio. The project remains a draft.

## Confirmed visual foundations

The user confirmed the founder defined the palette and Helvetica Neue. Palette: dark background #000000; dark options card #212020; light background #F2F2F2; light card #FFFFFF; safe passage #0FA958; level-one risk #EAC234; red road/vehicle warning and founder-directed onboarding action #E4002B. The designer selected icons through Iconify's Figma plugin. Original PNG exports are preserved under `public/images/projects/survue/foundations/`.

The components show only exported states: filled primary action, outlined device alternative, collapsed/expanded Theme settings row, and one toggle state. No disabled, pressed, or loading variants are fabricated. Helvetica Neue examples demonstrate the confirmed family, not original type sizes or weights. The user requested a standard mobile spacing hierarchy: 4, 8, 12, 16, 24, 32 px. It is clearly labelled a proposed guideline rather than original Figma measurements.

## Presentation references

The October refinement groups theme surfaces separately from semantic colors, composes related component states together, introduces a larger typography specimen, and moves navigation away from the artifacts. Reference studies: Hannah Hill's FieldAgent (`https://hannahhill.design/caseStudyDesignSystem.html`) for library relationships, and Eva Yu's Business of Home (`https://www.evayudesign.com/case-study-business-of-home`) for grouped component boards. Survue uses its own assets and visual language; no source imagery is copied.
