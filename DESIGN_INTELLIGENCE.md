# Case-study presentation — 2026-11-22

Scope: advice and a proposed direction, not authorization to change the site. Reviewed the local reference video's visuals and captions and the main-branch project records and reel adapter. No browser critique or implementation has been performed for this proposal.

## Evidence

- User-provided glean_ux video, `DfpHSMnOizK`: show selected screens with context, explain decisions through annotations and bullets, and use before/after comparisons. Local reference; publication date not independently verified.
- [Work & Co](https://work.co/work/), observed 2026-11-22: current index introduces Canada Goose, Pfizer and JW Anderson with short statements and links to further detail. Publication/launch dates unknown. Confidence: high for text hierarchy; visual and motion behavior unverified.
- [Clay](https://clay.global/work), observed 2026-11-22: Slack is explicitly described as an interactive demo experience; Discover as mobile app innovation. Confidence: high for project descriptions; demos not tested. Dates unknown.
- [Metalab](https://www.metalab.com/work), observed 2026-11-22: Midjourney and Suno entries combine short product descriptions, service labels and product imagery. Confidence: high for indexed content; live interactions unverified. Dates unknown.

These index observations support concise introductions and access to deeper detail. They are not evidence of usability improvements or verified interaction patterns. The user's video and existing project evidence are the primary basis for the proposal.

## Five weaknesses and proposed fixes: case-study reel

1. The adapter represents explanation cards and screenshot frames separately. Pair a decision and its relevant screen in the same view.
2. Several stories contain multiple paragraphs before their evidence. Show one finding and up to three short callouts; retain research and nuance in expandable detail.
3. Quill's focus rectangles do not carry explanatory labels into the reel frame model. Add named, positioned annotations with equivalent visible text on small screens.
4. Existing comparisons become rows of images. Add a labeled Before/After control while preserving a side-by-side option where space permits.
5. Video and screenshot sequences demonstrate flows but offer limited exploration of individual decisions. Add one bounded, explicitly labeled simulation per project where useful; retain static screenshots and controls.

## Directions considered

1. Annotated editorial: selected large screens, visible short callouts, optional detail. Clearest default.
2. Guided demonstration: short visitor-controlled sequences illustrating a task. Useful for one decision per project.
3. Fully embedded prototype: exploratory but requires more time and context. Keep as an optional external destination.

Recommendation: annotated editorial with one guided demonstration per study. Preserve current identity, media, research evidence, role, dates, outcomes and navigation.

## Proposed project treatments

- Quill & Pigeon: annotate the alert summary, field-level guidance and import action. Optional sample-data interaction lets a visitor correct one invalid date and see validation clear. Mark as a demonstration rather than the production app.
- Survue: visitor-controlled Clear/Caution/Danger states using existing approved screens. Explain what changes and what stays consistent. Do not imply measured safety or testing results.
- Forma: before/after booking and cancellation comparisons. Put the 200 − 40 = 160 credit calculation beside its screen. Retain that revised designs have not yet been retested.

## Implementation outline, if requested

Extend the project story types and reel frame adapter to carry annotations and comparisons. Add reusable presentation components and populate Quill first. Likely files: `src/content/projects/project.types.ts`, project records, `src/components/work/reel/reelItems.ts`, `CaseStudyReel.tsx` and its CSS module. Do not replace original source prose until edited copy has been reviewed.

Rules: existing project colors and typography; one primary visual per decision; up to three callouts as a starting editorial limit; no essential explanation hidden behind hover. Keyboard and touch controls; captions below images on phones; stable layout; reduced-motion support. Keep role, problem and outcome available without interaction.

Acceptance: each selected screen explains a concrete decision; source claims remain accurate; callouts align at desktop and phone widths; meaningful controls work with keyboard and touch; source research remains accessible. Run relevant lint/type/build checks and repeated browser critique after implementation. Current limitation: this is a source review and proposal, not a visual audit of the running pages.

## Implemented revision — 2026-11-22

The user authorized implementation while explicitly retaining the template. Delivered concise summaries and bullets for all 30 stories across the four substantive studies: Kairo, Quill & Pigeon, Survue and Forma. Preserved full descriptions and notes in Read more. Added an evidence explorer to the existing frame controls, with screenshot selection, Before/After switching, authored numbered pointers and linked explanations, Enlarge/Fit controls, and native video playback. Placeholder content remains intact.

The five weaknesses above are addressed without replacing the template: context is available inside the selected evidence view; concise copy replaces paragraph-heavy visible panels; authored annotations now reach the viewer; comparisons can be switched; and visitors control screen states and media playback. The guided sample-data editing idea was not implemented: the shipped interaction explores existing evidence and never pretends to be the original product.

### Browser critique and corrections

- Desktop Quill review: verified the original reel composition, summary/bullets, full-prose disclosure, pointer selection, Escape dismissal and focus restoration. Found a development Strict Mode lifecycle issue that immediately dismissed the new dialog; removed the unnecessary close-on-cleanup behavior and reverified.
- Forma comparison: verified Before/After replaces the selected screenshot and shows the corresponding annotations. Default annotated comparisons to the annotated revision. At 390px, the three pointers crowded one another; moved their anchors apart. Added Enlarge/Fit to balance initial composition with close inspection.
- Phone review at 390 × 844: confirmed the dialog fits horizontally and scrolls internally to all explanations; moved the header to a sticky position so closing remains available. Survue's Green/Yellow/Red selector loaded the correct original screen; the red state was observed directly. Native Quill video exposed controls and loaded all metadata (32.75 seconds).
- New behavior is controlled by buttons and native dialog/video controls; no hover-only explanation or new animation. Reduced-motion behavior in the existing reel is preserved. Real touch hardware and screen-reader speech were not tested.

### Validation

Changed-file ESLint, TypeScript, content validation and the production build pass. The production build initially failed because the sandbox could not fetch the existing Google Font; rerunning with network access passed. Whole-repository ESLint finds 81 errors and 8 warnings in existing prototype/harness scripts outside this change.

Adapter assertions confirmed that all four studies retain their full original prose, notes and annotations. Visible story copy (summaries plus bullets; excluding headings, intro facts and controls) changed from 312 to 160 words for Kairo, 738 to 279 for Forma, 576 to 192 for Quill, and 477 to 167 for Survue. These are editorial reductions, not measured usability improvements.

## Usability refinement — 2026-11-22

User request: improve friendliness from a professional designer's perspective while retaining the case-study template. Reused the same-day agency research above; the following changes are an original usability synthesis, not agency patterns claimed as tested outcomes. Consulted the [W3C modal dialog pattern](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/) on 2026-11-22 for keyboard containment, Escape, visible dismissal and returning focus. Source confidence: high; assistive-technology speech remains untested.

### Five principal weaknesses and fixes: reading reel

1. Evidence required scrolling away from its explanation. Added a primary screen action directly to every story with evidence, opening its corresponding screenshot, comparison or demo.
2. Generic Explore/Read more labels obscured the destination. Changed actions to View annotated screen, Compare designs, Watch demo, View full screen and Design details.
3. Readers had to traverse the reel to reach a specific topic. Added a compact Jump to section control; it updates the deep link and focuses the destination heading.
4. The 13px reading copy made scanning harder. Raised summaries and bullets to 16px, widened desktop cards modestly and tightened titles on short screens to preserve the frame.
5. Crossing the horizontal/vertical breakpoint lost context and could apply the next study's color. Preserve the nearest reading anchor during the layout change, initialize both root and page colors when the engine mounts, and give detail views their own project colors.

### Five principal weaknesses and fixes: evidence/detail viewer

1. Large numbered disks obscured UI details. Reduced the visible marker to 28px while retaining its 44px interactive target; added Show/Hide pointers.
2. All annotations competed for attention. Show the selected explanation with the other decision titles available; provide Previous/Next and a current-position indicator with a spoken description.
3. Separate control rows consumed phone space. Grouped Zoom and pointer visibility together below the screenshot and reduced phone chrome and initial portrait size.
4. Before/After changed the whole layout when only one state had annotations. Preserve the evidence-column layout and give the original state a direct View changes action.
5. Text-only explanations occupied an oversized image-style dialog. Constrain Design details to a comfortable reading width, with existing prose retained.

### Verification and critique

Observed Quill at 1280 × 720 and 390 × 844. Verified section jump, heading focus, direct story-to-evidence access, Previous/Next decisions, pointer visibility, Zoom/Fit, Escape and restored trigger focus. Phone critique confirmed the complete Quill inspector fits in the tested tall phone viewport; shorter windows retain internal scrolling and a sticky close control. Repeated breakpoint check preserved the Errors chapter near y=120 and its original #d4d8b4 background after the fixes. Keyboard and touch-sized controls are implemented; real touch devices and screen-reader speech are not verified. Comparison and final check results are recorded in the verification folder.
