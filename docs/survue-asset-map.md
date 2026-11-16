# Survue case-study asset map

The case study is authored in `src/content/projects/records/survue.project.ts`. Original images live under `public/images/projects/survue/story/`; the interaction prototype is under `public/media/projects/survue/`.

| Stage         | Story views | Evidence                                                                                              |
| ------------- | ----------: | ----------------------------------------------------------------------------------------------------- |
| Overview      |           1 | Visitor-controlled prototype video; role and central design question                                  |
| Structure     |           1 | User-flow diagram (user-flow-wide.png), with full-size link                                                 |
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

The red detection screen reads “Level Risk 1” despite its red warning treatment. The case study labels the visuals by color and discloses that severity naming requires correction before release. Source screenshots are not altered. Warning comprehension, non-color cues, and connection-loss behavior are presented as future validation priorities, not completed work.

Individual Searching, Connecting, My Recordings detail, expanded Sound, and expanded User Warnings screens are not available. Their absence is documented here rather than narrated as asset-production notes in the portfolio. The project remains a draft.

## Confirmed visual foundations

The user confirmed the founder defined the palette and Helvetica Neue. Palette: dark background #000000; dark options card #212020; light background #F2F2F2; light card #FFFFFF; safe passage #0FA958; level-one risk #EAC234; red road/vehicle warning and founder-directed onboarding action #E4002B. The designer selected icons through Iconify's Figma plugin. Original PNG exports are preserved under `public/images/projects/survue/foundations/`.

The components show only exported states: filled primary action, outlined device alternative, collapsed/expanded Theme settings row, and one toggle state. No disabled, pressed, or loading variants are fabricated. Helvetica Neue examples demonstrate the confirmed family, not original type sizes or weights. The user requested a standard mobile spacing hierarchy: 4, 8, 12, 16, 24, 32 px. It is clearly labelled a proposed guideline rather than original Figma measurements.

## Presentation references

The October refinement groups theme surfaces separately from semantic colors, composes related component states together, introduces a larger typography specimen, and moves navigation away from the artifacts. Reference studies: Hannah Hill's FieldAgent (`https://hannahhill.design/caseStudyDesignSystem.html`) for library relationships, and Eva Yu's Business of Home (`https://www.evayudesign.com/case-study-business-of-home`) for grouped component boards. Survue uses its own assets and visual language; no source imagery is copied.
