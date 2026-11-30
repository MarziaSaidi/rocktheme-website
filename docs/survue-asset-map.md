# Survue case-study asset map

The case study is authored in `src/content/projects/records/survue.project.ts`. Original images live under `public/images/projects/survue/story/`; the interaction prototype is under `public/media/projects/survue/`.

| Stage         | Story views | Evidence                                                                                              |
| ------------- | ----------: | ----------------------------------------------------------------------------------------------------- |
| Overview      |           1 | Visitor-controlled prototype video; role and central design question                                  |
| Structure     |           1 | User-flow diagram (user-flow-wide.png), with full-size link                                           |
| Wireframes    |           3 | Original five-screen board, original setup detail, separate retrospective reconstruction reference    |
| Detection     |           3 | Distance versus numeric risk comparison, spatial concept, final three-state direction                 |
| System design |           5 | Confirmed palette, Helvetica Neue specimen, original components and icons, proposed spacing guideline |
| Experience    |           3 | Pairing, recordings, and settings                                                                     |
| Delivery      |           1 | Final interface overview, contribution, evidence limits, and next validation priorities               |

Survue uses `storyPlayback: "manual"`. Existing stage IDs (`context`, `structure`, `wireframes`, `detection`, `final`) remain compatible with previous deep links; `delivery` adds the closing evidence summary.

## Original versus reconstructed artifacts

Welcome, Pair, Home, Detection, and Settings are original wireframes. Ready and Gallery are retrospective low-fidelity reconstructions from final screens. They appear in their own explicitly labelled story, never mixed into the original process board. No new artifacts or research are fabricated.

## Evidence boundaries

The existing record states founding product design and C# implementation, with Figma, C#, and .NET. It does not document team composition, exact implementation ownership, a production release, road testing, detection thresholds or accuracy, or measured safety outcomes. The copy preserves the established contribution and explicitly separates interface evidence from these unverified claims.

The hi-fi screens in the case study (pairing, the three ride states, Gallery, Settings) are the 2026 v4 redesign exported at 2x from the Survue Figma file, page “Redesign 2026”, section “Final version”. The red state now reads “High risk”, so the earlier “Level Risk 1” mismatch no longer appears. Six of them carry their Figma motion as muted MP4 loops in `public/media/projects/survue/` (ride-green, ride-yellow, ride-red, pair-nearby, finish-setup, gallery), exported at 2x/60 fps with Figma's video export. Settings has no timeline and stays a still. The ride timelines run about 32 s but all their motion is in the first 2.6 s, so the ride loops are cut to the first 4 s. The PNGs stay as posters, the reduced-motion frame and the explorer fallback. The Overview demo (`survue-demo.mp4`, 42 s, 784x1616, an iPhone shell from the Forma studio with a Dynamic Island, on the case-study plate colour) is cut from the same Figma exports along the file’s two prototype flows, using their transitions: slide-in (0.4 s spring) for Get started, opening a clip and Alert style, a 0.25 s dissolve elsewhere, and hard cuts with the prototype timeouts in the ride loop (1.5, 1.8, 2.6, 4.1 s). Welcome, Home, Ride saved, Clip and Alert style use stills, because their Figma timelines are 600 s and Figma only exports up to 5 minutes. A soft touch mark shows each tap. It ends by tapping the sun in Settings › Appearance: light mode spreads out from that button, then a light Green and Yellow ride state show that the whole app follows the theme. Warning comprehension, non-color cues, and connection-loss behavior are presented as future validation priorities, not completed work.

Individual Searching, Connecting, My Recordings detail, expanded Sound, and expanded User Warnings screens are not available. Their absence is documented here rather than narrated as asset-production notes in the portfolio. The project remains a draft.

## Confirmed visual foundations

The user confirmed the founder defined the palette and Helvetica Neue. Palette: dark background #000000; dark options card #212020; light background #F2F2F2; light card #FFFFFF; safe passage #0FA958; level-one risk #EAC234; red road/vehicle warning and founder-directed onboarding action #E4002B. The designer selected icons through Iconify's Figma plugin. Original PNG exports are preserved under `public/images/projects/survue/foundations/`.

The components show only exported states: filled primary action, outlined device alternative, collapsed/expanded Theme settings row, and one toggle state. No disabled, pressed, or loading variants are fabricated. Helvetica Neue examples demonstrate the confirmed family, not original type sizes or weights. The user requested a standard mobile spacing hierarchy: 4, 8, 12, 16, 24, 32 px. It is clearly labelled a proposed guideline rather than original Figma measurements.

## Presentation references

The October refinement groups theme surfaces separately from semantic colors, composes related component states together, introduces a larger typography specimen, and moves navigation away from the artifacts. Reference studies: Hannah Hill's FieldAgent (`https://hannahhill.design/caseStudyDesignSystem.html`) for library relationships, and Eva Yu's Business of Home (`https://www.evayudesign.com/case-study-business-of-home`) for grouped component boards. Survue uses its own assets and visual language; no source imagery is copied.
