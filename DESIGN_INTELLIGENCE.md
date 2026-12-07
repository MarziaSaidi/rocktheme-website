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

## AI-app selector research and navigation-only redesign — 2026-11-23

User asked to research modern dropdowns in leading AI apps after identifying the native Jump to / Choose a section control as visually poor. Scope: replace that navigation control only; preserve the details presentation, story actions, viewer buttons, project content and assets.

### Verified references

| Reference                                                                                                                                                                                                                                           | Date and evidence                                                                           | Observation and application                                                                                                                                                                       | Confidence                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| [Perplexity effort control](https://www.perplexity.ai/changelog/effort-mode-gpt-6-astra-and-skills-marketplace)                                                                                                                                     | Published 2026-09-21; reviewed 2026-11-23. Expanded the official screenshot in the browser. | A small current-value trigger opens a nearby rounded panel, with secondary Custom controls inside it. Adopt the current-value/anchored-panel hierarchy, not its slider or model-specific content. | High for the published screenshot; not a live account interaction.                                                           |
| [Claude model menu](https://support.claude.com/en/articles/8664678-change-the-model-effort-and-thinking-settings)                                                                                                                                   | Reviewed 2026-11-23; the help page reports an update over two weeks ago.                    | The selected model and effort appear at the trigger; More models holds additional choices. Keep the current section visible and the contents list compact.                                        | High for documented behavior; the direct image asset was blocked by browser safety, so its visual styling was not inspected. |
| [ChatGPT model-picker simplification](https://help.openai.com/en/articles/10128477-chatgpt-enterprise-and-edu-release-notes) and [current model-menu documentation](https://help.openai.com/en/articles/20001354-gpt-6-and-other-models-in-chatgpt) | Release-note example 2026-03-17; current docs reviewed 2026-11-23.                          | The documented picker uses a small set of primary choices with advanced configuration separated. For seven sections, use a direct list rather than a search field or nested hierarchy.            | High for documentation; exact current visual layout and account-specific rollout were not inspected.                         |

These are product references rather than new agency research. They informed the interaction hierarchy; palette, typography and content remain the portfolio's own. No claim of measured usability improvement.

### Five weaknesses and fixes: section navigation

1. A blank Choose a section placeholder gave no reading context. The trigger now displays the actual section and its position.
2. The large compound pill looked like a form field. Use a smaller current-value trigger with a list icon and a chevron.
3. Browser-native options were visually inconsistent with the product. Use a custom styled native popover with real fragment links, matched to each study's colors.
4. The active option had no persistent, designed treatment. Use a subtle selected row, numbered structure and a checkmark; keep secondary text quiet.
5. Navigation needed clear keyboard and dismissal behavior. Opening focuses the current link; arrows and Home/End move through choices, Enter navigates and focuses the heading, and Escape/outside interaction closes the popover.

Considered a styled select, a full persistent chapter rail, and a compact current-value popover. Selected the popover to preserve the case-study template while borrowing the useful AI-app interaction pattern. Added CaseStudyContents.tsx and its isolated stylesheet; replaced only the select markup, added a stage-reporting callback to the engine, removed obsolete select CSS and centered the existing scroll hint to keep the footer clear.

### Final verification

Verified the picker on Quill's light palette and Survue's dark palette, at a short 433 × 573 window, desktop 1280 × 720 and phone 390 × 844. Checked selected-row styling, current-section updates during navigation, ArrowDown then Enter selecting a new section, heading focus, Escape returning focus to the trigger, and outside-click dismissal. Increased icon/check and focus-outline contrast during the dark-theme critique. The default select and its placeholder are gone. The details renderer, existing action buttons and project records have no diff from the committed version. Changed-file ESLint, TypeScript, content validation and production build pass; assistive-technology speech and real touch hardware remain untested.

## Cross-case-study consistency audit — 2026-11-23

Scope: audit only; no UI changes. Compared Quill & Pigeon, Survue, Forma and Kairo in the browser at 1280 × 720; checked Survue's evidence dialog at 390 × 844. Findings below are observations and design judgments, not measured user-test results.

### Five principal weaknesses and proposed fixes

1. **High — Mobile evidence changes format when opened.** Survue's flow has a portrait mobile asset in the reel, but StudyExplorer always uses frame.spec. On the tested phone its detail view displayed user-flow-wide.png at 316 × 158, making the flow difficult to read. Use the appropriate mobile evidence in the viewer or offer a readable, visitor-controlled pan/zoom view. Preserve original evidence and pointer coordinates when choosing variants.
2. **Medium — Intro alignment depends on metadata density.** Quill's longer My work/Facts stack and Forma's two-line Facts block produce visibly different vertical title positions because the entire intro grid is centered. Establish a shared opening alignment and consistent core fields: role, time, project context and status, using only known information. Keep project-specific extras optional. The current adapter omits authored roleNote and platform fields.
3. **Medium — Decision annotations are uneven.** Kairo has no authored annotations; Quill has them on Errors, Survue on the final warning states, and Forma on booking confirmation. Give each study a comparable key decision to explore, with a few precise pointers where supported by real evidence. Do not add interactions merely to equalize counts.
4. **Medium — Forma's pacing becomes text-heavy.** Questions, Choosing and Tasks are three successive text-only cards before the next screenshot. Other studies interleave evidence more frequently. Consolidate the visible research summary and associate the task findings with their existing screens; retain complete prose in Design details.
5. **Medium — Important intro information is visually secondary.** Responsibilities and facts render at 12px while summary and card body copy render at 16px. This is a shared hierarchy weakness rather than a per-project CSS difference, and the denser Quill/Survue lists accentuate it. Use a readable, shared metadata scale and shorten the initial responsibility list without discarding detail.

### Reference refresh and application

Rechecked official [Work & Co work index](https://work.co/work/), [Clay work index](https://clay.global/work), and [Metalab work index](https://www.metalab.com/work) on 2026-11-23. Reviewed published descriptions for Canada Goose, Pfizer, JW Anderson, Slack, Discover, Midjourney and Suno. Publication and launch dates are not established by these index observations; no recency or live motion claims are made. Confidence is high for the published project descriptions, limited for visual/interaction comparisons because this refresh used page text.

Reference matrix: Work & Co's succinct project framing informs the proposed consistent intro fields; Clay's separation of product purpose and disciplines informs a clearer metadata hierarchy; Metalab's concise purpose and service summaries inform evidence-led pacing. These are editorial adaptations, not copied layouts. The site's own browser observations above are the primary audit evidence. Preserve the approved template, palettes, contents picker and existing action styles. Fixing readability and presentation consistency is the recommended direction; implementation requires a subsequent change request.

## Bidirectional case-study navigation — 2026-11-23

Functional motion repair requested after the user found that scrolling advanced to the next study but could not return to the previous one. Source evidence: the route supplied only `next`, the scroll engine clamped positions at zero, and carry/color transitions existed only at the forward edge. This pass preserves the current design and repairs the missing reverse behavior; it does not introduce new visual direction or new agency claims.

Five weaknesses and fixes for the case-study journey:

1. No previous destination was supplied: derive predecessors from authored links, favoring the featured sequence, and remember the actual source of forward client-side visits.
2. Backward input stopped at zero: allow a negative viewport containing the matching Previous case study panel without shifting existing content.
3. Only the forward edge had transition feedback: share direction-aware carry progress, reverse the previous progress bar and carry the adjacent study's colors through navigation.
4. Reopening the previous introduction would break backward reading: resolve #reel-end to that study's final content item, before its Next panel.
5. Edge state could carry between gestures or directions: cancel when moving away, decay an isolated pulse and require continued input once the boundary panel is substantially in view. Keep Home at the current introduction and let touch drags reach either boundary link.

Verification: browser-tested Survue → Quill & Pigeon via reverse wheel input, confirmed the Quill outcome in view with #reel-end and its original color, then verified forward scrolling returned to Survue. Repeated reverse navigation in the 390 × 844 vertical layout. Six new regression tests plus ten existing scroll tests pass, as do TypeScript, content validation, changed-file ESLint and the production build. Real touch hardware and screen-reader speech were not tested. No details, project content, dropdown design or existing button styles changed.

## Consistency fixes implemented — 2026-11-23

Applied the approved audit direction using the reference refresh above. Preserved the existing reel template, palettes, contents picker and action styles.

- Intro grids now share a starting baseline rather than centering according to content height. Facts consistently show role, time, status where known, and platform. Metadata increased from 12px to 14px. Show three core responsibilities initially; preserve complete contributions, tools and project context in the opening Design details.
- Survue's unannotated responsive evidence uses its mobile asset below 1000px in the inspector, at full available width with internal scrolling and a sticky close control. Annotated images retain their original coordinate system. Removed a redundant zoom control for the full-width responsive asset.
- Added three pointers to Kairo's existing context-to-demo screen, explaining the visitor input, Evolve action and generated workflow. Retained the self-testing limitation.
- Consolidated Forma's two research cards and combined testing tasks with the existing schedule evidence. Preserved every original description paragraph. Existing #choosing and #tasks links resolve to the consolidated cards through anchor aliases.
- Removed Quill's one-off fullStory setting for inline-errors: its sage plate now uses the same 70.9vh media height and rounded treatment as the surrounding frames.

Verification: TypeScript, authored-content validation, changed-file ESLint, all 16 scroll tests and production build pass. Browser comparison at 1280 × 720 measured all four intro titles at y=159.59px and metadata at 14px. All six Quill media frames measured 510.48px high, including Errors. Checked Kairo pointer placement and decision switching. Survue mobile inspector uses app-flow-mobile.png at 316px wide in a 390 × 844 viewport, replacing the previous 316 × 158 desktop overview. Browser critique confirmed the mobile flow is readable by scrolling and the sticky close control stays available. Physical touch hardware and screen-reader speech were not tested. Screenshot proof: verification/case-study-consistency/.

## Scroll-responsive text motion — 2026-11-23

User supplied a 22.51-second, 60fps screen recording of Lusion's Choo Choo World case study: /Users/marziasaidi/Desktop/Screen Recording 2026-11-23 at 1.45.31 PM.mov (filename includes a narrow space before PM). Inspected the full clip through one-second samples and the initial scroll at six samples per second. Direct recording evidence, high confidence: text becomes lighter during movement, restores as scrolling settles and responds when direction reverses; media has its own momentum/distortion. Exact source implementation and timing are not established. This continues the existing research direction rather than proposing a new layout.

Five motion weaknesses addressed: (1) intro fading depended only on distance, so add a speed-responsive factor; (2) previously revealed cards stayed equally strong throughout movement, so share the scroll-speed opacity; (3) text and media felt disconnected, so use the engine's existing smoothed velocity; (4) fading small phone text as strongly would harm reading, so cap mobile dimming at 30% compared with 72% on desktop; (5) focused content and reduced-motion users need stable text, so keep keyboard-focused cards/intro opaque and bypass speed fading under reduced motion. The same response works forward and backward, with no new timers, libraries or changes to layout, colors or controls. Inspector dialogs and navigation remain outside this text effect.

Browser verification: at 1280 × 720, forward and reverse wheel gestures produced text opacity samples 0.722, 0.280, 0.280 and 0.429. Rechecked at rest and in the phone layout. TypeScript, changed-file lint and all 16 scroll tests pass. Reduced-motion bypass is verified in source; OS preference switching and physical touch were not tested.

## Case-study text arrival — 2026-11-23

Later user correction: restored Quill's `fullStory: "inline-errors"` setting, reverting only the sage plate size normalization. The Errors evidence returns to its original full-height presentation. All other consistency and text-motion changes remain.

Follow-up to the same user-supplied motion reference: opening text had no entrance when moving to a new study. Added a shared 24px upward settle and opacity transition, staggered at 0/80/160/240ms across category, title, summary and facts. Client-side arrivals start after an 80ms preparation frame. Hard-load entrances begin 400ms into the existing loading-cover wipe, so the animation is visible rather than running behind it. Story-card entrances use the same readiness gate, including arrival through an end-of-study deep link. Existing scroll-responsive fading remains independent. Keyboard focus reveals intro text immediately; reduced motion shows text without translation or transition. Cleanup removes arrival flags so fresh mounts replay correctly.

Browser critique: Quill → Survue and Survue → Forma through real Next case study links showed title opacity near zero and translateY near 24px on entry, then all four opening groups at opacity 1 with no transform at rest. Repeated on the phone layout for Forma → Kairo. No layout dimensions or content changed. Existing 16 scroll tests, TypeScript and changed-file ESLint pass. Reduced-motion behavior is checked in source, not by switching OS preferences. This implementation continues the sourced motion direction above.

## Cursor visibility and background behavior — 2026-11-23

User reported an invisible pointer in case studies, then requested research into contemporary cursor styles and their behavior across background colors. This is a focused usability repair within the existing gold ring design.

Research ledger (reviewed 2026-11-23):
- [MDN mix-blend-mode](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/mix-blend-mode): blending operates against the backdrop in the relevant stacking context. High confidence for documented behavior. Difference inversion was considered; a white difference cursor inverts the backdrop, so middle gray remains approximately middle gray (mathematical inference), and the cursor would lose its gold identity.
- [MDN top layer](https://developer.mozilla.org/en-US/docs/Glossary/Top_layer): modal dialogs and shown popovers use the browser's top layer. High confidence for documented layering behavior; reproduced the actual bug locally: custom cursor overlay at z-index 60, native cursor none on both popover and links. Raising z-index cannot put that body overlay above the top layer.
- [Codrops custom-cursor demos](https://tympanus.net/Tutorials/CustomCursors/) and [authored effect article](https://tympanus.net/codrops/2019/01/31/custom-cursor-effects/): source material for expressive cursor states, not a claim that these examples launched recently. Current indexed listings also surfaced 2026 Noho and bleibtgleich write-ups, but article fetches returned 403; their full visual behavior was not verified and is not used as implementation evidence.

Considered background inversion, explicit light/dark per-surface themes, and a two-tone gold cursor. Selected two-tone edges: preserve brand, shape and existing hover/press motion while avoiding pixel sampling or blend-mode dependence over WebGL images/video. This is our design judgment, not a measured usability result.

Five weaknesses/fixes:
1. Gold alone has only 1.26:1 contrast against Quill's sage background. Add a contrasting dark outer edge to the existing ring.
2. The normal ring used 60%-transparent gold, further weakening it on pale screens. Use opaque gold within case studies.
3. The 4px gold dot was hard to locate over white screenshot content. Give it a 1.5px dark outline without adding positional lag.
4. Menus and detail dialogs hid the native cursor while the custom overlay rendered underneath. Restore native auto/pointer behavior whenever a top-layer menu or modal is open, including its backdrop.
5. A native fallback plus the custom cursor would create duplicate feedback. Hide the custom overlay during that state; restore it automatically when the top layer closes.

Implementation: src/motion/cursor.css only. Existing custom cursor is unchanged outside case-study pages except for the top-layer fallback, which fixes the same browser-layer problem wherever it occurs. No pointer tracking code, dependencies, page layouts, project palettes, or controls changed.

Verification: reproduced native none before the fix. Afterward, Quill and Survue popover links resolve to pointer, open dialog/background to auto, and custom overlay to hidden. Closing the layer restores custom overlay visibility and native none. Visually checked the gold/dark outline over Quill's white evidence and Survue's dark background. CSS formatting, production build (including TypeScript) and git diff whitespace checks pass. Native OS cursor glyphs are not captured by page screenshots; native fallback verification uses computed cursor styles. Touch hardware and other browser engines were not tested. Proof screenshots: verification/case-study-cursor/.

## Background-adaptive cursor — 2026-11-23

User selected a cursor that actively changes color with the content below it, replacing the earlier fixed-gold contrast direction for case studies. Uses the previously verified MDN blend-mode reference: white with difference blending inverts the actual composited backdrop. This reacts to light and dark page fields, screenshot pixels and video without JS pixel sampling or per-section color guesses. The home-page gold cursor remains intact.

Implementation: the existing body-level cursor overlay uses difference blending on case-study pages; its ring is 1.5px white and center is 7px white before compositing. Hover retains the existing contraction and adds a subtle inverted fill. A separately composited, non-blended 1px black / 0.5px white outline follows the center with the same immediate position, keeping a visible edge when an inverted middle-gray center would match its backdrop. The extra marker is decorative and pointer-transparent, hidden outside case studies, on coarse pointers, outside the document and during native top-layer fallback. Its node and position updates share the existing lifecycle and requestAnimationFrame loop.

Five refinements: replace fixed gold on pale surfaces with actual backdrop inversion; increase the center from 4px to 7px; retain a two-tone center edge on gray; give actionable hover a restrained fill; preserve native cursors in modal/popover top layers so the adaptive overlay cannot disappear behind them.

Updated the interactive cursor preview with the same color-adaptive behavior across sage, dark and real screenshot surfaces. Verified live site inversion on Survue and Quill, including white screenshot content, plus native menu pointer and hidden auxiliary outline during a popover. TypeScript, changed-file lint and production build pass. Cross-browser compositing, physical touch and screen-reader speech remain untested.

## Live agency cursor comparison — 2026-11-23

User requested direct research into leading contemporary design websites after the adaptive preview. Research only: no additional UI changes in this pass. Studied current live pages in the desktop browser at 1280 × 720, using screenshots, native input and read-only computed DOM styles. These are established reference studios, not an objective ranking. Observed date is 2026-11-23; launch dates below are unknown unless explicitly noted. A copyright year is not evidence of launch date.

### Primary evidence ledger

| Studio / experience | Live source | Observed behavior | Confidence / limits |
| --- | --- | --- | --- |
| Cuberto home and Zelt case study | https://cuberto.com/ ; https://cuberto.com/projects/zelt/ | Cursor element uses exclusion blending. Its white pseudo-element is 80px scaled to 0.1 in the resting state: approximately an 8px adaptive dot. The Zelt page retains the exclusion cursor component. | High for computed appearance and rest state. Native input tested a blank area and Services control; no enlarged hover state was established in that check. Do not claim every documented library mode appears on the current site. |
| Lusion / Choo Choo World | https://lusion.co/projects/choo_choo_world/ | Tested case-study body uses native auto cursor behavior. The only cursor-named DOM element found belongs to a video-overlay control; it uses normal blending. No general DOM follower was found in this page. | High for the tested DOM styles and screenshot. Canvas internals and every possible media interaction were not inspected. |
| Locomotive home and Lightship case study | https://locomotive.ca/en ; https://locomotive.ca/en/work/lightship-1 | Native auto in the body and pointer on navigation links; no cursor-named follower element found. Home has changing dark imagery, and Lightship opens on white, while preserving native pointer behavior. | High for observed areas. Cookie notice remained open; unrelated overlays and full project scrolling were not exhaustively tested. The case-study screen displays 2025 as a project year, not a verified launch date. |
| Studio Freight home, Perplexity Comet and Brex | https://studiofreight.com/ ; https://studiofreight.com/work/perplexity-comet ; https://studiofreight.com/work/brex | Native auto body and pointer links. Home is light; Brex body is black. No general cursor-named DOM follower was found in tested pages. | High for tested DOM states and homepage screenshot; no claim about every hidden interaction. |
| Active Theory home | https://activetheory.net/ | Inspected the live dark WebGL scene. Body and canvas use auto; no cursor-named DOM follower found. | Medium: scene interaction is mostly canvas-driven, so DOM inspection cannot establish all cursor graphics or hover behavior. |

Five named project pages inspected: Choo Choo World, Zelt, Lightship, Perplexity Comet and Brex, spanning four studios. Current site observations support the comparison; launch recency is not inferred. Search also surfaced authored 2026 portfolio write-ups on Codrops, but these did not replace live agency verification.

### Official implementation reference

[Cuberto Mouse Follower](https://github.com/Cuberto/mouse-follower) documents inverse states, pointer/text/icon/image/video states, show/hide behavior, sticky targeting, and configurable easing/skew. High confidence for supported library capabilities. This is a primary authored reference, not proof all features are enabled on Cuberto's current homepage. The inspected live homepage uses exclusion blending; our current case-study prototype uses difference. With an opaque white source, both invert the backdrop; their other compositing behavior differs.

### Reference matrix and revised recommendation

Cuberto contributes a small adaptive resting mark and intentional action-specific states. Lusion and Locomotive show that immersive art direction can retain ordinary pointer behavior. Studio Freight demonstrates the same native interaction vocabulary over light and black project pages. Active Theory reinforces that visible scene interaction and cursor replacement are separate design decisions, although its full shader behavior was not audited.

Considered native-only, a small adaptive dot with contextual expansion, and a persistent large adaptive ring. For this portfolio, recommend the small adaptive dot with restrained contextual expansion. It fits the user's requested behavior and keeps screenshots readable. The current implementation remains unchanged pending that refinement.

Five opportunities / proposed fixes for case-study cursor design:
1. Persistent 48px ring competes with evidence: use an approximately 8px resting dot, reserving a ring for useful hover feedback.
2. Color adaptation alone communicates contrast, not action: label genuinely interactive media View or Play.
3. Drag feedback can suggest nonexistent behavior: use Drag only on actual drag surfaces.
4. Blended cursors can lose contrast on middle gray: retain the existing small two-tone center edge.
5. Top-layer and touch behavior must stay reliable: preserve native pointers in dialogs/popovers and no custom cursor on touch.

No installation, new library, commit, push or UI change resulted from this research pass. OS cursor glyphs are absent from page screenshots, so native cursor classification relies on computed styles. Physical touch, Safari and Firefox were not tested.

## Cuberto cursor: corrected live-state study and final adaptation — 2026-11-23

User clarified that the reference retains a normal pointer, changes to the native hand on clickable content, never repeats button labels, and does not become an oversized bubble. Revisited https://cuberto.com/ and tested settled hover states with native drags ending over controls without activating them. This distinguishes steady hover from the earlier transient hidden/entry measurements.

Verified states on the live homepage:
- Plain background: native auto; Cursor has no modifier; 80px pseudo-element × 0.1 = approximately 8px; empty cursor text.
- Heading text: native auto; Cursor with approximately 8px mark; empty text.
- Services button: native pointer; Cursor -pointer; pseudo-element scale approximately 0.25 = 20px; empty text.
- Contacts button: native pointer; same approximately 20px follower; no action label. The button itself also changes its visual treatment.
- Linked hero media: hit element is an anchor, native pointer; approximately 20px follower; no label.
- Cursor blend mode: exclusion. The custom mark follows pointer motion and exhibits a small transient deformation; exact timing constants were not reverse engineered.

Correction to earlier interpretations: the current live site does not establish that its generic library's text/media modes are in use. A transient -hidden class was not the settled button-hover behavior. User corrections are incorporated: no View/Watch cursor labels, no permanent 48px ring, no 72px media state, and no replacement of the native arrow/hand on case studies.

Implemented a native arrow/hand plus an adaptive 8px follower, modest 20px filled hover mark, exclusion blending, and the existing small center keyline at rest. The decorative dot follows softly while native targeting remains immediate; reduced motion tracks directly. Modal and popover states retain native cursors and hide the follower, because body overlays cannot draw over the browser top layer. Rechecks target after pointer, DOM and wheel changes to reduce stale state. Home-page cursor direction remains unchanged.

Local browser verification: body/blank hit resolves to auto, media action hit to pointer, resting dot 8px with ring opacity 0, hover scale 0.416666 on a 48px element (approximately 20px), zero cursor-label elements, exclusion blending. Confirmed native pointer on the modal close control and hidden custom overlay. Production build, TypeScript, changed-file ESLint, 16 scroll tests and diff whitespace checks pass. Native OS glyphs are not included in page screenshots; arrow/hand verification uses computed cursor styles.

Updated the in-chat preview at work/cuberto-pointer-preview.html to match these states. The earlier preview retained obsolete ring and hidden-native-pointer styling, which caused a mismatch with the corrected site; the fresh preview removes those behaviors. Preview script syntax and static DOM assumptions checked. No commit or push requested for this pass.

## Apply the approved cursor site-wide — 2026-11-23

User clarified that the approved native pointer plus adaptive follower applies to the entire portfolio. Reused the verified Cuberto reference and measured states documented above; no new art direction or reference claims.

Five scope weaknesses/fixes: (1) case-only CSS limited the approved interaction, so use global cursor selectors from the root-layout component; (2) legacy gold/ring states and hero enlargement conflicted with the approved small dot, so remove those variants; (3) native-cursor hiding outside case studies prevented arrow/hand consistency, so remove hiding entirely and use low-specificity pointer styling on real controls; (4) a blanket cursor reset could erase grab/grabbing on interactive scenes, so retain component-specific native cursor rules; (5) case-only tracking and keyline activation produced route-dependent behavior, so share follower easing and contrast edging on every route.

The follower remains 8px at rest and a maximum 20px on controls, with no labels. Exclusion blending adapts to the actual page pixels. Native targeting remains immediate; reduced motion follows directly; coarse pointers receive no decorative follower. Modal/popover top layers hide both decorative elements and retain native interaction. The entry experience also receives the same cursor.

Verification: browser checked homepage entry controls (native pointer), homepage work view (native auto, 8px follower, exclusion blending, navigation pointer), About (8px/exclusion), and My World (8px/exclusion with native grab preserved on its canvas). Build, TypeScript, changed-file ESLint and whitespace checks pass. Cursor is mounted globally in the shared layout, including routes not individually exercised. Physical touch and OS cursor glyph screenshots are unverified; native cursor assertions use computed styles. Screenshot proof: verification/site-wide-cursor/homepage.jpg.

## Entry → Work continuity study — 2026-11-24

Scope: design advice requested; no implementation authorized or UI code changed. Reviewed current IntroDoorway, SiteEntry, WorkIndex and entryChannel, plus archived stage-131 storyboard. The storyboard is an earlier proposal, not evidence of current behavior. Current code starts a 1600ms gate dissolve at journey 6.3s, unmounts at 1700ms, and keeps its own camera moving until 8.2s. The receiving scene is notified but receives no outgoing camera pose. This supports a continuity concern; it does not establish every device's perceived timing.

### Source ledger

Official pages checked 2026-11-24; publication and launch dates unavailable, so these are established references rather than verified recent launches.

| Studio / project | Source | Evidence and application | Confidence |
| --- | --- | --- | --- |
| 14islands / Axolot | https://www.14islands.com/work/axolot | Studio explicitly describes iconic game objects and 2D glitch blocks used in seamless transitions. Adapt the principle: use the portfolio's own light/water as the transition material. | High for authored description; live motion not tested. |
| 14islands / Blobmixer | https://www.14islands.com/work/blobmixer | Manipulation of shape, material and lighting forms the core experience. Relevant to making one visual object carry the interaction. | High for stated scope; continuity recommendation is inference. |
| 14islands / Pluto | https://www.14islands.com/work/pluto | Brand and experiences adapt between flat screens and spatial devices through progressive enhancement. Keep a simpler mobile/reduced-motion arrival. | High for documented approach; exact transitions unverified. |
| 14islands / Google Interland | https://www.14islands.com/work/interland | A guiding character leads users through a 3D world; studio emphasizes older-phone support. Our moving light can retain that guiding role until work is visible. | High for description; our adaptation is design judgment. |
| Lusion / Choo Choo World | https://lusion.co/projects/choo_choo_world/ | Authored page describes an approachable miniature game with social snapshots. Useful reminder to keep an immersive world understandable and interactive. | High for scope; no claim about its entry animation. |
| Active Theory / studio | https://activetheory.net/ | Official page requires JavaScript; no new transition behavior established by text access. | Insufficient new motion evidence. |
| Resn / studio | https://resn.co.nz/ | Text extraction exposes only an image; no new transition behavior established. | Insufficient new motion evidence. |

### Five weaknesses and proposed fixes: entry / Work arrival

1. The light's journey does not visibly cause the first project to appear. Let its final contact with the lake initiate the existing wordmark rise.
2. Separate cameras share no pose. Match horizon, field of view, framing, water scale and velocity at the handoff, or use one scene/camera.
3. The page can arrive while the path's camera still advances. Settle the camera into the actual Work composition before exposing the interface.
4. Branding, copy, demo and navigation compete with the cinematic ending. Stage attention: wordmark first, summary/demo next, frame/navigation last; keep existing content and actions.
5. A longer intro would increase delay without solving continuity. Replace the final section within the existing time budget. Keep Skip, direct case-study links, reduced motion and return behavior.

### Original directions

A — Light wakes the work (recommended): follow the final light onto the shared lake; its contact creates one restrained ripple; the existing first-project wordmark rises at that location as the camera settles into its final Work view. Reveal summary and demo, then navigation, over a short overlapping sequence. No bright flash or extra title card. The light remains recognizable through the causal moment.

B — Path becomes the viewing platform: camera reaches the final stone and stops; first work is already visible ahead, then readable UI appears. Strong spatial logic, but likely requires reframing the current Work scene to avoid changing its established composition.

C — Deliberate cinematic cut: dim to dark, carry the light/sound through the cut, open on exactly matched light position and horizon. Lower engineering cost, but less continuous than A.

Suggested motion specification (proposal, not measured): reuse existing violet/charcoal, wordmarks, lake and typography. Allocate roughly the final 2–3 seconds of the current journey to arrival, rather than adding a second sequence. Let copy/demo appear 200–350ms after the mark becomes legible and navigation roughly 150ms later; validate against actual reading pace and loading. Reduced motion: stable Work composition and short opacity reveal, no camera flight. Touch: frame for the available vertical space and preserve actionable controls.

Implementation plan if selected: synchronize IntroDoorway.tsx and SiteEntry.tsx with receiving scene state through entryChannel.ts; audit the receiving camera and workLogos timing; gate WorkIndex copy/demo on the same arrival phase; adjust SiteEntry.module.css only after spatial continuity is correct. Prefer existing assets and no new dependencies. Acceptance: no horizon/scale jump, no duplicate wordmark arrival, first case-study action usable promptly, Skip and direct links preserved, desktop/mobile and reduced-motion browser critique. Read relevant installed Next docs before code changes. No before/after implementation verification applies in this research pass.

## Deep game / agency research: entry arrival — 2026-11-24

User requested deeper research and suggestions. Research and art direction only; no UI implementation. Extends the earlier study with five game references and three directly relevant digital studios (14islands, Lusion, Immersive Garden). Additional leads Active Theory, Resn and UNIT9 were checked, but sparse extracted content was not treated as evidence of unseen transitions. Agency project pages and authored explanations are evidence of stated design intent; only the specifically recorded browser states below are direct observations. No games were played and no full talk or trailer was watched in this pass. Recommendations are original design judgments, not measured conversion or usability outcomes.

### Dated primary-source ledger

All sources checked 2026-11-24. Publication dates and launch dates are separate. Unknown dates remain unknown. Older game and motion-design references are deliberately foundational, not described as new releases.

| Reference | Source | Publication / project timing | Verified evidence | Confidence / limits |
| --- | --- | --- | --- | --- |
| Journey / thatgamecompany | https://thatgamecompany.com/journey/ | Game: 2012; page publication unknown | Official description establishes the mountaintop as the goal. | High for description, no fresh gameplay test. |
| Attention, Not Immersion / Richard Lemarchand | https://www.gdcvault.com/play/1015464/Attention-Not-Immersion-Making-Your ; https://media.gdcvault.com/gdc2012/slides/Design%20Track/Lemarchand_Richard_Design_Attention_Not_Immersion.pdf | Talk: 7 March 2012 | Indexed authored slides explicitly analyze Journey's character, nearby hill and distant mountain as staged visual attention. | High for indexed passage; full PDF fetch exceeded tool size limit. |
| Designing Journey / Jenova Chen | https://www.gdcvault.com/play/1018751/Designing | GDC 2013 | Session description explains experimentation and design polish toward an emotional arc. | High for abstract; full talk unviewed. |
| COCOON / Geometric Interactive | https://store.steampowered.com/app/1497440/ ; https://static1.squarespace.com/static/6295c3471d67ad0205500ef1/t/62a6082f17d571139e2c757c/1655048241807/COCOON_Press%2BRelease.pdf | Press release: 13 June 2022; game launch: 29 September 2023 | Worlds are contained inside portable orbs; leaping and recombining them is the core mechanic. | High for publisher/developer description, no frame-by-frame transition measurement. |
| COCOON art direction / Erwin Kho | https://zerbamine.nl/Cocoon-Art-Direction | Publication unknown; production described as 6+ years | Art director documents his environment, worldbuilding, storyboarding and animation role. | High for authorship. |
| God of War in a Single Shot / PlayStation, Dori Arazi | https://www.youtube.com/watch?v=l_RpwPcfhB8 | Official video: 21 March 2018; announced game release: 20 April 2018 | Official description explains uninterrupted camera presentation and no visible load screen. | High for stated intent; video not watched in full. |
| Returnal / Johannes Koski, UI/UX Director | https://blog.playstation.com/2021/05/11/unpacking-returnals-ux-design-gameplay-first-ui-retro-futuristic-tech-and-accessibility/ | Article: 11 May 2021, after game launch | No title screen/main menu; critical information near visual focus, secondary content at periphery; restrained motion derived from fictional technology. | High for first-person account. |
| Outer Wilds / Kelsey Beachum | https://gdcvault.com/play/1027008/Independent-Games-Summit-Sparking-Curiosity ; https://kelseybeachum.com/projects | Talk: GDC 2021; official recording upload: 19 July 2022 | Narrative design explicitly targets curiosity-driven exploration. | High for talk scope; full presentation not watched. |
| 14islands / camera transition for Pluto | https://www.14islands.com/journal/using-the-jaws-effect-to-transition-between-2d-and-3d | Article: 10 November 2022; project launch not established | Coordinates camera distance and FOV to preserve subject size while changing perspective; also adjusts material lighting for flat appearance. | High, detailed authored explanation. |
| 14islands / motion concept process | https://www.14islands.com/journal/the-secret-behind-designing-creative-websites | Article: 2 September 2020 | Water/island concept informed motion; code experiments and design evolved together; effects kept subordinate to content. | High, first-person account. |
| 14islands / games and UX | https://www.14islands.com/journal/why-designers-should-care-more-about-gaming | Article: 3 March 2023 | Distinguishes enjoyable gameplay friction from unwanted menu friction. | High for authored opinion, not empirical proof for this portfolio. |
| 14islands / Axolot | https://www.14islands.com/work/axolot | Publication / launch unknown | Game objects and graphical blocks connect the visual identity to page transitions. | High for documented approach, live transitions untested. |
| 14islands / Cartier 365 | https://www.14islands.com/work/cartier | Project identified as 2024; exact launch / publication unknown | Netflix-inspired narrative navigation organizes 32 articles in three languages. | High for stated structure. |
| Lusion / Of the Oak | https://lusion.co/projects/of_the_oak/ ; https://oftheoak.co.uk/ | Site launch / page publication unknown; associated artwork shown at Kew 3 May–28 September 2025, per https://marshmallowlaserfeast.com/exhibitions/ | Web companion connects an installation with deeper exploration; authored pipeline description says 3.5MB tree/branch/node data using instancing. Browser: homepage tree and content share one composition; Oak Species presents a point-cloud tree beside explanatory text with persistent navigation. | High for tested states and authored claims; 3.5MB is not a measured total site download. |
| Lusion / Synthetic Human | https://lusion.co/projects/synthetic_human/ | Publication / launch unknown | Procedural animation and Houdini-to-real-time asset optimization support a campaign identity. | High for scope, no specific camera motion claimed. |
| Lusion / My Little Storybook | https://lusion.co/projects/my_little_story_book/ | 2022 Webby mentioned; exact launch unknown | Hand-drawn sketches integrated into a WebGL environment. | High for stated method, not live transition verification. |
| Lusion / Atlas Motion | https://lusion.co/projects/atlas_motion/ | Publication / launch unknown | Studio describes precise motion, visual pacing and selective WebGL for a clear manufacturing narrative. | High for stated intent. |
| Lusion / Oryzo AI | https://lusion.co/projects/oryzo_ai/ | Publication / launch unknown | A single cork coaster anchors a deliberately satirical premium product campaign. | High for stated concept; not treated as a tone reference for this portfolio. |
| Immersive Garden / David Whyte | https://immersive-g.com/projects/david-whyte-experience ; https://davidwhyte.com/experience/ | Publication / launch unknown | Authored project combines watercolor, poetry, 3D and bespoke sound. Browser: a watercolor tree shares the screen with poetic text; scrolling retains the painted environment while composition and text change. | High for tested states; full journey and audio not tested. |
| Immersive Garden / Chartogne-Taillet | https://immersive-g.com/projects/chartogne-taillet-1 | Publication / launch unknown | Hand-drawn map aesthetics, watercolor particles and vineyard exploration derive from place and heritage. | High for description, live navigation untested. |
| Immersive Garden / Cartier in Time | https://immersive-g.com/projects/cartier-in-time | Publication / launch unknown | Clock-hand-inspired carousel connects 12 films; studio explicitly describes an ending that zooms out into dark space. | High for authored description, exact easing and durations unmeasured. |

Freshness: searched 2025–2026 work. Of the Oak has independently authored project context in 2025; its website's exact release is not established. Current studio indexes list Atlas Motion, Oryzo and other work but provide no verified launch dates. No arbitrary '2026 trend' claims are made. Foundational 2012–2023 material is retained because it explains the relevant design mechanisms directly.

### Reference matrix: what transfers and what does not

| Principle | Evidence | Adaptation | Boundary |
| --- | --- | --- | --- |
| Destination before arrival | Journey attention analysis | Introduce a faint recognizable project trace while the path remains visible. | Do not copy desert/mountain imagery or require exploratory searching. |
| Transition embodied in an object | COCOON's portable worlds | Let light, water, or an existing lamp be the mechanism by which work is discovered. | Nested worlds or portals would add substantial complexity and are unnecessary here. |
| Spatial continuity | God of War single-shot premise | Preserve horizon, camera momentum and a recognizable anchor through handoff. | Literal single-scene implementation is optional; matched rendering can create continuity. |
| Prioritize the task | Returnal | Let the case-study action become usable promptly; keep peripheral chrome quieter. | A portfolio is not a game: no puzzle, unlock or mandatory second click. |
| Curiosity with an answer | Outer Wilds talk scope | Tease an incomplete mark, then resolve it into real project information. | Mystery must not obscure project names or basic navigation. |
| Stable subject, changing perspective | 14islands Pluto article | Keep the project mark's size and position stable while settling camera depth into the page composition. | Avoid an exaggerated vertigo effect that competes with reading. |
| One material language | 14islands water concept, IG watercolor/maps | Reuse violet light, dark water, stone, reflection; carry one restrained effect into project switching. | Avoid particles on every control or unrelated sci-fi interface styling. |
| Scene and information coexist | Live Of the Oak / David Whyte | Bring copy into the landscape instead of replacing landscape with a UI. | Preserve readable HTML, real links, touch and keyboard behavior. |

### Revised five-point audit: entry → Work

1. Destination is absent until handoff: foreshadow the first project during the final path section.
2. Outgoing and receiving cameras have independent staging: match horizon, FOV, water detail, exposure and motion, with one persistent visual anchor.
3. The guide has no clear final task: light reveals, reaches, or joins the work rather than disappearing before it.
4. Several attention targets arrive together: sequence mark recognition, readable summary/demo, then peripheral navigation; allow overlap rather than serial waiting.
5. Cinematic start and project browsing use insufficiently connected motion: repeat one small trace of the arrival language in existing project changes; retain Skip, direct links, quick returns and reduced-motion alternatives.

### Three original directions

**1. Reflection first — recommended for the current portfolio.** While still moving along the last stones, a faint broken reflection of the first project's actual wordmark appears on the lake. The light skims toward it, briefly making part of it readable. Its last contact sends a restrained ripple across the reflection. The existing wordmark rises into place; camera settles to the exact Work framing and the page's real content becomes readable around it. The final lamp/path can remain at the edge until it naturally leaves frame. No camera dive, full-screen flash or extra title card. Risk: an upside-down reflection may not be recognizable; use a brief stable silhouette or fragment, then show the upright mark promptly. Medium-to-high engineering effort, good reuse of current lake/wordmark assets.

**2. The distant landmark — quietest and clearest.** The first project's mark already exists, dim and small beyond the final lantern. As the camera approaches, light reaches the mark before us and reveals its material. A gentle camera reframe settles into the Work composition; readable copy arrives at rest. This treats the portfolio as the place the path leads to. Less magical transformation, stronger spatial credibility. Risk: long forward travel and giant letters can feel like a game level; keep the destination distance compact and move the camera only enough to orient the viewer. Medium effort; likely easiest to keep robust on phones.

**3. Lantern archive — boldest narrative, largest scope.** The four existing lanterns subtly contain traces of the four real projects. The light wakes them as it already moves down the path; the final camera settles on one chosen/current project while the others remain faint peripheral presences. Existing index navigation continues to select projects; no mandatory selection or new navigation puzzle. Each change briefly carries the same light between work stations. This gives the four lanterns meaning beyond decoration. Risk: too much content revealed during travel, arbitrary one-project-per-lantern symbolism, or pressure to rebuild the working index. High effort and broader art direction; only choose if the user wants the whole Work scene developed further.

Recommendation: prototype Reflection first and the distant landmark at the actual final page framing, then compare them at full speed. Do not stack all three ideas. The earlier 'light wakes work' recommendation is refined: the work should have a visible trace before the causal moment, so the final reveal answers an expectation rather than introducing an unrelated object.

### Proposed motion and visual rules

Keep existing project wordmarks, real content, typography, charcoal/violet palette, water and demos. Keep the existing overall journey budget; replace its ending. Start with a readable anchor and tune timing in motion rather than defining every frame from prose. Proposed final 2–3-second section: foreshadow while the path still exists, resolve the mark as camera decelerates, introduce summary/demo once the mark can be recognized, and let navigation appear quietly without delaying interaction. No additional interaction is required to finish arrival. Sound may carry a gentle lamp tone into water ambience, but the visual sequence must explain itself muted. Desktop uses the existing Work grid; mobile keeps the mark clear above summary/demo and does not make the landscape a required interaction target. Reduced motion goes directly to the stable Work composition with a short opacity reveal.

### Implementation plan if a direction is selected

Read installed Next documentation before code work. Audit current receiving camera and workLogos rise/reflection before changing any assets. Likely touchpoints: IntroDoorway.tsx (final camera/light behavior), entryChannel.ts (shared arrival pose/phase/readiness), SiteEntry.tsx and SiteEntry.module.css (handoff lifetime), workLogos scene module and receiving camera (one wordmark arrival), WorkIndex.tsx / styles (content timing only). Avoid dependence on a single wall-clock timeout when receiving scene assets may load late. Keep input capture from advancing the project under the intro. No new packages expected.

Acceptance: last intro frame and first Work frame agree on horizon, anchor position/scale, exposure and camera velocity; no double-rise or logo swap; current/returned project identity agrees across scenes; no path clipping against copy; Skip, case-study links, project switching, back/return and keyboard focus work; reduced motion and portrait framing preserve a usable project view. Repeated browser critique is required for an implementation; tests alone cannot prove this continuity.

### Verification and limitations

Research browser pass: desktop 1280×720. David Whyte homepage Explore initially led down the ordinary homepage; the actual experiential content was confirmed at /experience/. Observed the tree/poem composition before and after scrolling. Of the Oak: observed homepage and settled /oak-species view after following Discover Oak Species; both retain the tree motif and navigation while presenting distinct information compositions. Cookie banners were dismissed for inspection. No measured transition duration, audio verification, physical touch, mobile viewport, cross-browser or complete-gameplay testing. Other agency descriptions are explicitly authored evidence, not direct animation observations. No UI code changes, build or test runs needed for this research-only update.

## Reflection-first working prototype — 2026-11-24

User authorized a working preview after the game/agency research. Implemented the recommended reflection-first direction locally, reusing the existing doorway, lamps, water, actual project wordmarks and Work page. No publication, commit or push.

Five fixes for entry / Work arrival:
1. Previously unseen destination: the real current project's broken reflection appears beyond the final stones before its upright mark surfaces.
2. Light without a final purpose: a final arc leaves the fourth lantern, reaches the wordmark's water position and requests one restrained water impact. Landing time is derived from the lantern sequence.
3. Independent framing: the main scene publishes its actual Work camera pose, mark metadata and grid placement. The entry translates that composition to the path's far end, matches its lens and eases to rest before handoff.
4. Logo arriving behind the gate: both logo instances share entry progress; letters remain submerged until the final light is landing. The receiving logo releases into normal browsing without replaying its rise. A 700ms atmospheric handoff replaces the old 1600ms dissolve.
5. Hidden input changing projects: WorkIndex ignores wheel, project keys and touch gestures while the entry gate exists. The doorway retains its exploratory input, and project browsing resumes afterward.

Browser critique and iteration: inspected desktop 1280×720 and portrait 390×844. First pass placed the letters too early relative to light contact; delayed the rise and strengthened the early reflection slightly. Compared development storyboard moments at 6.0, 7.2 / revised 7.6, and 8.19 seconds, plus full normal playback. Outgoing wordmark and receiving page use the same framing. Confirmed complete phone arrival on Quill & Pigeon and switching to Survue afterward. Checked Skip from a held storyboard frame. During edits/builds one hot-reloaded phone view entered the existing fallback state; a fresh full load was rechecked. No claim of physical mobile hardware, audio, reduced-motion browser emulation or cross-browser testing. Reduced-motion source retains its short dark/opacity transition without the journey; no-WebGL and missing-destination paths retain the ordinary handoff.

Preview: http://localhost:3000/?entry=preview replays the entry despite remembered session state. In development only, entry-at can hold a storyboard moment for critique; it is absent from the normal preview URL and disabled in production. Proof images: verification/reflection-entry/. Earlier 7.2-second captures precede the final rise-timing refinement; desktop-emergence.jpg shows the revised 7.6-second moment.

Validation: final production build passes (19 generated routes), TypeScript passes, all 16 existing navigation/scroll tests pass, changed-file Prettier and diff whitespace checks pass. The first sandboxed build could not download the existing Google font; rerunning with network permission succeeded. No dependencies or source content changed. Remaining review: user judgment on the light/reflection pacing; reduced-motion, physical touch and cold-cache performance should receive dedicated checks before treating this prototype as final art direction.

## Art-direction correction: Temple Run × Mary and the Witch's Flower — 2026-11-24

User found the reflection-first prototype technically acceptable but insufficiently creative, and clarified the inspiration as Temple Run and Mary and the Witch's Flower. Subsequently explicitly authorized new object ideas and wider creative freedom. This supersedes the earlier assumption that the existing scene objects alone should define the ending. Content, project identities and working navigation remain preserved.

Revisited the local film reference sheet and its shot ledger at design/screenshots/stage-108-lantern-path/reference/. Direct visual observation: a warm expressive light travels between clear flower-shaped lamps, illuminating nearby grass and stone; vegetation and architecture give the path a destination. The local ledger explicitly marks what happens beyond the third lamp as unknown, so the proposed courtyard/arrival is original rather than attributed to the film.

Official sources checked today: [Universal's Mary and the Witch's Flower page](https://www.universalpicturesathome.com/movies/mary-and-the-witchs-flower) confirms Studio Ponoc and director Hiromasa Yonebayashi; the movie has Ghibli connections but is a Ponoc film. [Imangi's Temple Run listing](https://apps.apple.com/gb/app/temple-run/id420009108) describes running through temples, bridges and paths with turns, jumps and slides. The mood adaptation is design judgment: forward pull, turns, foreground occlusion and a revealed place, combined with an expressive guiding light and small material responses. No new gameplay test or complete-film viewing claimed.

Five revised weaknesses / fixes for entry and arrival:
1. Empty lake removes environmental depth: propose a secluded partly flooded courtyard with foreground path, stone landing, moss, vegetation silhouettes and layered mist.
2. Straight camera push exposes the destination too plainly: propose a gentle bend around a substantial broken wall, then a reveal into the clearing. No sudden whip camera or obstacle challenge.
3. Light behaves as a particle effect rather than a character: propose anticipation, a brief curious pause and a decisive final action that wakes something tangible.
4. Project logo is the only payoff: explore a lantern-powered archive as a central interactive object. The light enters it, wakes its mechanism and makes work available; project switching turns a lens or shutter.
5. Cinematic entrance and UI remain separate visual worlds: keep a final lamp/path fragment in the receiving composition and let the archive provide the reason demos appear. Preserve readable HTML copy and the existing case-study actions; no puzzle or required new click.

Direction: Temple Run supplies spatial momentum, without chase mechanics; the film reference supplies warmth, living light and environmental intimacy, without copying scenes or characters. Maintain charcoal/aubergine/lavender identity, with a localized warm light core as a proposed accent. Avoid generic fantasy castles, a second entrance arch, arbitrary prop piles, ubiquitous neon cracks and unrelated magical transformations. New objects need a narrative or interaction role.

Concept-only image exploration uses the actual desktop-work screenshot as a reference for existing content and broad composition. It is art-direction illustration, not evidence of implemented UI. No new UI changes in this correction pass. Next implementation would need a new final-path curve, deliberately composed foreground occluder and landing, reused stone/vegetation assets, an archive object with clear states, and repeated desktop/portrait motion critique. A concept frame is not proof that the scene will perform or transition well in real time.

## Deep Lusion / EverSwap section research — 2026-11-24

User rejected the subsequent courtyard experiment and requested its revert, then explicitly requested deep research into Lusion’s sections and [EverSwap](https://everswap.com/). The restored reflection-first implementation is the baseline; the courtyard is not an approved direction. This pass changed research documentation and saved reference screenshots only.

Detailed sourced section maps, desktop/portrait evidence, confidence, reference matrix, five weaknesses/fixes for entry/Work, three original directions and an implementation contract: [research report](design/lusion-sections-2026-11-24/RESEARCH.md). Fifteen captured reference frames are alongside the report.

Primary sources observed today: [Lusion homepage](https://lusion.co/), [EverSwap live site](https://everswap.com/), [Lusion’s EverSwap case study](https://lusion.co/projects/everswap/). Publication and launch dates not established. The case study explicitly connects terrain, rivers and lakes to trading, lending and borrowing; that is authored intent, not measured comprehension evidence.

Verified distinction: Lusion uses contrasting page formats (framed 3D, editorial copy, reel, two-column work index, device-to-full-screen astronaut sequence, tunnel and contact/footer). EverSwap uses mountain/river/water compositions, changes camera viewpoint and stages text to explain one product narrative. Its green landscape later shifts to purple water and returns to a mountain-lake product statement. Phone samples show deliberate recomposition: Lusion’s tall hero and single-column index; EverSwap’s stacked One Pool content and chapter diamonds at the bottom.

Five prioritized opportunities for entry/Work: (1) foreshadow real work before path arrival; (2) make the payoff more than a rising wordmark through a meaningful reveal; (3) compose last-path and first-Work frames together; (4) give the guiding light a visible action/result on one project-bearing surface; (5) separate travel/recognition/reading without adding a second mandatory intro. Technical camera matching remains useful but has not satisfied the user’s creative goal.

Original research directions: A, a partially hidden project view exposed by the final light, then opened into Work; B, a light-led change of viewpoint that reveals the existing Work composition in the same place; C, a scene that changes scale/role into the project presentation. Recommend exploring A’s final frames before implementation, with B as the alternative if real geometry supports it. No direction was implemented or approved in this pass. Preserve current content, branding and navigation; do not copy either reference’s distinctive identity or assets.

Validation: live desktop 1280×720 and portrait 390×844 browser checks, native scrolling/chapter navigation, screenshot comparisons and read-only DOM geometry. Portrait viewport overrides reset afterward. Not a complete frame recording, physical phone, audio, reduced-motion, performance or cross-browser test. No application changes or application test runs for this research-only pass.

## Coherence critique: mechanically ordered, visually unresolved — 2026-11-25

User reports the result feels incomplete and unrelated. Reviewed current full desktop playback and compared the held 9.75s logo shot with the receiving project page. No application code changes in this review; the prototype is not considered final art direction. Proof comparison: verification/continuity-critique/entry-logo-shot.jpg and receiving-page.jpg. Temporary viewport reset. Prior passing builds establish functionality only, not the coherence the user requested.

Five principal weaknesses and fixes for entry/Work:
1. The particle lands at 7.89s, but the camera keeps moving until 11.4s. The impact and emergence share a world coordinate while their screen position/scale continue changing. Fix: compose and settle the final camera before the causal landing/rise sequence, so the visitor can track one stable place.
2. The entry lake is much darker/flatter than the receiving lake; the full-page water has more visible illuminated ripples. Source confirms separate renderers, tone-mapping choices, water clocks, weather inputs and world coordinates. Matching the camera lens/wordmark alone has not matched the environment. Fix: share the receiving lake/lighting through the entire final reveal; verify water phase, highlights and exposure across the boundary. A common rendering scene is one implementation route; it is not the only theoretically possible route.
3. The last particle crosses a large remaining water distance, then the wordmark hangs in broad empty space after the path has vanished. It reads as a title interlude rather than an arrival at the work. Fix: frame the actual receiving composition from the final bend and make the light's contact prominent within that final shot; avoid another new fantasy object or room.
4. The emerging wordmark continues to enlarge/reposition while the real HTML content is independently transformed into place. Correct event order is not sufficient to make these changes feel motivated. Fix: stable receiving framing for landing, rise and readable content, allowing an opacity-led content reveal at normal reading size.
5. Header, project index, description, demo and peripheral navigation enter as another visual mode. Fix: let the settled logo and primary project content establish the page first, then release the frame/navigation subtly; preserve prompt usability, Skip and reduced motion.

Recommended revision within selected A: retain the first-three-lantern shots, fifth right-side lantern and last-two arc; unify the final shot around the actual Work composition. Camera settles → light contacts that held water position → logo rises in that same frame → project content becomes readable without further page scaling. Plan touchpoints: entry journey timing/camera, the shared entry/environment channel and receiving environment, then content reveal CSS. Main risk: replacing the present two-scene atmosphere handoff requires consistent ownership, readiness and cleanup; do not paper over it with another timed dissolve. Acceptance requires comparing impact/rise/content at full speed and checking that the water, horizon, logo position and lighting do not change as the entry is released. No new implementation was authorised by this critique alone, and no replacement concept has been selected on the user's behalf.

## Particle contact → logo rise → content — 2026-11-25

User specified the final causal sequence: the last particle drops into the water at exactly the logo’s emergence position, the logo rises, then the rest of the content appears. Retained the approved last-two-lantern camera arc and fifth lamp. Both the particle destination and water impact already share work.entryContact() (the wordmark’s root X/Z at water level); retained that single spatial source. Removed the earlier clock-based early rise and ghost reflection. Entry progress now begins 120ms after the actual five-lamp destinationLanding, drives the logo’s complete 1.65-second rise, then waits another 200ms before the real page content is revealed. At current hop timing: impact 7.89s, rise 8.01–9.66s, content from 9.86s; these times derive from the lamp sequence rather than an independent deadline. Normal project browsing retains its own animation timing.

Five fixes for entry/Work: one shared landing/emergence position; no premature reflected logo; logo motion starts after contact; page content stays hidden until the rise completes; the subsequent camera/HTML approach still settles into the receiving Work composition. Browser samples at 7.88s show the final particle with no logo, 8.9s show the emerging logo with Work stage opacity 0, and 9.75s show a settled logo while data-approaching remains absent. Actual proof frames: verification/landing-reveal/. Full desktop playback completed with the scene active, gate removed and project 0 settled. Portrait 390×844 sample at 9.75s likewise showed the logo alone, settled, with content still hidden; viewport override reset afterward. Production build (19 routes), TypeScript, changed-file ESLint, formatting and whitespace checks passed. No physical-device, audio or reduced-motion emulation claim. Preview server had stopped; restarted locally at 127.0.0.1:3000 for verification.

## Last-two-lantern camera arc correction — 2026-11-24

User supplied two cropped frames from A and clarified that only the last two lanterns should receive the diagonal camera sweep; a straight push was not the desired movement. Preserved the first-three-lantern/doorway/hold cameras and all lantern placement. Replaced the last approach with five camera/aim waypoints: approach the fourth lantern, bow right around the path while looking back across it, clear the fifth lantern, and straighten gradually over the open lake. Final lateral offset is 6m desktop / 3m portrait; start/end orientation and the shared content projection still resolve to the receiving Work composition. This is real camera movement, not moving a path image. No added props or changed project content.

Desktop critique sampled 6.7s (approach), 7.7s (path diagonally toward lower-left) and 8.4s (clear water with project content). Full desktop playback completed with the scene active, gate removed and project 0 settled. Portrait 390×844 checks at 7.7s and 11.39s confirmed diagonal left-side path and a clear-water final composition; Escape then released the gate and inert state with scene active. Temporary viewport override reset. Proof frames: verification/lake-arc/. Previous straight-push screenshots in verification/lake-forward/ remain historical, not proof of the final arc. Production build (19 routes), TypeScript, changed-file ESLint, formatting and whitespace checks passed. No new physical-device, audio or reduced-motion emulation claim.

## Selected A: pass the fifth lantern and stop over the lake — 2026-11-24

User selected A, then explicitly corrected the ending: camera continues forward into the lake and stops with no path visible. Their screenshot locates a passing lantern/path at the left edge. They subsequently requested a fifth lantern, clarifying that it stands on the right of the path and appears left of a camera passing on its right. This supersedes A’s initially proposed permanent foreground lantern.

Implementation: retained the existing doorway, light, flagstones, actual wordmarks and project content. Added a fifth glass lantern farther along the existing curve; moved the paving’s submerged ending beyond it. The final forward camera curve passes to the path’s right and ends seven metres beyond the path’s end, matching the receiving Work lens/orientation. Final movement extends from 5 to 11.4 seconds of journey time and eases to rest. The last light’s landing is calculated from the five-lamp sequence. Real project content joins at 8 seconds and shares a projection/scale with the logo’s 3D plane while the camera advances. The existing short atmospheric handoff happens after the camera settles. Desktop and portrait use different lateral clearance. Intro media fades in rather than running a dust gather at a rectangle that is still changing size; ordinary project swaps retain dust. Brand logo materials bypass the intro’s filmic tone mapping to reduce a colour change between renderers.

Five fixes for entry/Work: (1) destination appears during the approach, before the gate disappears; (2) fifth right-side lantern establishes the requested left-edge passage; (3) final camera continues beyond all path geometry and stops; (4) content scales/translates with the same scene plane rather than appearing at unrelated final screen size; (5) fallback lake is placed behind Work content after a phone check exposed it covering the content. Existing Skip, inert entry gating, direct case-study access and project navigation remain.

Initial browser critique: a fifth lamp at 17.2 metres left the frame too early; moved it to 20 metres along the path and extended dry paving accordingly. Adjusted the camera’s rightward clearance after an initial pass clipped the lantern, then added narrower portrait clearance. Desktop samples at 8.05 seconds show the lamp/path to the left and project ahead; 11.39 seconds shows clear water and the content transform at identity, immediately before handoff. Full desktop playback completed and project selection changed to Survue. Phone sampled at 390×844 shows the fifth lantern at the left; Skip released the gate and inert state. A subsequent full phone run encountered the existing WebGL fallback and revealed the content stacking defect, now corrected. Fresh full portrait playback then completed with scene active, fallback false, project 0 settled, gate removed and project not inert; captured phone-arrived.jpg and checked browser errors (none returned). Screenshots: verification/lake-forward/. These are actual browser captures, not generated concepts. Temporary viewport override reset afterward.

Validation: final production build (19 routes) and its TypeScript check passed after the fallback CSS fix; all 16 existing navigation/scroll tests passed; changed TypeScript files passed ESLint and changed source formatting/whitespace checks passed. No physical phone, audio, reduced-motion emulation or cross-browser test claimed. The existing reduced-motion short entry and no-WebGL/Skip paths remain; the improved fallback stacking was source-reviewed, not separately forced in the final browser run. The total journey is longer by the user’s requested slow forward approach. User judgment of pacing remains part of art-direction review.

## Two researched transition concepts — 2026-11-24

User requested seeing the ideas after broader research. Created two three-frame concept boards with actual entry/Work screenshots as reference: [A, same lake](design/transition-directions-2026-11-24/a-same-lake.png), [B, framed world](design/transition-directions-2026-11-24/b-framed-world.png). A keeps the full-screen world while camera composition clears space for the existing Work layout; B visibly contracts the outgoing world into a live left-side region while project content occupies the right. Both depict overlap instead of relying on a lantern glimpse. B draws on the verified EverSwap boundary and the scale/composition principles in Benoist/Way’s work; its rectangular layout is an original proposal. No return to the rejected courtyard or lantern-lens concept.

Prompt sets, critique and limitations: [NOTES.md](design/transition-directions-2026-11-24/NOTES.md). A’s sampled lantern placement does not establish continuous camera tracking; B’s drawn light arc must resolve in motion. Phone layout and actual transition remain untested. Generated imagery is an art-direction sketch, not implementation proof. No website code changed, no direction selected on the user’s behalf.

## Broader creative designer / game / product research — 2026-11-24

User requested broader research before further transition design. [Full sourced report](design/creative-designers-2026-11-24/RESEARCH.md) distinguishes live observation, creator documentation, credited roles, dates, applicability and gaps. Shortlist includes Bruno Simon, makemepulse/makemeplay, Anthony Méric and Jerome Levilly, Immersive Garden, Aristide Benoist with Jon Way Studio, and the previously studied Lusion. This is a relevance-based shortlist, not a verified global ranking.

Reviewed official project evidence for Star Guardian 2022, Kaizen, Rösti Fall, Brunello Cucinelli commerce, Intuit’s training worlds, Chartogne-Taillet, Aten7 and David Whyte. Correction: Immersive Garden’s official case study identifies its David Whyte work and credits Mooders; earlier grouping alongside 14islands is not evidence of 14islands authorship. Publication metadata and actual launch dates are kept separate; unknown dates remain unknown.

Live samples: Bruno’s car vignette entering a larger world and reacting to driving/collisions/recovery; Benoist’s narrow image index resolving into a large light/gold selected-project composition (explicit design credit to Jon Way Studio); Kaizen’s narrative opening, painterly world and hold-to-continue prompt; studio homepage samples. Five screenshots saved with the report. Active Theory’s Work action failed in this research browser; its homepage is documented only as a limited lead. Full mobile flows, audio, accessibility, performance and complete gameplay not tested; temporary viewport override reset.

Five entry/Work opportunities: establish the destination first; make light’s action/result visible; prove the simultaneous old/new boundary rather than relying on a glimpse; share material/interface grammar across compositions; keep narrative pacing from delaying usable work. Three future directions remain comparisons, not decisions: outgoing world becomes a presentation element; journey arrives at an information hub; continuous world supports changing editorial content. No implementation, new art-direction commitment or application tests in this pass.

### Focused handoff correction — 2026-11-24

User correctly challenged the missing lantern-to-project mechanism and asked whether EverSwap had actually been studied. Revisited [EverSwap](https://everswap.com/) specifically at the final landscape/footer boundary. Verified the landscape contracting into a diamond while a dark-green page appears around it; a small mountain view remains above closing copy/actions. Captured four states in design/lusion-sections-2026-11-24/handoff-study/. This directly relevant transition had been omitted from the initial pass. The lantern-lens sketch is an unproven original proposal, not a demonstrated reproduction of that mechanism. Updated the report with this correction and revised implication: explore outgoing scene becoming an element of the incoming layout rather than presuming incoming project must live inside a lantern. No application changes. Exact renderer/masking implementation remains unknown.

### Authorized concept sketch — 2026-11-24

User requested sketches following the research. Generated a three-frame [lantern lens storyboard](design/lantern-lens-sketch-2026-11-24/storyboard.png), using actual entry and Work screenshots as visual references. Original idea: a fragment of Quill & Pigeon is glimpsed through the final lantern’s glass; the camera passes close to its rim as the real Work composition opens; the scene settles with a small glass/light trace at the edge. This applies prepared visual continuity from the Lusion/EverSwap study without copying their assets or building the rejected courtyard. Prompt and critique: [PROMPT.md](design/lantern-lens-sketch-2026-11-24/PROMPT.md). Foreground lantern scale is explanatory exaggeration; exact 3D camera/refraction remains unverified. Concept only, no application changes or runtime verification.
## Same-theme lake refinement and supplied video study — 2026-11-25

The user explicitly corrected the invitation to new concepts: preserve the existing stone path, glass tulip lanterns, violet guide and dark lake. New paper/train themes are outside the current direction. This refinement reuses the sourced continuity principles in [the Lusion/EverSwap handoff study](design/lusion-sections-2026-11-24/RESEARCH.md) and [the broader creator study](design/creative-designers-2026-11-24/RESEARCH.md); no fresh agency research claimed in this pass.

Five entry/Work weaknesses and implemented fixes:
1. Camera movement continued after particle impact. The curved last-two-lantern approach now settles at 9.20s, before impact at 9.44s.
2. The lake changed at the end of the logo reveal. During the last 0.65s of camera deceleration the entry water/sky yield to the actual receiving renderer. Its water remains visible throughout impact, logo rise and content reveal.
3. Separate copies of the rising mark produced a late visual handoff. The entry copy is hidden before emergence; the receiving scene draws the rising mark and its reflection over its own water.
4. Impact belonged to the outgoing water. A cleaned-up channel subscription sends the final landing to the receiving logo's exact water contact and creates its ripple there.
5. Project copy moved/scaled while becoming readable. Its camera-plane transform has been removed: the logo finishes rising at 11.21s, content starts at 11.41s at reading scale, and gate release starts at 12.70s.

Browser critique and evidence: actual 1280×720 held shots at 6.8s (fifth lantern/path left), 8.3s (guide over open water), 10.5s (mark rising), 11.5s (content), plus uninterrupted desktop arrival and project selection to Survue. Actual 390×844 uninterrupted arrival completed with scene active, project 0 settled and project outside inert content; held 9.3s confirms the guide is on the receiving lake before logo/content. Phone Skip also completed. No browser errors returned in the inspected logs. Evidence in [verification/unified-lake-arrival](verification/unified-lake-arrival/). The lake now remains the receiving scene through the boundary; the isolated rise still needs the user's taste judgment. No claim of physical-device, audio, reduced-motion or cross-browser testing.

Validation: TypeScript, changed-source ESLint, whitespace check and production build (19 routes) passed. Initial sandbox build could not fetch the existing Google font; the network-enabled retry passed. Repository-wide lint reports 81 errors and 8 warnings in older design prototypes/capture scripts; these were not changed.

### User-supplied Gemini motion reference

Source: local [10-second video](/Users/marziasaidi/Desktop/gemini_generated_video_486f1715.mp4), supplied by the user on 2026-11-25. [Sampled sequence](verification/gemini-transition-study/sequence.jpg) captures one frame per second, read left-to-right, top-to-bottom. Observation: light ribbons travel along the bridge, gather into a rotating opening in the arch, reveal the destination inside that opening, then the camera crosses the stone frame into the destination. Confidence high for those visual stages; no claim about how the generated video was made. Its turquoise/gold palette, replacement architecture and futuristic city are not approved changes to this portfolio.

The key applicable principle is a destination visible within the outgoing scene before the boundary is crossed. Suggested same-theme adaptation: the fifth lantern releases the existing violet grains; they gather into a restrained swirl above the lake; Quill & Pigeon becomes visible within the clearing while the lantern/path remain at the left; the camera approaches, the grains open and disperse into water reflections, and the project content becomes readable. This is a proposed revision prompted by the new reference, not implemented or browser-verified.

Confirmed the user's earlier effect exists in Git: commit `0a5a50e` introduced `src/webgl/modules/entryVortex.ts`; commit `2bc1dfb` removed it during lantern-journey cleanup. The old version included stone shattering and a ring as well as the violet vortex. Reusing the particle language does not require restoring that entire old entrance. No vortex restoration made in this pass.

## Reference-directed swirl reveal — 2026-11-25

User explicitly authorized following the supplied [Gemini video](/Users/marziasaidi/Desktop/gemini_generated_video_b52bf78a.mp4), including the fifth lantern disappearing and the project appearing through a swirl. This supersedes the previous particle-drop/logo-rise ending. No new theme or imagery was added. Used the established research ledger above and the user's concrete motion reference; no new agency observations claimed. [Reference sequence, sampled every half second](verification/gemini-transition-match/reference-sequence.jpg), read left-to-right/top-to-bottom, documents the 10-second reference.

Verified reference stages: travelling light gathers into rotating arms, the centre opens onto the destination, the camera approaches and passes the surrounding frame, and the destination fills the view. The video depicts a stone arch and turquoise/gold futuristic city; the authorized portfolio adaptation retains its existing violet grains, glass lanterns, stone path, dark lake and real Quill & Pigeon content. No generated video/image is embedded in the application.

Five principal entry/Work weaknesses and fixes:
1. Fifth lantern merely left the frame. It now dissolves into granular light from 7.70–8.45s while still visible at the left; its vapour, beacon and point light recede with the glass.
2. A lone light dropped into water, disconnected from the new reference. That last flight and impact signal were removed. Grains leave the last lantern and gather ahead into the original four-arm violet spiral language from historical entryVortex.ts (commit 0a5a50e), reintroduced as a smaller GPU particle module.
3. The destination appeared after the outgoing scene. The live receiving project is prepared behind a closed swirl; the clearing begins at 9.05s and expands until the outgoing lake/path and particles pass beyond the viewport. The real DOM project and scene wordmark share one scale and focal point. Input remains inert until the gate leaves.
4. Initial browser critique found cropped full-size text, then a rectangular miniature lake when scaling the whole page. Revised the implementation to scale only the real project content and 3D wordmark, leaving the receiving water full-size. Frame navigation follows the completed passage. A small, complete project composition now grows into the final reading size within the opening.
5. Skip could leave the project miniature, and ordinary logo droplets were distracting inside the growing passage. Skip restores scale/progress at once and prevents the entry loop from overwriting the release. Logo water-shedding waits until normal browsing resumes; the receiving reflection clock remains continuous. The unused duplicate intro wordmark renderer was removed.

Implementation: IntroDoorway.tsx composes the existing camera arc and the reference stages; lanternPath.ts dissolves the fifth lamp; entryVortex.ts draws violet grains; SiteEntry.module.css uses a soft radial opening over the outgoing scene while retaining its stacking over the incoming interface; entryChannel.ts coordinates wordmark/content scale. This is a composited live opening with GPU particles, not a newly modelled architectural arch. Paving, the first three lamp shots, content, project demos and navigation remain present.

Verification: repeated actual browser critique at 1280×720 and 390×844. Held desktop frames at 8.1s show the lantern breaking into grains; 9.2s shows the formed swirl; 10.5s shows the project within the opening. Phone 10.5s shows the complete project stack inside the spiral. Uninterrupted desktop and phone journeys completed with gate removed, scene active, project 0 settled and content released; phone project transform returns to none. Desktop project selection changed to Survue. Phone Skip from inside the portal restored the full-size interface. Inspected browser error logs returned no errors. Actual captures are in [verification/gemini-transition-match](verification/gemini-transition-match/). Temporary viewport restored after review.

Validation: TypeScript, changed-source ESLint, all 16 existing navigation/scroll tests, production build (19 routes), and whitespace checks. Repository-wide lint limitations from the preceding entry remain; no physical-device, audio, reduced-motion emulation or cross-browser testing claimed. The reference's exact generated-fluid appearance is not reproduced: this uses the user's earlier discrete violet particle language and existing project assets. User taste review remains necessary; passing tests is not evidence of art-direction perfection.

## Current correction: original lanterns, gate beyond the path — 2026-11-25

This section supersedes the floating-swirl implementation and the intermediate paired/enlarged-lantern experiment above. The user clarified the reference's essential scene order: start on the existing lantern path, with the existing arch moved to its far end, gather the swirl inside that arch, show the real project through the opening, then move the camera through the gate. The user explicitly rejected changes to lantern sizes, positions and alternating order. Those experiments were reverted within the same turn.

Five entry/Work weaknesses and current fixes:
1. The first implementation kept the arch at the beginning. The supplied arch model is now translated to the existing path's far end; no second arch was introduced. The initial scene shows the original path leading to it.
2. Intermediate work enlarged and paired the lamps and widened the paving without authorization. Restored the pre-rearrangement path curve, half-width 0.78, lamp distances [4.8, 7.9, 11.0, 14.1, 20.0], original alternating sides (fifth on the right), lamp model scale, stem/bowl geometry and vapour dimensions. Verified these source values and the curve against the saved pre-rearrangement file. No paired/enlarged lamps remain in the current implementation.
3. The camera orbited an initial doorway and later bowed away toward an unframed swirl. It now starts on the bridge and travels toward the terminal arch before crossing it. The path and unlit lamps are already present at the beginning, as the supplied video shows. Existing bridge geometry is retained.
4. A screen-centred circle could not establish the physical gate as the boundary. The opening follows the projected arch in world space. A GPU compositor removes only the opening from the outgoing world; violet grains are drawn afterward so they remain visible over the project while the stone columns still surround it. The same projected polygon cuts the outgoing CSS sky. No screenshot/video is used as the website background.
5. The destination must remain coherent through passage and Skip. Real project content and the scene wordmark use shared scale/offset while framed inside the arch, then return to the full reading composition. Skip resets scale/offset and releases the gate. Ordinary project navigation and demo content remain available afterward.

Source: user-supplied [Gemini video](/Users/marziasaidi/Desktop/gemini_generated_video_b52bf78a.mp4), sampled in [reference-sequence.jpg](verification/gemini-transition-match/reference-sequence.jpg) and full-size reference-start.jpg/reference-reveal.jpg. The existing research principles are recorded in the earlier sourced Lusion/EverSwap and creator studies. The video establishes motion/order; it does not authorize replacing the portfolio's own stone/glass/violet assets with its generated city's architecture or new lantern assets.

Current evidence: [restored-lanterns-gate-behind.jpg](verification/gemini-transition-match/restored-lanterns-gate-behind.jpg) shows the preserved staggered lanterns and narrow path with the arch beyond. [restored-phone-gate-reveal.jpg](verification/gemini-transition-match/restored-phone-gate-reveal.jpg) shows the project and spiral framed in the physical arch. [restored-phone-arrived.jpg](verification/gemini-transition-match/restored-phone-arrived.jpg) records completion. Other images in this folder are earlier critique/iteration evidence and are not the current lantern arrangement.

Verification after restoring the lanterns: uninterrupted desktop and phone journeys completed and released the project page; inspected browser logs returned no errors. Phone Skip from the arch reveal also completed. Browser viewport restored. TypeScript and changed-source ESLint checked; all 16 navigation/scroll tests passed. Production build creates all 19 routes. No audio, physical-device, forced no-WebGL or reduced-motion emulation claimed. The generated reference's architecture and fluid rendering are not pixel-identical to these existing assets; the implemented sequence and boundary now follow the supplied reference. User review remains necessary for timing and visual taste.

## Recorded reference comparison — 2026-11-25

User explicitly requested recording the actual implementation and comparing it with the supplied video. Recorded the version the user had just seen, reverting the tentative camera-only timing adjustment made at the start of this review before capture. No further website modifications after that baseline capture. This is an evidence review, not a claim that the transition has now been fixed.

Artifacts: [actual browser recording](verification/reference-comparison-2026-11-25/current-browser.mp4), [side-by-side video](verification/reference-comparison-2026-11-25/side-by-side.mp4), [matched-moment board](verification/reference-comparison-2026-11-25/comparison-board.jpg), and [frame timestamps](verification/reference-comparison-2026-11-25/capture.json). Source is the user's [Gemini reference](/Users/marziasaidi/Desktop/gemini_generated_video_b52bf78a.mp4). Captured 343 browser frames over approximately 14.5 seconds at 1280×720. The recording is assembled from actual sequential browser screenshots with measured wall-time durations; it is not a rendered concept or simulated browser animation. Silent output. Reference stays on its last frame after its 10-second duration in the side-by-side video. The board matches the journey clock at 0.52/3.50/5.48/7.50 seconds to reference 0.5/3.5/5.5/7.5 seconds, rather than claiming exact real-time synchronization across independently running sources. Viewport reset afterward.

Five verified weaknesses and proposed corrections (not implemented in this comparison pass):
1. Framing differs from the opening: the current arch is initially small and the camera progression differs from the reference. Correct camera distance/lens progression using full-gate bounding projections; preserve the lantern model sizes, world positions, order and path geometry.
2. At 3.5s the reference shows broad, tapered flowing light streams; the current effect is a thin, regular pinwheel. Replace the rigid logarithmic-arm appearance with continuously travelling, tapering strands that gather, curl and unwind around the opening, using the existing violet palette.
3. At 5.5s the reference retains curling light around the visible destination; the current swirl has already disappeared. Decouple strand dissolution from aperture clearing, retaining a diminishing perimeter flow during the destination reveal.
4. At 5.5s the current project is a tiny strip in a largely empty opening, unlike the reference's destination filling the portal. Compose a meaningful project preview for the framed stage rather than shrinking the full wide interface indiscriminately; preserve the actual project content/assets and resolve it into the existing final layout.
5. At 7.5s the reference retains stone jambs around the destination. The implementation has removed the whole gate and shows a full interface. The camera-plane test and full-world mask finish the passage too early. Keep actual stone geometry visible through the crossing and release it only after the camera has physically cleared the frame, rather than removing the entire world at the gate's nominal centre plane.

The comparison confirms the user's criticism. Earlier statements that matching the order and projected arch established a reference-matched reveal were too strong. Build/test success established technical functioning, not fidelity of the motion or composition. No new UI tests/build were needed for recording and comparing an unchanged baseline; prior technical validation does not resolve these visual defects.

## Depth, onset and camera correction from the user's frame notes — 2026-11-25

User supplied eight annotated playback screenshots and specified that the work is to reverse engineer the supplied reference using the existing items. Requirements: swirl already active around two seconds independently of lantern hopping; swirl and destination behind the stone; opening never shrinks the arch; camera remains over the bridge through the reveal; original lantern sizes/positions/order remain unchanged. This entry supersedes the earlier screen-overlay implementation, not the user's existing scene assets.

Five principal weaknesses and implemented corrections:
1. Swirl onset depended on the fifth lamp's landing. Its clock now starts independently at 1.45s, with strands visibly developing by 2s. Lamp animation and dimensions are retained. SHA-256 of lanternPath.ts before and after this correction is identical: de835eddd457c3562e658bf359d9840ec62153567683cad613fcb84c38c2aa61.
2. A separate orthographic particle pass drew over stone. Replaced it with actual 3D strand meshes and sparse travelling grains in the entry scene, positioned beyond the model's measured back face. Depth testing lets the stone occlude the light. Broad tapered strands flow inward, rotate, unwind toward the perimeter, then fade during the destination stage; they do not spawn from the hopping particle.
3. A growing screen polygon erased part of the gate and pushed the project forward. Removed the full-screen render-target compositor. A fixed, depth-tested reveal plane beyond the stone's back face blends the outgoing background away without writing over nearer stone. Its opening stays full-size; reveal uses opacity, not aperture shrinking. A matching projected mask affects only the CSS sky. The actual gate model remains unmodified.
4. A look-at target in the arch's middle tilted the lens upward as it approached, losing the bridge. The lens now stays at 1.35m with a nearly level forward view. Forward distance follows one continuous accelerating curve. The entry world leaves only after the camera clears a plane beyond the model's actual rear bounds, not its nominal centre. Recorded columns/threshold remain present at 7.5s; crossing completes at approximately 8.48s.
5. A complete wide interface shrunk to an unreadable thin strip. The same real logo, copy and live demo now use an entry-only vertical composition while framed. Their scale/offset comes from projecting a fixed receiving point eight metres beyond the reveal plane; they are not moved toward the lens by the opening animation. After physical passage they ease into the existing reading layout. Phone uses its existing vertical layout. Normal browsing, project content, demos, navigation and original project layout remain available after release; Skip resets the framing weight.

Reference and observation evidence: supplied [Gemini video](/Users/marziasaidi/Desktop/gemini_generated_video_b52bf78a.mp4), the user's screenshots in the current conversation, and earlier [baseline comparison](verification/reference-comparison-2026-11-25/comparison-board.jpg). New [side-by-side recording](verification/depth-correction-2026-11-25/side-by-side.mp4), [matched-moment board](verification/depth-correction-2026-11-25/comparison-board.jpg), and [capture timestamps](verification/depth-correction-2026-11-25/capture.json). Current evidence uses 399 sequential browser captures over approximately 14 seconds at 1280×720, assembled with their measured wall durations at 24fps. The comparison holds the reference's last frame after its 10-second duration. The board matches journey clocks at 2, 4, 5.5 and 7.5 seconds. No generated scene imagery is used in the implementation or proof.

Browser critique repeated at held 2s, 3.5s, 5.5s and 7.5s, followed by a fresh full recording. The initial depth-fixed iteration still had a tiny wide project; the recorded final pass includes the fuller entry composition. Desktop full arrival and selection to Survue completed. At 390×844 the background project and swirl were checked inside the gate; Skip and a complete uninterrupted journey both released the page, with scene active, project 0 settled, no inert project content and transform none. Inspected browser error logs returned none. Viewport reset afterward. Phone proof: phone-framed-reveal.jpg and phone-arrived.jpg in the new verification folder.

Validation: changed-source ESLint, TypeScript, formatting, whitespace checks, all 16 existing navigation/scroll tests and production build (19 routes). No forced no-WebGL, audio, reduced-motion emulation, physical-device or cross-browser test claimed. This is a reference-derived implementation using the retained narrow stone path, organic arch, glass lanterns and violet palette; those existing assets differ from the generated reference's stonework, torch lanterns, turquoise/gold light and city. Tests do not establish visual equivalence. The recording is the evidence for timing, framing and depth, and remains available for the user's review.


## 2026-11-25 — Particle-fed vortex, second visual pass

Scope: entry journey only. Continued the design-intelligence workflow against the user-supplied [Gemini motion reference](/Users/marziasaidi/Desktop/gemini_generated_video_b52bf78a.mp4). This is direct local motion evidence, not new agency research. Existing agency ledger above remains the art-direction background. Reference extracted at 0.9, 2.2, 3.3 and 5.5 seconds; inspected its full 2-fps contact sheet. The selected direction remains the user's original lake, glass lanterns and stone gate.

Five weaknesses and changes:

1. Particles jumped instead of approaching the opening: added two 3D curved currents, scattered sparks and tapered trails sweeping over the bridge, with continued travel around the gate's rear oval after contact.
2. The swirl was a symmetric line drawing: replaced the old three-arm geometry with unequal winding mesh bands, fine grains and an advected noise field with a dark eye. A second critique reduced bright feeder outlines and strengthened the soft body.
3. The effect did not occupy the gate opening: fitted its oval behind the existing measured stone opening, enlarged only the effect, and retained depth testing against stone.
4. The onset was late and detached: feeder departure begins around 0.1s, arrival overlaps vortex growth at 1.45–2.05s. The fixed-depth project reveal remains 4.2–5.4s and the vortex opens outward and fades by 7.5s.
5. New effect work could disrupt the established scene: the five lantern transforms and original path are unchanged this pass; camera compose is unchanged. Kept the existing real project content, Skip, reduced-motion branch and disposal. Precompiled the effect with the entry scene.

Verification: actual 1280×720 browser capture through full arrival, no captured console errors; 390×844 compact vortex screenshot and Skip handoff inspected. Viewport override reset. Typecheck, changed-source ESLint, and production build passed. No new dependencies.

Evidence: [actual browser recording](verification/swirl-feeding-2026-11-25/current-browser.mp4), [reference comparison](verification/swirl-feeding-2026-11-25/side-by-side.mp4), [timed still comparison](verification/swirl-feeding-2026-11-25/comparison-board.jpg), [phone vortex](verification/swirl-feeding-2026-11-25/phone-vortex.jpg). Captures are browser screenshots encoded with their measured wall-clock timing, not simulated renders.

Remaining visual gap: the procedural result is still smoother, thinner and less turbulent than the reference's broad translucent wisps. The reference's elaborate destination city is intentionally replaced by the real project content. This pass is not a claim of exact visual fidelity.


## 2026-11-25 — Broader flowing light and straight causeway

Continued direct study of the user's [Gemini reference](/Users/marziasaidi/Desktop/gemini_generated_video_b52bf78a.mp4), using the same extracted 0.9s, 2.2s, 3.3s and 5.5s frames. This pass follows the user's additional request for a wider, straight path. Existing agency research remains above; no claim of a fresh agency survey for this motion correction.

### Entry journey: five weaknesses and fixes

1. Narrow, meandering bridge weakened the direct gate approach. Increased dry width from 1.56m to 3.10m and put all centreline control points on the gate's axis. Removed the longitudinal sinking at its foot. Retained the original chipped flagstone material and submerged side edges.
2. Simply widening the mesh made the stones too large. Derived the number of cells across the paving from its width, keeping stone scale similar while adding more across the bridge.
3. Feeder currents resembled thin wires. Added four unequal tapered ribbon layers per side with moving fibres and a broad veil, plus sparse sparks. They continue into the same gate-relative winding field.
4. Swirl mist disappeared while bright curls dominated. Corrected the light shaders' output colour-space conversion and matching premultiplied alpha, reduced mesh/dust highlights, and added five uneven veils with a narrow leading lip, broad trailing body, advected turbulence and a drifting dark eye. The effect remains behind actual stone geometry.
5. Vortex reached full intensity before the reference. Extended growth to 1.65–2.8s; retained the destination reveal at 4.2–5.4s and added loose gate-side sparks that remain after the approaching currents.

Lantern bowl/stem geometry, scale and alternating order remain unchanged. Their lateral placement follows the new bridge edges, as explicitly communicated for this width correction. Longitudinal station distances remain 4.8, 7.9, 11, 14.1 and 20m. The camera travel function and level look direction are unchanged; the now-straight centreline makes the approach straight. Gate asset and real project content remain in place.

Verification: repeated browser critique of held 0.9s and 3.3s states; uninterrupted actual 1280×720 capture through project arrival, no captured console errors; 390×844 compact vortex and Skip-to-project handoff checked. Temporary viewport overrides reset. Changed-source ESLint, TypeScript, formatting and production build passed.

Evidence: [timed comparison board](verification/portal-polish-2026-11-25/comparison-board.jpg), [actual browser recording](verification/portal-polish-2026-11-25/current-browser.mp4), [reference side-by-side](verification/portal-polish-2026-11-25/side-by-side.mp4), [phone vortex](verification/portal-polish-2026-11-25/phone-vortex.jpg), [phone arrival](verification/portal-polish-2026-11-25/phone-arrival.jpg). Recordings use measured screenshot timing rather than simulated rendering.

Remaining distinction: the supplied tall gate has a narrower opening than the reference's broad architectural arch. Its silhouette is preserved. The procedural light is more regular than the reference's fluid wisps, so this is a closer implementation, not a claim of identical motion or perfection. On narrow screens the wider foreground bridge puts nearby edge lanterns partly outside the frame; distant gate framing remains intact.


## 2026-11-25 — Threshold composition and creative direction

Continued the design-intelligence critique loop using the user's supplied [reference video](/Users/marziasaidi/Desktop/gemini_generated_video_b52bf78a.mp4). Reference observations remain grounded in its extracted frames and contact sheet, not a new generic agency search. The selected direction remains the existing violet lake, stonework, glass lanterns and actual Quill & Pigeon project.

### Entry journey: five weaknesses and fixes

1. The gate lacked the reference's architectural weight. Broadened the existing gate asset by 32% in X, with the measured opening, alpha plane, projected mask and vortex fitted to the same proportion. Height and depth remain unchanged.
2. The opening shot gave too much weight to empty space. Desktop lens starts at 34° and gradually opens to the existing 42° between 2.6–6s; later arrival still blends to the real destination lens. Phone retains its prior wider lens. Camera world trajectory, gate crossing and the straight 3.10m causeway remain intact.
3. The swirl was too evenly spaced, bright and monochrome. Gave each veil its own inner tip and bend, shifted the eye off-centre, varied layer brightness and introduced restrained warm pearl against cool moonlight. Incoming ribbon lanes now undulate independently rather than remaining perfect parallel traces. Violet remains in the original lanterns, cracks and fine vortex layers.
4. The effect felt detached from its environment. Added one persistent, animated real point light at the opening, plus a corresponding water beacon. The lake's six analytic beacon slots now receive the strongest active sources, avoiding unlit lamps crowding out the opening's reflection.
5. The empty horizon made the setting feel shallow. Reused the site's selected-work mountain mesh at a distant, low silhouette scale and increased the existing entry mist slightly. Its dark material keeps attention on the gate. This is the existing 3.1MB model, loaded before entry readiness; no new image, model download dependency or third-party package was introduced.

The original five glass lantern shapes, scale, alternating order and current wider-path edge placements are untouched in this pass. Gate and mountain loading failure remain nonblocking through existing entry fallback. Added landscape geometry/material cleanup and retained Skip and reduced-motion flow.

Browser verification: repeated held 3.3s and 5.5s critique; full 1280×720 desktop capture through project arrival; 390×844 compact vortex, Skip handoff and uninterrupted natural entry verified. No captured console errors. Temporary viewport reset. TypeScript, changed-source ESLint, formatting, whitespace checks and production build passed.

Evidence: [timed reference comparison](verification/threshold-art-direction-2026-11-25/comparison-board.jpg), [actual browser recording](verification/threshold-art-direction-2026-11-25/current-browser.mp4), [side-by-side video](verification/threshold-art-direction-2026-11-25/side-by-side.mp4), [phone vortex](verification/threshold-art-direction-2026-11-25/phone-vortex.jpg), [phone arrival](verification/threshold-art-direction-2026-11-25/phone-arrival.jpg). Movie timing comes from captured browser screenshots and measured wall time.

Remaining differences: reference lighting is brighter overall, its architecture and destination city are different assets, and its flowing light has more fluid simulation detail. The project remains the real interface, set behind the gate. These changes improve composition, depth and colour relationship; they are not a claim of exact reproduction.


## 2026-11-26 — Continuous 3D flow and original arch proportions

Scope: refine the shipped entry journey against the same supplied [reference video](/Users/marziasaidi/Desktop/gemini_generated_video_b52bf78a.mp4), then apply the user's correction about the stretched arch. The reference contact sheet and 0.9/2.2/3.3/5.5s comparisons remain direct evidence. No new agency research or new direction was needed for this focused correction.

### Entry journey: five weaknesses and fixes

1. The gate's 32% horizontal enlargement stretched its stonework. Removed GATE_BREADTH and restored uniform asset scaling. Derived opening width, mask and effect framing follow its original proportions. The existing camera framing and gate light provide visual weight.
2. Incoming particles and dominant mist described different paths. Unified the incoming mouth, inward particle continuation, ribbon geometry and ribbon grains around one strand function. The endpoint is the actual outer strand position; departing sparks follow that strand inward.
3. The dominant swirl was drawn on a flat plane. Moved its visible body into five curved meshes that recede up to 3.2m behind the rim; the plane now provides only a faint, diffuse atmosphere. Actual depth testing against the gate remains enabled.
4. The wisps felt fixed and overly heavy. Added radial and angular flutter, independent width variation, drifting eye, and advected density/fibres. After browser critique, narrowed the bodies and redistributed crowded arms. Warm and cool channels now retain their colour when they enter the shared flow.
5. Two competing shader fields duplicated visual work. Removed the former ten-iteration multi-arm plane field and lowered grains from 7000/3500 to 4500/2200 desktop/compact while retaining the main body in geometry. This reduces shader work by construction; no device performance benchmark is claimed.

Preserved the wider straight causeway, five lantern shapes/scale/order, mountain backdrop, camera trajectory, actual project content and reveal timings. Product changes are limited to IntroDoorway.tsx and entryVortex.ts; unrelated launch settings remain untouched. These refinements are local and are not the already-shipped main commit.

Verification: repeated 3.3s visual critique; actual 1280×720 browser capture through arrival; 390×844 phone vortex, Skip and natural full entry checked. No captured console errors. Viewport reset. Production build, TypeScript, changed-source ESLint, formatting and whitespace checks passed.

Evidence: [restored arch](verification/continuous-flow-2026-11-26/restored-arch.jpg), [actual browser recording](verification/continuous-flow-2026-11-26/current-browser.mp4), [timed reference comparison](verification/continuous-flow-2026-11-26/comparison-board.jpg), [side-by-side video](verification/continuous-flow-2026-11-26/side-by-side.mp4), [phone view](verification/continuous-flow-2026-11-26/phone-vortex.jpg), [phone arrival](verification/continuous-flow-2026-11-26/phone-arrival.jpg). The recording preserves measured browser screenshot timing.

Remaining differences: the native gate is narrower than the reference architecture, and the real destination interface differs from its floating city. Procedural ribbon turbulence still has more regular structure than the reference fluid effects; this pass fixes continuity and geometry rather than claiming exact fidelity.


## 2026-11-26 — Fluid variation, motivated lighting and focused destination

The user approved the proposed next pass on fluid light, lighting response, destination composition and pacing. Continued the design-intelligence workflow against the supplied [Gemini reference video](/Users/marziasaidi/Desktop/gemini_generated_video_b52bf78a.mp4), its existing contact sheet and the previous local capture. No new theme, proprietary asset recreation, or fresh agency survey is claimed.

### Entry journey: five weaknesses and fixes

1. Persistent ribbon silhouettes read as a rotating emblem. Added moving density packets, splitting cross-sections, independent width variation and a small inward gather before opening. The shared 3D curves remain continuous with the incoming light. These are procedural plume effects, not a full fluid simulation.
2. Uniform illumination made light feel separate from stone. Added two warm/cool point lights that follow the exact primary outer curve angles and the packet brightness. Their spill is projected in front of the rough stone, while the visible effect stays behind it. Browser critique softened an initially harsh spot by moving the spill plane outward and reducing intensity.
3. Water and mist did not respond to the currents. Added current beacons to the lake's six strongest-source slots and projected their live positions into the existing mist illumination. Inactive current lights no longer consume the mist's source slots.
4. The destination resembled a miniature whole page. The entry now presents the real logo around 21% viewport height and enlarges the existing live demo from 32vw to 44vw on desktop, centred below it. The descriptive text and CTA join during arrival, returning to the normal Work layout. All project content remains intact.
5. The reveal lacked distinct beats and responsive consistency. Replaced the instantaneous logo progress change with a rise from 3.85–4.65s, retained the 4.2–5.4s opening and 8.4–9.15s settlement, and added a short, restrained light pulse at opening. Phone testing found display:contents bypassed the parent opacity rule; moving the staging opacity to each text element fixed it.

Preserved the arch's restored uniform model scale, the original glass lantern geometry/scale/order, their wider-path placement, the straight causeway, camera trajectory, existing mountain asset and all working navigation. No dependencies or new image assets were added. These changes remain local.

Browser verification: repeated 3.3/5.5s critique; uninterrupted actual 1280×720 capture through full arrival; 390×844 phone held reveal, natural arrival and Skip; 820×1180 tablet reveal. Confirmed phone copy computes to opacity 0 during the portal and becomes available after exit. Switched successfully from Quill & Pigeon to Survue after Skip, confirming entry staging releases normal navigation. No captured console errors. Viewport reset. Production build, TypeScript, changed-source ESLint, formatting, whitespace checks and all 16 navigation tests passed.

Evidence: [actual browser recording](verification/fluid-reveal-2026-11-26/current-browser.mp4), [before/after still comparison](verification/fluid-reveal-2026-11-26/before-after.jpg), [reference comparison](verification/fluid-reveal-2026-11-26/reference-comparison.jpg), [side-by-side video](verification/fluid-reveal-2026-11-26/side-by-side.mp4), [focused destination](verification/fluid-reveal-2026-11-26/focused-reveal.jpg), [phone](verification/fluid-reveal-2026-11-26/phone-reveal.jpg), [tablet](verification/fluid-reveal-2026-11-26/tablet-reveal.jpg). Video preserves measured browser screenshot timing rather than simulated frames.

Remaining differences: the procedural wisps retain more structure than the reference fluid effects, and the destination is the real project interface rather than its illustrated city. The logo/demo staging improves hierarchy; exact visual or simulation fidelity is not claimed.


### 2026-11-26 — Remove the accelerated legacy lantern hop

User correction: the lamp-to-lamp light jumped too quickly. Source audit found IntroDoorway still multiplied the legacy 0.92s hop clock by 1.8, giving roughly 0.51s between catches while the new continuous currents ran simultaneously.

Added an explicit flowing mode to LanternPath and selected it for the current entry. The old spark head, core and grain trail are hidden and their trajectory updates bypassed in this mode. IntroDoorway now passes real journey seconds. Lamps illuminate gently at 0.15/0.50/0.85/1.20/1.55s with overlapping 0.65s rises, smaller flares, gradual vapour fill and softened ember onset. The fifth glass lamp dissolves over 1.05s after a short hold. The glass models, dimensions, positions, order, camera and gate proportions remain unchanged.

Verified an actual 1280×720 entry recording through project arrival, plus a 390×844 early lamp view and Skip handoff; no captured browser errors. [Recorded sequence](verification/calm-lanterns-2026-11-26/current-browser.mp4), [early-motion contact sheet](verification/calm-lanterns-2026-11-26/sequence.jpg), [phone](verification/calm-lanterns-2026-11-26/phone-lamps.jpg). Production build, TypeScript, changed-source ESLint, formatting and whitespace checks passed. Changes remain local.


### 2026-11-26 — Restore the hop and reduce only its speed

User clarified that the hopping light must remain. Supersedes the previous calm-lantern removal. Restored the existing LanternPath implementation, removing the unused flowing-mode changes, and retained real journey seconds in IntroDoorway. The original animation now plays at 1× instead of 1.8×: each 0.92s lamp beat previously took roughly 0.51s. Glass geometry, path placement, lamp order and the existing hop trajectory are unchanged. Verified full desktop playback through arrival with no captured errors, saved in [slower-hop recording](verification/slower-hops-2026-11-26/current-browser.mp4). Changes remain local.


### 2026-11-26 — Enter the opening before forming the swirl

User correction: the incoming swirl light must pass into the gate from the viewer's side before curling inside, rather than aim around the gate's back rim. Re-extracted and inspected the supplied reference at 1.25s and 1.75s; the latter shows the currents passing through the lower opening.

Added a model-relative front threshold, derived from the gate plane, and rebuilt the feeder as three continuous stages: approach an interior point in the front opening, curve through the throat, then continue into the existing inner strand. The target sits within both stone jambs. The first join uses matching cubic tangents and zero-slope wave envelopes, avoiding the sharp kink found in browser critique. Screen-projected ribbon orientation and narrowing through the aperture prevent broad folded strips. Scattered grains tighten near entry; their lifetime carries them through the turn. The formed swirl and project remain behind the stone. Slower 1× lamp hopping and the restored arch proportions are preserved.

Verified held 1.5/1.75/1.85s states, an uninterrupted desktop entry through project arrival, a phone entry view and Skip. No captured console errors; temporary viewport reset. [Reference entry frame](verification/gate-inflow-2026-11-26/reference/1.75.jpg), [timed comparison](verification/gate-inflow-2026-11-26/comparison.jpg), [actual recording](verification/gate-inflow-2026-11-26/current-browser.mp4), [phone](verification/gate-inflow-2026-11-26/phone-entry.jpg). Production build, TypeScript, changed-source ESLint, formatting, whitespace checks and all 16 navigation tests passed. The user requested publication to main after verification. This release also includes the previously local native-arch restoration, slower hopping light, responsive current lighting and focused project reveal.

## 2026-11-27 — Unslop project presentation audit (direction pending)

Requested scope: the four project presentations shown in the supplied Work-index screenshot (Quill & Pigeon, Survue, Forma, Kairo). Shared case-study routes were inspected for context; the screenshot itself shows the Work index. No interface edits made before direction review.

Method: unslop by Damir Sokolovsky, https://github.com/heydamir/unslop (CC BY 4.0), read from ~/.claude/skills/unslop/SKILL.md and references/signs.md. Classification: light slop / polish mode. The real wordmarks, lake setting, existing fonts, product recordings, project order and navigation are established identity and must stay.

### Work index: five weaknesses and proposed fixes

1. Large quiet band above the project while description and action crowd the lower waterline. Rebalance the existing split vertically, aligning the text group and preview as a single composition; verify short desktop heights.
2. Role and category share uppercase, weight-700 mono styling with navigation and actions. Use a quieter sentence-case metadata role locally, preserving the surrounding site identity and all source wording.
3. Description rhythm relies on a negative margin and fluid gaps with unrelated values. Replace with explicit group spacing on a 4px rhythm and a readable measure; preserve the description.
4. The real product recording is visually small beside the wordmark, making detailed interface work difficult to inspect. Give browser demos more of the existing right column and check phone demos individually, retaining aspect ratios and media.
5. Dashed action framing, bright metadata and preview sheen compete for attention. Quiet the project-local action treatment and decorative preview sheen so the product recording carries the strongest contrast; preserve focus visibility and the CTA destination.

### Direction

Product: Marzia Saidi's portfolio helps hiring teams inspect her design and engineering work.
Character: thoughtful, precise, atmospheric.
World: the existing moonlit lake and an editorial project catalogue.
Moments: each project's actual wordmark and its real product recording.
Signature: the existing project index and lake reflection, used as orientation rather than added ornament.

Alternatives considered: complete editorial rebuild; product-first full-bleed showcase; restrained polish of the existing split. Select restrained polish because the screen already has a distinctive identity and the request invokes unslop, whose light-slop mode preserves it.

### Fresh source ledger and reference matrix

Observed 2026-11-27. Official source text checked; no agency interaction or mobile-browser verification claimed. Project publication and launch dates not verified, so no recency claim is made.

- Work & Co, https://work.co/work/: Canada Goose and JW Anderson are presented with specific project context. Principle: describe the actual work rather than generic positioning. Adaptation: retain the current factual summaries. Confidence: high for text, unverified visual behavior.
- Metalab, https://www.metalab.com/work: Midjourney, Nike and Suno use identifiable product imagery and brief descriptions. Principle: recognizable evidence carries the richness. Adaptation: enlarge existing recordings rather than generate decorative imagery. Confidence: high for source content, layout and motion not verified.
- Pentagram, https://www.pentagram.com/work: Philharmonia and Poetry Foundation retain client-specific identity within a shared work index. Principle: shared navigation need not flatten individual identity. Adaptation: retain all four original project marks and colors. Confidence: high for source content, visual behavior unverified.

Implementation candidates: src/components/work/WorkIndex.module.css, src/components/work/WorkDemo.module.css; local markup only if needed for meaningful grouping. Avoid changing shared frame controls globally. Acceptance: all four projects remain selectable by current input methods, recordings retain correct framing, CTA remains visible and operable, no overlap at desktop/tablet/phone sizes, reduced motion and focus states preserved. Browser before/after critique, relevant lint/type/build/navigation checks remain pending direction approval.

### Approved implementation and verification — 2026-11-27

User approved the direction with “go ahead.” Applied the polish to all four Work-index project presentations through their shared components. Case-study interiors retain their current design.

- Spacing: removed the summary's negative margin, set the desktop content gap to 16px and the logo-to-copy gap to 24px. Shifted the desktop wordmark centre from 45% to 39% in both CSS and the actual WebGL placement. On phones under 640px tall, both now use 20% rather than 28%, with 12px gaps and 13px body text; this fixes a browser-observed clipped CTA at 320×568.
- Color: retained the established lake palette; metadata uses the existing secondary text role. Preview depth now uses a single neutral hairline rather than layered tinted shadows.
- Icons: retained the existing three-dot arrow as the one local action glyph; no new icon set or decorative icons added.
- Copy: preserved every project description, role, category, title and destination. Sentence casing comes from removing local uppercase styling rather than rewriting source content.
- Type: kept the existing fonts; role metadata is 13px regular body type, and the CTA is 14px sentence case. Shared site-frame typography is unchanged.
- Layout: increased browser preview allocation from four columns/56svh to five columns/64svh, capped by available width. Increased desktop phone-recording height from 34svh to 42svh and centred it within the same preview allocation. A two-column index at short desktop heights keeps navigation clear of the preview.
- Details: replaced the project-local dashed FrameButton with a Next Link, quiet underline and existing dot arrow. It retains the accessible project name, return-memory handler and a visible 2px keyboard focus outline. Other FrameButton consumers remain unchanged.
- Visuals: retained the exact real media, logos, crop metadata and lake; removed the preview's synthetic glass sheen. No generated image or prompt was needed.
- Motion: shortened copy arrival to 450ms with the existing interface easing, retained the established logo/dust project transition, and explicitly disabled the preview's fade animation under reduced motion. Reduced motion was checked in code, not browser emulation.

Actual browser critique and checks: desktop 1278×613 and 1440×900, tablet 820×1180, phone 390×844, small phone 375×667 and compact phone 320×568. Selected all four projects using their existing controls; used ArrowDown to verify Kairo-to-Quill wraparound. Opened Kairo through the new CTA and returned using To index, preserving Kairo selection. Keyboard Tab reached the CTA and its computed outline was solid. At 320×568 the corrected CTA ends at y=504, above the y≈530 project controls. Checked browser console errors after study navigation: none captured. Reset temporary viewport override.

Production build (including TypeScript), standalone typecheck, changed-source ESLint, Prettier, whitespace check and all 16 existing navigation tests passed. No new dependencies. No publication or deployment performed. Touch swipe, live reduced-motion emulation and a full replay of the entry journey were not tested in this pass; their behavior code was preserved, apart from matching the wordmark's final position.

Evidence: [Quill desktop and keyboard focus](verification/unslop-2026-11-27/quill-desktop.jpg), [Kairo desktop](verification/unslop-2026-11-27/kairo-desktop.jpg), [Kairo mobile](verification/unslop-2026-11-27/kairo-mobile.jpg), [Quill tablet](verification/unslop-2026-11-27/quill-tablet.jpg), [375px phone](verification/unslop-2026-11-27/quill-small-phone.jpg), [corrected compact phone](verification/unslop-2026-11-27/quill-compact-phone.jpg). Survue's saved screenshot predates its final phone-centering adjustment; Forma's saved screenshot includes a transition, so neither is claimed as final-state evidence.

### 2026-11-27 — Align footer profile links

User requested LinkedIn and GitHub on one line with the other footer items. Changed the profile list to a horizontal flex row with a 24px gap. On tablets, moved that row to column three and retained email in column eight so both share the footer baseline without colliding with the sound control. Phone navigation remains in its existing menu. Formatting and whitespace checks passed.

## 2026-11-27 — Anna Deemol project-banner reference

User supplied https://www.annadeemol.com/ and asked to inspect its interactive project banners. Inspected the actual homepage in Chrome, scrolled from Koddi Katalyst into Piggy, observed playback, and read rendered DOM/CSS. This is reference research only; no new interface change is authorized or implemented in this entry.

Verified observations (high confidence): project metadata sits in a narrow left column beside large, project-specific visual banners; the Koddi and Piggy banners are autoplaying, looping video elements without interactive playback controls. Videos outside the visible area were paused in the inspected state. The site's own style.css reveals thumbnail descriptions on gallery-row hover. Koddi's reel shows design-system palettes and product screens; Piggy's reel combines expense/event content with colorful imagery. This creates a distinct visual story for each project while the surrounding navigation and typography remain restrained. The source footer says ©2024; publication/launch dates of the specific work were not verified. No mobile behavior or underlying playback-controller implementation was verified.

Mapping to this portfolio: keep the lake and wordmarks, but compose each preview as a short, legible project story. Quill can demonstrate import → errors → corrected contacts; Survue can show clear road → approaching car → alert; Forma can show class discovery → booking → reservation; Kairo can show a visitor request → changed workflow. These are adaptations of existing project content, not new feature claims. Optional actual pointer/tap interactions would be a separate implementation choice, since the inspected reference banners' dominant motion comes from video reels. Preserve keyboard access, touch affordances and static reduced-motion posters when implementing any future version.

## 2026-11-27 — Correction: autoplaying project films, original layout

User rejected the added interactive cards and clarified that Anna's banners behave like movies: they play themselves. Restored WorkDemo.tsx, WorkDemo.module.css, WorkIndex.tsx and WorkIndex.module.css exactly to the approved shipped commit. No new headings, colored UI panels, step controls, hover-to-select behavior or changed layout remain. The aligned footer stays intact.

Reference: https://www.annadeemol.com/, inspected again in the browser on 2026-11-27. Koddi's banner occupies 916.5×516.4px at a 1278px viewport, with narrow metadata alongside it. Its video plays without controls and moves from palette imagery into product compositions. Piggy similarly uses an authored video. The relevant principle is continuous edited motion within the footage, with a quiet outer page. Publication and launch dates are unknown.

### Work index: five weaknesses and fixes for this correction

1. The rejected attempt required viewers to operate slides. Removed that code completely; the existing muted, looping WorkDemo player remains in use.
2. Extra headlines and colored interface panels competed with the portfolio. Restored the approved layout and all shared styles byte-for-byte; visual changes now live only in media files.
3. Unedited walkthroughs contain long pauses. Made approximately 11–12 second silent cuts from the actual Quill, Forma and Kairo footage. Quill's last shot uses the real import-result screen.
4. A lone portrait recording does not fill a landscape film banner. Composed three simultaneous moments of Survue's actual prototype into one landscape movie, retaining the recorded device shapes. It plays as one MP4, with no page controls.
5. Replacing study footage would remove useful detail. Kept every original recording and case-study source unchanged; only homepage media selection points to separate banner-film.mp4 files with matching posters. Reduced-motion visitors keep the existing static-poster behavior.

Direction: retain the portfolio's current atmosphere and framing; edit the work as short silent films. Scope: homepage media mapping, four films and posters, a reproducible FFmpeg preparation script. No additional frontend dependency. The failed interactive-story experiment was discarded and was never shipped.

Verification for the film correction: production build (including TypeScript), changed-source ESLint, formatting and whitespace checks passed. FFprobe confirms four valid 1280×720 H.264 films, no audio streams, durations 11.0 / 12.0 / 11.92 / 11.96 seconds, approximately 2.32 MiB combined. Matching poster files exist. Git diff confirms the four original WorkIndex/WorkDemo source and CSS files exactly match HEAD; only homepage media selection changes. The player retains muted, loop, playsInline and its existing automatic play-on-arrival behavior, with no controls.

The browser loaded the restored project page with its original navigation and no slide controls. Subsequent playback-time/screenshot checks stalled; native computer fallback reported unavailable permissions. Therefore automatic playback of the new clips was not verified end-to-end in this pass. No publication or commit was performed. Standalone films can be inspected directly in public/media/projects/*/banner-film.mp4. The earlier interactive-story screenshots document a discarded attempt and do not represent the final correction.

## 2026-11-27 — Koddi Katalyst: precise motion reference, no site changes

User again clarified that the prior result misses Koddi specifically. Inspected the public source film directly after the browser connection timed out: https://www.annadeemol.com/Images/katalyst/koddi_katalyst_launch.mp4. FFprobe reports 1920×1080 and 39.23 seconds. Examined sampled frames spanning the entire sequence; source and temporary analysis frames remain in /private/tmp only. No proprietary reference assets were added to the project.

This is an authored motion-design showcase. Approximately 0–5s: oversized outlined typography with vector editing handles leads into brand-color and logo treatment. 5–10s: the blue palette expands, then pill geometry appears with construction guides. 10–15s: status-pill treatment leads into an enlarged chart and product card. 15–22s: cards compose into a row, colored flow bands become a complete Sankey chart. 22–26s: detailed UI components fill the canvas in an angled moving composition. 26–30s: an oversized prompt and icon cards isolate product details. 30–35s: complete interface screens appear in perspective and a login composition resolves to the logo. 35–39s: brand end card and closing copy. Times are approximate because the sequence was sampled at two-second intervals; continuous easing was not measured.

Correction to the previous approach: autoplay is only the delivery mechanism. The important treatment is authored choreography of individual vector/type/UI components, macro-to-product scale changes, construction/reveal transitions, and varied scene composition. Shortening screen recordings does not produce that result. The newly generated homepage film cuts remain local and unapproved; do not describe them as matching this reference. A future implementation should first build one original project-specific motion study from real assets, then receive visual direction before rolling out to all projects. Current turn changes only these research notes.

## 2026-11-27 — Quill authored motion study (isolated review)

User authorized the corrected Koddi interpretation. Created an isolated Remotion 4.0.547 project at design/quill-motion-study; the portfolio source and root dependency manifest are unchanged. Restored the homepage to its shipped media selection and removed the rejected recording-cut experiment. The study has not been exported for production or installed as a homepage banner.

Direction: the existing Quill wordmark, plum/paper/olive palette and real contact-import concepts. A 22-second, 1920×1080, 30 fps authored timeline: wordmark → rearranging cells → validating a date → field-to-interface assembly → real import result → wordmark. This is original choreography informed by the macro-to-component-to-product principle in the Koddi reference, not a copy of its scenes or branding.

### Motion-study weaknesses and fixes

1. Prior cuts only accelerated footage. This study has no screen-recording footage; cells, field content, messages, buttons and interface assembly animate separately from deterministic frame values.
2. Earlier interactive cards required operating steps. This is a continuous timeline with no input-driven story branches. Studio controls are authoring tools, not planned website controls.
3. An initial screenshot pullback reintroduced the original invalid field after the correction. Replaced that shot with a source-controlled review-table reconstruction: the corrected field moves into its exact row and the interface appears around it.
4. A large floating field initially landed 32px off its target. Corrected the target x-coordinate to 930 composition pixels; checked its final position and an in-flight frame in Studio.
5. Default preview playback did not advance when started without a browser gesture. Started through Studio's native Play control and confirmed independent frame advancement (5 → 212) with looping enabled and no error overlay. No production autoplay claim is made from this Studio check.

Main shots and message layers are editable in Studio. Repeated cells and the reconstructed review table are controlled as authored film fixtures, not separate editable timeline items; this is documented in the study README. The date correction uses the real helper's valid-format example. Result counts (5 added, 1 merged, 3 warnings) and the result screenshot come from existing project content.

Verification: isolated ESLint/TypeScript and portfolio TypeScript passed; preview error getter returned null. Visually checked wordmark, contact rows, corrected date, interface assembly and result scene at keyframes. Live preview runs at http://localhost:3001/QuillMotion and is retained for review. This is a direction study, not a claim of final motion fidelity or an approval to roll out to the remaining projects.

## 2026-11-27 — Install the Quill motion in the Work-index banner

User explicitly identified the small preview before entering a case study and required existing case-study content to remain unchanged. They then requested colors matching the main Work-page theme. Scope is Quill's homepage preview only; other projects and all case-study interiors retain their existing media.

### Integration: five weaknesses and fixes

1. Shared case-study-derived media selection risked replacing the study itself. Added a Quill-only override in src/app/(world)/page.tsx; the registry and /work/[slug] remain untouched. A registry read confirms the study still opens with /media/projects/quill-and-pigeon/import-review.mp4.
2. The authoring preview cannot be embedded as the banner. Exported the approved complete 22-second composition as a static H.264 MP4, 1280×720, without audio; no Remotion runtime was added to the website.
3. An authoring canvas needs correct preview geometry. Supplied the exact 1280×720 dimensions and zero crop to the existing WorkDemo component, retaining its frame, placement, transitions, playhead and link behavior. No shared layout or component stylesheet changed.
4. Paper/olive full-frame scenes contrasted with the night setting. Re-themed authored animation surfaces from the existing src/styles/tokens.css: #100b18 background, #191126 surfaces, #f3f3f5 primary text, #aaaab3 metadata, #b793d2 lavender accents. Botanical green and muted rose retain validation meaning. The actual result screenshot keeps its original product colors; case-study assets were not recolored.
5. Motion and loading need a still alternative. Added a matching poster captured from the rendered themed film. Existing prefers-reduced-motion behavior, muted looping playback, playsInline and control-free presentation remain unchanged.

Source remains design/quill-motion-study; delivered media is public/media/projects/quill-and-pigeon/work-motion.mp4 with public/images/projects/quill-and-pigeon/work-motion-poster.jpg. Final MP4: 22.0 seconds, approximately 738 KiB, progressive download enabled. The movie is the full approved motion study rather than the earlier rejected accelerated screen recordings.

Checks: production build including TypeScript and changed-source ESLint passed. The themed Remotion source passes its own lint and TypeScript. Whitespace checks passed. Browser verified muted=true, loop=true, controls=false, paused=false and advancing/looping playback in the existing Work frame at 1280×720; a 390×844 check kept the preview above the CTA (video ended near y=614; CTA y=736–780). Entered the original case-study route successfully and returned to the Work page. Final color screenshots and remaining verification notes follow. No publication requested or performed.

Final color verification: the new themed file played automatically on desktop and phone with controls absent. Captured [desktop](verification/quill-banner-integration-2026-11-27/desktop-themed.jpg) and [phone](verification/quill-banner-integration-2026-11-27/mobile-themed.jpg) views. The phone capture shows the enlarged corrected-date field and import action legibly inside the existing preview. No captured browser errors. Reset the temporary viewport and retained the local Work preview for the user. Final formatting and whitespace checks passed. Original case-study sources remain unchanged.

## 2026-11-27 — Work banner films: Quill rebuilt, storyboards for the rest

User asked for storyboards of every Work-index banner film and a finished Quill & Pigeon. New Remotion project at design/work-films (Codex's design/quill-motion-study stays as it was). Storyboard page: design/work-films/storyboard/index.html (launch.json "work-films-board", :4470).

Quill problems fixed against Codex's 22 s cut: Arial instead of the site's PP Frama; canvas mostly empty with the table pinned top-left; a dead empty frame at 2 s; type unreadable at the 533 px banner; flat, no camera; a white light-mode result screenshot on the night page. The rebuild is 14 s, one continuous camera over one contact table: wordmark → dive through the ampersand → the uploaded file → cells pour into a tilted table → push into Mia's unreadable birthday (rose, the app's own message) → digits roll to 06-12-1985, check draws → pull back to the review → Import 6 Contacts grows into the result (5 added, 1 merged, 3 warnings; Dan saved, Mia merged — real result copy) → card folds to an ink line that opens on the wordmark. First and last frames match, so the loop has no seam.

Delivered: public/media/projects/quill-and-pigeon/work-motion.mp4 (1280×720 H.264, no audio, faststart, 14.0 s, 1.1 MB) and work-motion-poster.jpg (frame 228, the accepted date). No site code changed beyond Codex's existing Quill override. Verified in the browser at 1440×900: autoplay, muted, loop, no console errors; the macro date and result counts are legible inside the banner.

Storyboards (styleframes only, nothing exported): Survue — chevron → green lanes → amber car with the app's alert line → red, risk 2 → three real detection screens → wordmark. Forma — arch → week with Mon 9 → class cards, Yoga Flow lifts → confirm sheet, 200 − 40 = 160 → real phone + tablet → wordmark. Kairo — wordmark → "Now, make it yours." prompt types → Dentist / Recruiter / Conservator → refine to "(60 min)" → real refined demo on its snowy page → wordmark. Each film gets a dark field tinted to its own accent. Awaiting the user's verdict before animating them.

### 2026-11-27 — Survue, Forma and Kairo films animated and installed

User approved the storyboards ("Animate all three") and said not to touch case studies — only the Work-index preview. design/work-films now has Survue, Forma and Kairo compositions (14 s each, loop on their wordmarks). Each opens by diving from the logo into its mark (chevron / arch) or lifting the wordmark away, so the first motion grows out of the loop frame.

src/app/(world)/page.tsx: the single Quill override became a BANNER_FILMS map (slug → title) for all four; src/poster paths follow /media/projects/<slug>/work-motion.mp4 and /images/projects/<slug>/work-motion-poster.jpg. Project records, case-study routes and their media are unchanged.

Posters are frame 0 (the wordmark), not a mid-film moment: WorkDemo gathers its dust into the poster and then plays from frame 0, so any other poster jumps when playback starts (seen on Forma with a frame-296 poster). Reduced motion holds the wordmark.

The films' TypeScript sits inside the site's tsconfig include, so it must pass the site's stricter settings (noUncheckedIndexedAccess): timing tables are `as const`, array reads asserted. Site `tsc --noEmit` and the films' own tsc + eslint pass.

Verified at 1440×900 and 390×844: each film loads after the dust arrival, plays muted and looping, no console errors. Sizes 0.72–1.14 MB each. Not committed.

### 2026-11-27 — Survue banner film, second pass
- Feedback: "the cyclist looks awful." The old glyph was a loose stroke sketch that read as scissors. Now the cyclist and car are redrawn line for line from the app's own foundation icons (`foundations/cyclist.png`, `vehicle.png`) and checked side by side at full resolution.
- The first cut had the story backwards: the rider sat at the bottom with the car arriving from the top, which reads as head-on. The app puts the cyclist at the top with the car coming up from behind. The film now uses the app's own layout: flat, straight lanes, the alert line under the lanes, and the risk card copied from the app.
- The road is laid out in the app's screen coordinates (×1.6), so the pull-back lands exactly on `detection-level-two.png`. That gives a match cut instead of a messy crossfade. Start the crossfade only after the camera has settled, or you get double vision.
- The chevron's two arms swing upright into the lanes, which replaces the scaled-up chevron "blob". Hold the red until the swing is nearly done: an RGB blend from red to green passes through a muddy salmon.
- Rule: when a film shows a product's own icons or screens, trace them from the product's assets. Never draw them from memory.

### 2026-11-27 — Work index text hierarchy
- Ask: "make it easy to scan." The role line and the summary were the same grey at nearly the same size, and the role came first, so neither read as the point.
- Order is now logo → summary → role label → "View case study".
  - The summary is the one bright sentence: text-primary, 18px desktop / 16px stacked.
  - The role and category are a frame label: JetBrains Mono 700, 10.5px, uppercase, dim. It is the same voice as INDEX / AVAILABLE, so it reads as metadata.
- The summary carries the `aria-live` announcement now (with the hidden project title), since it is first in the DOM.
- Removing the playhead had left its 0.75rem + 1px allowance in the demo's `bottom` (and in the entry-stack calc). Both are gone, so the screen meets the same line as before.
- Boards are in design/work-hierarchy-2026-11-27. It was prototyped as an injected CSS layer first and approved before code.
- Header pass (approved after boards): the shown project in the index gets the side nav's three dots (`.itemDots`, same size and margin as `.navDots`). The availability label now reads "Open to roles · 2026" and is dimmed to INDEX's colour.
  - Pitfall: `.wordmark, .role, .label, .availability` share one rule. Colour belongs on the `.availability`-only rule, or the role dims too.
  - The longer label collided with a case study's "To index" at 1152px. It now hides there below 87.5rem (1400px), where about 30px stays clear.

### 2026-11-27 — Intro: one way in
- Feedback: the intro buttons "are not user friendly". The dashed button and the grey "Enter without sound" caps sat on the brightest, busiest part of the scene, the stone path. Two equal-looking options ("why duplicate style?") also made people choose before they could enter.
- Now there is one setting and one action. "SOUND On / Off" is in the frame's mono voice, with the chosen option white and underlined; it starts On, and On is disabled where the browser has no sound. "Enter" is styled as the Work index's "View case study" (Frama, hairline underline, dot arrow), full width on phones. A bottom gradient darkens the path under them.
- Its accessible name is "Enter with sound" or "Enter without sound", following the switch. The switch is a `role=group` of `aria-pressed` buttons.
- Rejected on the way: (v1) keeping both buttons with a fill and an underline, and (v2) both as matching CTAs. Boards are in design/intro-buttons-2026-11-27.

## 2026-11-30 — Junior-to-mid-level case-study benchmark

Scope: requested assessment, not a redesign. Read the four featured project records and inspected their local browser presentations at 1280×720, including Forma's annotated comparison and Survue's warning-state explorer. Sampled Kairo at 390×844. No production analytics, research notes, participant records, or client confirmation were supplied; authored results remain portfolio claims. No product code or case-study copy changed.

### Research ledger and comparison limits

All sources observed 2026-11-30. Page publication dates are unknown unless stated. These are selected public examples, not a ranked or representative sample of top-company hires. Compare the career stage of the work, not the author's current seniority. Older projects are used for narrative structure rather than current visual trends. Source confidence is high for what the author publicly describes, not independent verification of employment or results.

| Reference | Project date | Evidence and use |
| --- | --- | --- |
| [Zining Ye: AzureML Annotation](https://zining.design/case-study-azureml-annotation-medium.html) | 2021 | Early Microsoft work; one-month scope, Aether usage as research input, competing entry/editing/display models, choice rationale and feedback limitations. Strongest decision-making comparison. Current bio includes both Designer 2 and lead responsibilities, so this is explicitly an early-project reference, not a claim about present level. |
| [Zining Ye: AzureML design sprint](https://zining.design/case-study-azureml-design-sprint-medium.html) | 2022 | Six-week cross-functional sprint; explicit role, selection criteria and role-specific feedback. Useful for collaboration and convergence, not proof that proposal counts measure quality. |
| [Davis Wanless: Amazon Prime Video internship](https://www.daviswanless.ca/amazon-internship) | 2016; author reports November launch | Intern-stage ownership, PM/engineering reviews, device constraints, three-day user test and handoff. Useful comparison for showing team contributions and delivery. Current product availability not verified. |
| [Yilin Xue: Google internship](https://xueyilin.github.io/google-intern.html) | June–November 2017 | NDA-limited overview; describes research, feedback-led second version and launch involvement. Supports concise role/context and feedback narrative, not a detailed visual or research-quality comparison. |
| [Ziqi Yang: Microsoft internship](https://ziqis-portfolio.webflow.io/work/microsoft) | May–August 2022 | Clearly labels intern role, mentor, team, timeframe and outputs; NDA limits public depth. Not treated as an exceptional full case-study benchmark merely because of the employer. |
| [Work & Co](https://work.co/work/) | Dates unknown | Rechecked official index: Canada Goose, Pfizer and JW Anderson have concise product introductions. Presentation reference only; not an individual junior-level comparator. |
| [Clay](https://clay.global/work) | Dates unknown | Rechecked Slack interactive demo, Discover mobile innovation and Google Jacquard connected experience descriptions. Relevant to demo clarity and hardware/app framing. Index text only; interaction not verified. |
| [Metalab](https://www.metalab.com/work) | Dates unknown | Rechecked Midjourney and Suno descriptions, service labels and indexed imagery descriptions. Relevant to explaining AI products in plain language. Index text only; motion not verified. |

No claim that agency work is recent or that these designers are currently junior. Agency work is a secondary presentation reference; individual early-career projects determine the professional storytelling comparison. Benchmark websites were read through web extraction, not subjected to responsive visual audits.

### Rubric and assessment

Scores are editorial judgments, not hiring probabilities or measured percentiles. Evaluate problem framing, decision rationale/alternatives, research and validation, ownership/collaboration, outcomes, and readable presentation. A 7 means a convincing junior case study with material evidence gaps; 8 means strong and approaching mid-level credibility; 9 requires unusually clear, supported decisions and learning. Scores are approximate holistic assessments rather than calculated averages.

| Study | Score / 10 | Strongest evidence | Limiting evidence |
| --- | --- | --- | --- |
| Quill & Pigeon | 8 | Shipped feature; upload/review distinction, inline correction, preservation of existing data, browser/server validation | Research method, alternatives, collaborator decisions and beta-result denominator are not explained |
| Forma | 7.5 | Five interviews and five usability participants, stated overlap, task-specific findings, before/after corrections | Revised designs not retested; limited evidence of studio business constraints |
| Survue | 7 | Real hardware/app constraints, three warning concepts, stable layout, multimodal alerts, collaboration with engineers | No rider testing or evidence that final warning communicates risk better |
| Kairo | 6.5 as product-design evidence; about 8 for demonstrated design-engineering scope | Working generated/refined flow, constrained capabilities, code-owned behavior, explicit demo boundary | Only creator-tested; desirability and superiority to a standard demo unvalidated |

Overall assessment: approximately 7/10 against selected strong early-career top-company work. Strong junior evidence, uneven mid-level evidence. Do not conflate executable scope with proven usefulness. Portfolio shell art direction does not substitute for the quality of the product UI or evidence.

### Five prioritized weaknesses and proposed fixes per study

**Quill & Pigeon**
1. Beta statement gives audience size without methodology. Explain whether 100 were invited, active, or observed import users; record task and observation method.
2. No baseline for manual entry or import completion. Add available completion, help-request or time data with a period and denominator; state when unavailable.
3. Claims research ownership without showing research. Include one actual finding and its source, linked to the review or merge decision.
4. Few rejected alternatives. Explain inline repair versus rejecting a file, and auto-overwrite versus explicit replacement, using actual project history.
5. Broad ownership leaves collaboration unclear. State who set the 100-contact limit, reviewed merge rules and approved launch; distinguish feature dates from the full internship if they differ.

**Forma**
1. Improvements have no follow-up evidence. Retest revised tasks with new participants and report what still fails.
2. Findings live mainly in prose. Add a compact task/finding/change/result table using the existing five-person study; report counts rather than generalized percentages.
3. Recruitment convenience narrows applicability. Make membership model and participant relevance easy to scan; acknowledge friends/family recruitment.
4. Studio-side rules are underexplained. Document the actual prototype's cancellation window, credits, full-class and balance rules; identify assumptions explicitly.
5. Generic opening undersells the learning. Lead with the booking/refund comprehension problem and three evidence-led corrections while retaining certificate/prototype context.

**Survue**
1. Central glance-comprehension assumption is untested. Evaluate warning comprehension in a controlled simulation and document method and limitations.
2. Concept progression is designer rationale without external evidence. Identify founder/engineering feedback if it exists and explain selection criteria for distance, risk number and road view.
3. Hardware uncertainty is missing from the story. Show actual supported disconnect, stale detection, battery and multiple-vehicle behavior; do not invent implemented states.
4. Team ownership needs a concrete example. Explain one documented design/engineering compromise and what the two engineering interns owned.
5. Built status does not establish rider benefit. Separate delivered app scope, known distribution/release status and unmeasured rider outcomes in the outcome section.

**Kairo**
1. The target user's problem remains a hypothesis. Observe prospective demo visitors and define which audience would benefit.
2. No comparison with a standard tour. Test comprehension and task success against one; report sample and results without implying conversion impact.
3. Architecture claim lacks visible failure examples. Show unsupported requests, invalid output, latency and recovery behavior that the app actually handles.
4. Claims of retaining context need precise boundaries. Distinguish retained scenario specification from reset booking selections and show both in a before/after example.
5. Published screenshots must match the narrated scenario. The browser refinement frame shows dentist/trial-consultation context alongside piano-lesson text; capture one consistent, traceable sequence before using it as evidence.

### Five weaknesses and proposed fixes: shared case-study presentation

1. The horizontal reel takes sequential exploration to find proof. Offer an immediate summary of problem, own contribution, key decision, status and strongest result.
2. Essential reasoning is behind Design details controls. Surface the most consequential rationale next to its screen; keep extended explanation optional.
3. Text and evidence occupy separate reel items. Keep one decisive annotated example readable together in the default flow.
4. Compact screen content requires opening/zooming. Promote relevant crops or larger evidence views while preserving full-screen access.
5. Sparse mobile opening delays product evidence in the Kairo sample. Bring one product visual or key finding into the opening reading sequence; verify the settled phone experience before changing layout.

### Reference matrix and proposed direction

AzureML alternatives → add actual rejected options and selection criteria to Quill/Survue. Amazon collaboration → show one specific partner decision and handoff per real project. Google's feedback-led second version → complete Forma's retest and report learning. Clay's Slack demo framing → distinguish Kairo's working demonstration from evidence of user benefit. Agency introductions → make problem and contribution quickly understandable without mimicking their branding.

Possible directions: (1) evidence-first summary plus existing reel, (2) linear editorial reader with optional screen explorers, (3) engineering-led demonstration with measured task evidence. Recommend direction 1 for a small future improvement that preserves the authored site. Keep existing brand, media and navigation; use current type/color tokens and existing accessible controls. No replacement design system or implementation is needed for this rating request.

Acceptance criteria for future authorized work: claims have method/source/limits; contribution is distinct from team output; each key decision has visible evidence; revised and measured results remain distinct; desktop and mobile reading have settled-state visual checks. Current review opened all four desktop studies, exercised Forma and Survue evidence controls, sampled mobile Kairo and reset viewport afterward. It was not a full accessibility/performance audit. No build/tests run because no application code changed.

### 2026-11-30 — Quill & Pigeon first implementation pass

Authorization: user selected Quill & Pigeon for the first update. Scope is the authored story, using existing components, original media, olive palette, navigation, and screen explorers. No shared layout, animation, or other case-study changes.

Plan: update `src/content/projects/records/quill-and-pigeon.project.ts`; surface existing ownership, scope, decision rationale, alternative and tradeoff in default summaries; retain detailed explanations and evidence controls. Keep story/stage IDs for deep links. Check content validation, TypeScript, formatting, lint and desktop/phone browser reading. Risk: the beta claim is underspecified, and an older asset-map note contradicts the current project record's scope/outcome statements. Do not invent a method or collaborator to fill this gap. Ask the owner while completing independent editing.

References: rechecked [AzureML Annotation](https://zining.design/case-study-azureml-annotation-medium.html) and [Clay's work index](https://clay.global/work) on 2026-11-30; publication dates unknown. AzureML's 2021 project supports exposing actual alternatives and criteria; Clay's Slack demo description supports clear demonstration framing. Text observations only, no new claims about motion or recency. Work & Co and Metalab observations in the same-day benchmark ledger remain relevant to this same project. No reference styling copied.

Directions considered: (1) refine authored summaries within the existing reel, (2) add a new overview component, (3) replace the reel with a linear reader. Selected 1 to make a small reviewable first pass with no cross-project behavior changes. Existing typography, layout rules, colors and component states remain the design specification.

Five weaknesses and changes for the case-study page:
1. Opening described functionality without a concise delivery signal. Lead now gives authored ownership, 100-contact capacity, review checkpoint and 2025 shipment; overview summarizes problem, decision and delivery.
2. Dates could read as feature duration. Timeline now explicitly labels January–August as the internship.
3. Review alternative and cost were hidden. Default summary/bullets now explain keeping all rows together, uncertainty about skipped rows and the added review step for clean files. These facts were already in `considered` and `tradeoff`; no new historical alternative added.
4. Validation and existing-contact summaries repeated functionality. They now state the choices, distinguishing blocking errors from warnings, preserving corrections, and requiring an explicit address replacement choice. Original screenshots and annotated field guidance retained.
5. Outcome headline described a completion screen. It now identifies shipment and the next measurement question. Existing beta claim retained verbatim pending owner's clarification; it has not been converted to a completion rate, adoption figure or time-saving result.

Verification: local route loaded successfully. Inspected desktop opening and the revised review section at 1280×720; opened and closed Design details and confirmed the original considered/tradeoff text. At 390×844, inspected the settled review card and its screen, the validation card, and annotated screen explorer; exercised Next decision and closed the explorer. Text and controls fit in the inspected sections. Cover resize capture included a transition and is not a settled-state motion assessment. Viewport reset. Content validation and TypeScript passed; targeted formatting corrected. No new tests added for a content-only update. Full performance/accessibility audit and production build are outside this narrow verification.

Remaining factual work: what 100 beta users means, how help-free importing was observed, research sources, collaborator roles and launch approval. A concise question was sent to the owner during work. No findings, participant quotes or business metrics fabricated. This pass improves the account of existing evidence; it does not make the unmeasured result a proven usability improvement.

### 2026-11-30 — Forma implementation plan

User authorized the next case-study update. Target: `src/content/projects/records/forma.project.ts`, retaining all original screens, video, sage/teal palette, reader/explorer behavior and story/stage IDs. No changes to the prototype product or other studies. The important reviewer journey is finding the original observation, seeing the resulting design change, and understanding its validation status.

Reference: rechecked [Zining Ye's AzureML Annotation](https://zining.design/case-study-azureml-annotation-medium.html) on 2026-11-30; project dated 2021, publication date unknown. Text evidence explicitly connects observations to design choices and feedback to limitations. Confidence high for the published account, no independent research verification. Same-day agency ledger above remains the presentation reference for this continuing portfolio project. Adapt the clarity of evidence, not the visual identity.

Five weaknesses and planned fixes:
1. Generic opening describes a fitness app. Lead with testing, the three points of confusion and authored changes; label the revised prototype as not yet retested.
2. Participant context and method require opening details. Surface five-person task testing and the two-person overlap with interviews; retain recruitment limitations and full method.
3. Booking/cancellation summaries state a finding but do not consistently pair change and status. Use finding → change → not-yet-retested summaries beside existing comparisons; retain exact counts rather than imply population percentages.
4. Membership story does not immediately explain the navigation decision. State that the design retained Profile details while adding a dashboard route; show the existing desktop and phone evidence. No original before-membership screenshot is available, so do not fabricate a before/after pair.
5. Ending repeats the features. Separate what was changed from whether it helped; define the follow-up tasks as planned work rather than completed research.

Directions considered: content refinement in the current reel, a new findings matrix component, or a new linear reader. Select content refinement for consistency with the approved Quill pass and minimal shared risk. Reuse current typography, spacing, color tokens, comparison/annotation controls and mobile stack. Preserve detailed original research context. Acceptance: visible participant counts and revision status; no invented quotes, tests or results; comparisons and details still work; readable desktop/mobile sections; content, types, lint and formatting pass. Verification results follow after implementation.

Implementation: opening now identifies the testing-led revisions and shows original counts (3/5 balance, 2/5 cancellation, 3/5 membership). The facts list labels the prototype revised and not yet retested. Research summary exposes convenience recruitment; testing summary identifies the two participants who also took part in interviews. Each revision now pairs its observation with the authored change and validation status. The outcome distinguishes delivered revisions from evidence of effectiveness, with a proposed three-person follow-up.

Browser critique found a factual presentation mismatch worth correcting: `confirm-before.png` already shows “Left after booking” and 160. The original prose implied participants had to calculate the result themselves and that the revision introduced it. The new prose acknowledges that the information was present, describes hierarchy/reading order as the designer's interpretation, and accurately identifies reordering and relabeling as the changes. Updated the third annotation accordingly. The cancellation description now identifies the added confirmation step and its explicit refund action. No original image edited or new historical result asserted.

Verification: used the existing local dev server on port 3000; a second attempted server correctly declined to start because the project was already running. Inspected desktop cover and booking card at 1280×720, booking Before/After and cancellation Before/After controls against their images. After the factual correction, inspected the booking card and full explanation at 390×844; both fit with readable controls. Checked membership desktop/phone screen switching in the mobile explorer and the outcome's full text. Reset the temporary viewport. A resize/hash transition displayed the previous-project boundary before the requested outcome detail opened; no shared navigation behavior changed in this content-only pass, and this is not a full navigation audit. Content validation, TypeScript, targeted ESLint and Prettier passed. No application build or new tests for this content-only change. Original media, IDs, navigation and other project records retained. New usability sessions have not been conducted; no improvement rate, quotes or business outcomes added.

### 2026-11-30 — Survue implementation plan

User authorized Survue next. Scope: `src/content/projects/records/survue.project.ts`, this ledger, and correction of the outdated asset-map note. Preserve current media, colors, navigation, existing story IDs and screen explorers. No product implementation, new detection states or measured rider outcomes.

Sources: rechecked [AzureML Annotation](https://zining.design/case-study-azureml-annotation-medium.html) and [Clay's official index](https://clay.global/work) on 2026-11-30. Publication dates unknown; AzureML project dated 2021. The former explains alternatives and choice criteria; the latter explicitly frames Google Jacquard as a connected wearable/mobile experience. Adapt decision clarity and connected-product context, not branding. Same-day Work & Co and Metalab observations remain secondary references for this continuing portfolio work; no new motion or launch-date claims. Primary local evidence is the current Survue record, original concept images and `docs/survue-asset-map.md`.

Five weaknesses and planned fixes:
1. Cover gives broad scope but omits the hard decision. Lead with communicating vehicle position and warning level; distinguish built scope from unmeasured rider understanding.
2. Concept rationale is not attached to the original screens. Add concise concept annotations grounded in the actual images. The distance concept already shows a vehicle, so do not claim it lacked position entirely. The owner confirmed there is no redesign; correct the outdated asset-map note and preserve the September–December 2024 timeline.
3. Concept progression can read as tested preference. Explain distance, numeric risk and road view as design rationale, with the limitations each addresses and a clear testing boundary.
4. Annotation language asserts glance readability and an exact recording trigger without evidence. Describe what the illustrated state shows, not a verified comprehension speed or detection threshold.
5. Outcome mixes delivery with effectiveness and vague teamwork. State authored design ownership and C# collaboration with two engineering interns; ask for a real feedback example without inventing one. Separate a proposed controlled comprehension test from delivered work.

Directions considered: refine existing summaries and add an explicit future-validation card; rebuild the comparison UI; replace the reel. Select the first to preserve the established reader while making rationale and evidence boundaries visible. Use existing dark warm palette, type scale, spacing, accessible dialogs and portrait screens. Acceptance: owner-confirmed project history, clearly scoped authorship, no invented research/thresholds, readable desktop/phone cards and functional state selectors; pass content validation, TypeScript, targeted lint and formatting. Verification to follow.

Implementation: lead and overview now identify design ownership, C# contribution, key interface choice and built status. Structure summary explains before/during/after ride separation. Three concept annotations explain what distance, numeric risk and road view emphasize. Existing final-state annotations no longer assert measured glance readability or a recording threshold. Outcome explains the founder presentation and development with two engineering interns; a separate future-validation story defines a proposed comparison, without reporting sessions or results.

Evidence corrections: direct inspection of the three local concept images showed that the distance concept already depicts the cyclist and car. Corrected the prior claim that distance did not show position. Owner explicitly confirmed there is no redesign; the September–December 2024 project timeline remains unchanged, and the contradictory asset-map note was corrected. Asset-map table updated to the actual current five stages/seven stories. A question about a real collaborator-driven decision remains optional; no feedback story was invented.

Verification: inspected the desktop opening and new concept explorer at 1280×720; switched Distance/Risk number/Road view and verified annotation text follows its screen. Inspected the mobile final-direction card and annotated warning explorer at 390×844; switched Green/Yellow/Red and confirmed the updated red-state note. Opened the proposed testing explanation, closed dialogs and reset viewport. Screen media, existing chapter/story IDs, palette and navigation retained. No complete motion, keyboard, performance or reduced-motion audit claimed for this content-only pass. Content validation and targeted formatting passed; TypeScript and lint results checked before delivery. No new tests or production build required for authored copy and annotations.

### 2026-11-30 — Shared introductions for the four featured studies

User authorized an About section for Quill & Pigeon, Forma, Survue and Kairo after reviewing the research. Preserve the existing stories, visuals, case colors, timeline facts and navigation. Survue is one 2024 project, with no redesign, as confirmed by the owner. Unknown collaborators and exact dates must not be fabricated.

Research ledger (observed 2026-11-30, publication dates unknown unless noted):
- [Dousan Miao, Google Satellite SOS](https://dousanmiao.com/satellite-sos): 2023–24 project, senior-level reference. Desktop inspection showed product explanation and contribution followed by labeled role, timeline, skills and team. Adapt connected-product context and attribution, not claimed scale or outcomes.
- [Zining Ye, AzureML Annotation](https://zining.design/case-study-azureml-annotation-medium.html): 2021 project. Inspected desktop and 390px phone layouts; explanation, highlights and role/team/timeline/platform rows. Adapt explicit labels; avoid pushing essential facts below a tall highlights stack.
- [Anuhya Kanukuntla, Google People Card](https://anuhyakanukuntla.design/hover-card-new): 2023–24 project. Visually inspected hero/overview and labeled metadata; explains the unfamiliar product before process. Adapt product definition, not the extended vertical density.
- [Alexa Prague, Meta internship](https://www.alexaprague.com/meta): 2023, ten-week internship. Read labels for team, role and timeline and visually inspected hero/summary. Useful early-career attribution example.
- [Santiago Rozo, Google Travel/Search](https://santirour.com/work/travel-x-search-stickersheet): January 2024. Text inspection: product, timeline, role and client assignment. Useful distinction between project brief and contribution; no visual claims.
- [Davis Wanless, Amazon internship](https://www.daviswanless.ca/amazon-internship): 2016 project, text inspection. Narrative ownership, team and platform scope; older storytelling reference, not current visual guidance.
- [Etsy's hiring guide](https://extfiles.etsy.com/CareersPage/ProductDesign.pdf), [Atlassian's design interview guide](https://www.atlassian.com/company/careers/resources/interviewing/design), and [NN/g portfolio research](https://www.nngroup.com/articles/ux-design-portfolios/) support project context, specific contribution, collaborators and timing. NN/g article published 2019-08-04; do not imply new hiring research. Primary public examples are not a ranked sample or evidence that a layout improves hiring results. Confidence high for inspected content, not independent verification of authors' outcomes.

Five weaknesses and planned fixes for the case-study introduction page type:
1. Generic Facts mixes unlabeled role, dates and status. Use explicit labels.
2. Recent leads emphasize decisions/findings before explaining the product. Author a product-purpose lead for each case.
3. Full project context sits behind Design details. Add an always-visible About the project section near the opening.
4. Job title and activity labels do not explain ownership. Add a concise My role paragraph; show known collaborators separately.
5. Context varies between studies and risks conflating certificate/prototype work with client delivery. Use one shared layout with authored project type and status, retaining actual limitations and dates.

Plan: add optional authored intro content to `CaseStudyInfo`, adapt it into a distinct reel About item after the opening product frame, render a reusable semantic section, add responsive editorial styles and populate all four records. Keep existing story cards and deep links. Labeled cover metadata gives quick orientation; the About item expands context and scope. No unknown team rows or invented feature durations.

Directions considered: expand the existing cover, add a shared About panel after the opening visual, or replace the entire reader. Select the shared panel to keep the cover spacious while making the full introduction accessible without a dialog. Desktop uses description/contribution beside labeled metadata; phones stack the same content. Reuse current font, palette and spacing tokens, restrained existing reveal and reduced-motion behavior; no new dependencies. Acceptance: four authored introductions, known facts only, no story/media loss, usable About anchors and screen explorers, desktop/phone fit, content/type/lint/format checks and production build.

Implementation: added optional `CaseStudyInfo.about` and a shared semantic About section, with a My role heading and definition-list metadata. Authored product-purpose summaries and contextual paragraphs for all four featured studies. Cover metadata now explicitly labels Role and Timeline for these studies. Kairo shows only the known year, 2026; Forma distinguishes design in 2023 from prototype/testing in 2026; Quill labels the internship period; Survue retains September–December 2024 and its known collaborators. Unknown teams are omitted. The adapter inserts About after the opening frame and preserves all authored process/highlight cards and existing media. Extended content validation to require nonempty summary/description/contribution when About is authored.

Verification: inspected all four About sections at 390×844, including scrolling through longer metadata; inspected all four desktop sections at 1280×800 or 1280×720. Confirmed Quill's full content fits the shorter laptop viewport, Survue's collaborators fit, and Forma's longer timeline wraps. About anchors worked on fresh loads; reloaded between viewport/route changes to inspect settled layouts. Exercised Forma's comparison dialog and Before control after the new section was inserted. Reset viewport. Adapter inspection confirmed frame → About → existing card order for each featured study; legacy records remain without an About item. TypeScript, content validation, targeted ESLint, formatting, diff checks and all 16 existing scroll/navigation tests passed. Production build passed with all 19 pages generated; it required network access for the site's existing Google font after the sandboxed attempt failed to fetch it. No font or dependency changes. No complete accessibility/performance audit claimed; existing colors, heading hierarchy and keyboard/dialog behavior retained. Work remains local until a push is requested.

### 2026-11-30 — Kairo evidence and narrative refinement plan

User authorized the next priority, Kairo. Scope: its case-study record, factual documentation, two exact frames extracted from the existing recording, and this ledger. Preserve the shared About section, existing video, blue palette and navigation. Read-only inspection of `/Users/marziasaidi/Projects/kairo` establishes implementation behavior; no source changes there, API calls, credential access or fabricated UI.

References rechecked 2026-11-30: [Clay's work index](https://clay.global/work), describing the Slack interactive demo, and [Zining Ye's AzureML Annotation](https://zining.design/case-study-azureml-annotation-medium.html), explaining alternatives and constraints. Dates unknown for Clay; AzureML project 2021, publication unknown. Use demonstration clarity and specific tradeoffs, not their assets. Same-day agency and introduction research above remains relevant to this continuing portfolio project.

Five weaknesses and planned fixes:
1. Broad audiences obscure the concrete example. Follow one piano teacher's request: 30-minute trial, student level and reminder, then 60 minutes with a 30-minute buffer. Retain broader audiences as possibilities, not research findings.
2. Dentist/piano visuals appear inconsistent. Source inspection shows `Landing.tsx` clears the main input after success and `ExperienceLab.tsx` then displays the dentist placeholder; the generated context remains piano. Explain the distinction. Add exact unmodified frames at 4s (typed piano request above default recorded example) and 8s (generated piano workflow) to show the actual transition rather than editing pixels to hide it.
3. Architecture describes features rather than choices. Explain the bounded product pack/spec/renderer split, one repair attempt, and fixed behavior in code. Treat pack accuracy as an authored reviewed source, not proof of all possible outputs.
4. Context retention is overstated. `GeneratedDemo.tsx` preserves the scenario context but calls `initialWorkflow` on successful refinement, resetting selections. Clearly distinguish these, and document the actual failed-refinement behavior: leave the current example and request intact.
5. Outcome implies usefulness without external testing. Keep end-to-end implementation separate from user benefit and propose a comparison with a standard tour. No new participants, conversion metrics, latency claims or screenshots of unobserved failures.

Directions considered: annotate and sequence existing real evidence; regenerate a demo; rebuild a prototype inside the portfolio. Select real evidence, with unchanged video and source-backed recovery explanation. Use current comparison/sequence/annotation components and existing tokens. Files: Kairo record, `docs/kairo-demo.md`, two new PNG frame assets and this ledger. Acceptance: scenario traceable through the real recording, accurate state-reset claims, clear untested status, no API use or external source mutation, readable desktop/mobile and working explorers; content/type/lint/format checks.

Implementation: added exact Request and Generated piano workflow frames to the strategy section and uses the generated frame as the existing video's poster. The walkthrough now follows the 30-minute piano trial through the 60-minute/30-minute-buffer revision and confirmation. Annotations identify the recorded starter, active scenario and cleared input placeholder. Architecture copy explains the bounded spec/renderer tradeoff, one repair attempt and application-owned state. Added a source-backed recovery story without a fabricated error screenshot. Refined context-versus-selection language and removed the outcome's incorrect claim that all visitor choices survive revision. Updated outcome and next-test criteria while preserving the shared About section and authored IDs.

Verification: inspected the strategy card and Request/Generated explorer at 1280×720, switched frames and moved through annotations. Inspected refinement and recovery cards at 390×844 and exercised the refinement explorer. First mobile critique found overlapping markers near the request and reset hint; moved the request marker to the update action and rechecked the three distinct markers. Next decision and Close controls worked; viewport reset. Content validation, TypeScript, targeted ESLint, Prettier and diff checks passed. The two frame assets are approximately 709KB and 847KB. No new user tests or API requests, no edit to the external Kairo source, no runtime failure reproduction, and no claim of measured product benefit. Build not repeated for this authored-content/asset change; the shared renderer's production build passed in the preceding introduction update. Changes remain local.

## Mobile layout and scroll audit — 2026-12-06

Scope: repair mobile collisions and scrolling while preserving the site's content, identity, project media, scene and navigation. Primary journey: choose a project, read its case study, inspect evidence, return to Work.

### Refreshed research ledger

Official sources checked 2026-12-06. Research below is text/documentation evidence; agency mobile gestures and performance were not measured. No launch date is inferred from a crawl date.

| Agency / project | Source | Publication / launch | Observation and adaptation | Confidence |
| --- | --- | --- | --- | --- |
| Work & Co / Canada Goose | [Launch](https://work.co/news/canada-goose-new-digital-flagship/) | 2026-11-06 / exact launch day unstated | Describes continuous discovery and progressive product detail. Preserve this site's story/evidence flow while repairing interruptions. | High for published claims; not independent usability evidence |
| Work & Co / JW Anderson | [Redesign](https://work.co/news/jw-andersons-digital-redesign/) | 2025-10-07 / September 2025 | Describes expressive discovery and seamless product panes. Keep the portfolio's character and evidence dialogs; isolate scroll ownership. | High for description |
| Work & Co / Pfizer | [Launch](https://work.co/news/introducing-health-answers-by-pfizer/) | 2025-02-13 / exact launch day unstated | Describes understandable responses and clear next actions. Keep case-study explanation and navigation readable. | High for description |
| Clay / Slack | [Case study](https://clay.global/work/slack) | Dates unstated | Explicit discussion of breakpoints, resizing and minimal purposeful interactions. Test portrait, landscape and tablet; retain product imagery. | High for description, gestures unverified |
| Metalab / Midjourney and Suno | [Work index](https://www.metalab.com/work) | Dates unstated | Short project descriptions paired with evidence imagery. Preserve the existing project summaries and media, repair their small-screen delivery. | High for indexed content; motion unverified |

### Direction and implementation plan (before edits)

Considered: (1) keep the custom mobile drag and tune its spring; (2) browser-owned vertical scrolling with the existing visual renderer; (3) replace the reel with a redesigned mobile template. Select (2): it directly addresses touch momentum without replacing the authored presentation. Desktop retains its horizontal reel. Existing colors, typography, assets and story structure remain the design system.

Plan: inspect and capture Work, About and four substantive studies at 320, 390, 430, 768 and 844px landscape, plus 1440px desktop. Repair the case-study header exclusion area in the CSS modules and the touch/scroll ownership in `reelEngine.ts`; check menu input isolation in `WorkIndex.tsx`; examine `scrollCatch.ts` touch holds. Keep original next/previous links, deep links, dialogs, chapter controls and reduced motion. Verify screenshots repeatedly as well as touch movement, orientation changes and relevant project checks. Acceptance: no horizontal phone overflow; content cannot paint over the fixed case-study name; swipe scrolling stays browser-owned on narrow screens; menus/dialogs do not move their background; desktop navigation still works.


## Portfolio direction exploration | 2026-12-06

Reviewed the supplied desktop screenshot, samples at 8s and 38s from the supplied mobile recording, current work-index source and site content. Produced three static art-direction concepts: immersive stage, typographic index, and light studio. No application code changed.

The [dated study](design/portfolio-directions-2026-12-06/README.md) records the five principal work-index weaknesses and proposed fixes, six project references across Work & Co, Clay and Metalab, publication/launch-date limits, design tokens, responsive and motion specifications, preservation requirements and the implementation/verification plan. Research was refreshed from official pages on 2026-12-06; agency motion and responsive behavior were not directly tested. Generated product UI is illustrative and must be replaced by existing real media in implementation. Recommendation: direction A for continuity with the existing cinematic identity, with direction B's direct project discoverability.

### Production audit — 2026-12-06 (authoritative target)

The user clarified that the audit must target **https://www.marziasaidi.com/**. All findings in this section are based on that deployed site, independently of the earlier localhost checks. Local implementation work has **not** been deployed. Production differs from this checkout in at least the About section order: production places In short before the bio. Any release must reconcile the deployed version before shipping this branch.

#### Case-study logo/title collision

Reproduced on [production Quill & Pigeon](https://www.marziasaidi.com/work/quill-and-pigeon), 390 × 844. After 174px of wheel input, the name occupies x=24–70, y=32–56; the project title occupies x=24–366, y=40–79. Their boxes overlap. The introduction still has opacity 0.509, and the scrolling view starts at y=0. The header's translucent gradient does not prevent content painting through it. Evidence: `verification/mobile-audit-2026-12-06/production-logo-title-overlap-390.png` and `production-interactions.json`. Fix prepared locally: a solid study-color header and a vertical scrollport clipped below it. Production remains unchanged.

#### Production mobile scrolling and layout

Confirmed defects, in priority order:

| Priority | Finding | Reproduction / evidence | Remediation |
| --- | --- | --- | --- |
| P1 | Swipes starting on case-study evidence can do nothing | At 390 × 844, a 400px swipe starting inside Quill's first image resulted in `translate3d(0px,0px,0px)` and scrollTop=0; touchmove events were canceled. The same gesture location fails across the portrait case-study matrix. Source explanation: the image's exploration button excludes pointer dragging while the global touchmove handler still prevents native scrolling. | Browser-owned vertical scrolling, including gestures starting on image buttons. Keep tap-to-explore. Prepared locally. |
| P1 | Open menus do not isolate background navigation | On production Quill, swiping the open menu moved the underlying track from 0 to −649.748px. On Work, a menu swipe changed the selected project from Survue to Forma. | Gate global gesture handlers on menu state. Prepared locally. |
| P2 | Project titles overlap the fixed name during scrolling | Exact geometry and screenshot above. Shared case-study template. | Exclude scrolling content from the header area. Prepared locally. |
| P2 | Contact targets are clipped in short landscape menus | At 600 × 320 the menu has scrollHeight=326, overflow-y=visible, and GitHub's target ends at y=322.5. Body scrolling is locked, so the bottom of the target cannot be reached normally. | Give the sheet its own scrolling and preserve the footer's size. Prepared locally. |
| P2 | Touch travel and reading effects make scrolling feel indirect | On a 320 × 568 case study, a 350px finger gesture moves the rendered strip roughly 590–630px. The intro also dims while still on screen (opacity 0.509 after 174px at 390px wide). | Use native momentum and keep narrow-screen copy/media steady. Prepared locally; desktop reel effects retained. |

`production-interactions.json`, `production-touch.json`, and `production-results.json` contain the live observations. Screenshots beginning `production-` are production captures, not previews of the local fixes. The 320px captures were completed before the later viewport runs; duplicate checkpoints in the raw matrix are repeat observations, not additional distinct viewport cases.

#### Five most important review points by major page type

These distinguish reproduced defects from design tradeoffs and unverified concerns; there are not five independently reproduced defects on every page type.

**Case studies:** (1) image-button swipe trap → native vertical gestures; (2) header/title collision → clipping plus opaque header; (3) menu/background gesture leakage → input isolation; (4) amplified touch travel → native momentum; (5) disappearing copy and motion-distorted evidence → steady mobile reading. All five are evidenced by production behavior or computed state and addressed in the local candidate changes. The fixes are not live.

**Work index:** (1) swiping the menu changes the project → isolate input (confirmed, local fix); (2) short menu clips a contact target → scrollable sheet (confirmed, local fix); (3) the global touchmove handler consumes gestures, so multi-touch needs isolation → permit multi-touch and clear the pending swipe (source-supported risk, local fix; physical pinch not tested); (4) summaries/CTA are gated on the logo's rendering state → consider a bounded independent text reveal on slow devices (early production screenshots show hidden copy, later settled capture shows it; no change to the authored entrance); (5) the index deliberately replaces page scrolling with project stepping and an input lock → make the swipe/pill affordance easier to discover if users expect document scrolling (design tradeoff, not a reproduced failure; left intact).

**About:** (1) the 3D journey stalls the automated renderer → profile on real mobile GPUs before selecting a quality change; (2) initial title effects delay a stable reading state → retain an immediately readable text layer if device testing confirms a problem; (3) the long pinned journey adds substantial scroll distance → consider shorter mobile timing while retaining every passage; (4) dynamic phone toolbars could expose a mismatch between stable scene measurements and live-height text animation → test on real Safari before changing timing (not reproduced here); (5) the shared mobile menu clips its last target in short landscape → the same scrollable-sheet repair applies. Items 1–4 are bounded performance/design review points, not claims of five confirmed About bugs.

#### About scrolling limitation

Production `/about` was inspected separately. Its initial section geometry at 390 × 844 was: hero 844px; In short 2696px starting at 844px; bio 5156px starting at 3540px; contact starting near 8696px. The test browser reported **SwiftShader software rendering**, while the site selected its high quality tier. Its long-task log includes a 10,318ms startup task, and later scene inspection exceeded a bounded screenshot timeout. This establishes a problem in that test environment; it does **not** establish iPhone/Android frame rates or prove that the same delay occurs on real phone GPUs. No About animation or content was changed based on this result. Production performance data: `production-about.json`.

#### Verification and release status

Production audit: mobile viewport captures and real dispatched touch gestures, computed overlap/overflow, menu interaction, and runtime error collection. No page runtime errors were recorded in the completed case-study/menu scenarios. No forms were submitted and production was not modified.

Earlier local candidate verification is separate: TypeScript, changed-file ESLint, content validation, 16 scroll/navigation checks and the production build passed; native touch movement, modal/menu isolation, deep links, reduced motion and desktop/mobile breakpoint round trips passed. The build required access to the existing Google Font. These checks support the candidate implementation, not a claim that production is fixed. Physical phones and Safari were not tested.

Production matrix complete: 28 distinct route/viewport combinations, with case studies at 320, 390, 430, 768, 844 (landscape), and 1440px; Work/About at 320 and 390px. No document-level horizontal overflow was observed. Equal 200px swipes on production Quill confirmed the input-target dependency: image button → 0px travel; text paragraph → 336px travel. Both canceled native touchmove. This comparison is recorded in `production-touch.json`.


## Live portfolio study | 2026-12-06

Followed up the earlier screenshot-based concept exercise by actually operating the deployed [portfolio](https://www.marziasaidi.com/) in Chrome at 1342×557 and 390×844. Reviewed the fresh entrance, all four Work selections, all four case-study introductions, sampled Quill/Forma reel content, Quill's design-details dialog and Escape dismissal, Survue's mobile reading sequence, mobile menu and project switching, About's opening/In Short/making-of/contact scenes and keyboard selection. Restored normal viewport and returned the original tab to Survue. No app code changed.

The [live-site study](design/portfolio-directions-2026-12-06/LIVE_SITE_STUDY.md) records observed behavior, five prioritized opportunities for each major page type (entrance, Work, About and case studies), limitations and an implementation plan. Recommendation revised toward preserving the existing world and improving hierarchy, mobile discoverability and evidence scale. Earlier generated concepts are exploration sketches, not implementation targets. The supplied mobile overlap was not reproduced in the settled 390px Work state and should not be called a persistent defect without reproduction. Real touch hardware, reduced motion, audio, screen-reader behavior and measured performance remain unverified.

### Five mobile fixes completed — 2026-12-06

User authorized implementation of all five confirmed production defects. Changes are limited to the shared case-study reel, fixed header and mobile menu/Work gesture handlers; no project content, assets, navigation destinations or About art direction was changed. The affected component baselines match `origin/main`; this checkout's pre-existing About differences were not merged or overwritten.

- Image and text swipes now use native vertical scrolling below 1000px. The touch listener is passive; CSS owns the distinction between vertical mobile panning, the wide horizontal reel and pinch zoom. The first opening still lands at the current study, and the previous study remains reachable above it.
- An opaque header matches a scrollport clipped below the name/menu, preventing scrolling titles and media from painting through the logo. The initial server/no-JavaScript intro spacing is retained.
- Open menus block global wheel/key/swipe project navigation. Pending input is cleared when blocked, edge carry is disabled, and the native case-study scrollport is locked while the sheet is open.
- The menu scrolls independently in short landscape viewports, retaining full contact targets. Its navigation and footer no longer shrink out of reach.
- Narrow-screen reading retains full opacity; velocity-based media bend/blur/parallax and amplified drag momentum are removed there. Desktop retains its original horizontal composition and effects.

Verification against the **production build** (not a claim that changes are deployed): a 200px gesture now moves both the image and text by the same native 185px (browser touch slop accounts for the difference), versus production's 0px on the image and 336px on text. Native touchmove events are no longer canceled. Header exclusion, case-study/menu and modal/background isolation, deep links, reduced motion, and desktop/mobile resizing pass. Both next and previous edge navigation pass. The full 44px landscape contact target is reachable by scrolling the menu.

Artifacts: `verification/mobile-fixes-2026-12-06/check-touch.cjs`, `touch-results.json`, `check-interactions.cjs`, `interaction-results.json`, and screenshots in that directory. The Work scene snapshot can still show delayed CTA visibility in the software renderer because it waits for the authored logo animation; this is the pre-existing, separately documented rendering concern, not one of the five gesture/header fixes. No real-phone performance claim is made.

TypeScript, changed-file ESLint/Prettier, content validation, all 16 existing scroll/navigation checks, and the optimized build pass. The About performance investigation remains bounded by the earlier SwiftShader observation; no speculative visual downgrade was applied. These changes are not deployed.

Final screenshot critique: verified the 320px introduction, the scrolled collision position (logo stays isolated), and the short-landscape menu with its last target inside the viewport. Twelve production-build layout checks pass across 320–1440px.


### Faithful Work-page visual concept | 2026-12-06

Following the live study, generated one screenshot-based [refined Work concept](design/portfolio-directions-2026-12-06/04-refined-work.png) using the original screenshot as the edit reference. Keeps the original plum-black environment, water/reflection, flat Survue diagram and brand hierarchy. Enlarges product evidence, groups the four named selectors beneath the demo and moves the case-study action clear of the horizon. Inspected output for content, composition and reference fidelity; this is a static image, not an implemented or browser-verified change. Built-in image generation; [exact prompt](design/portfolio-directions-2026-12-06/REFINED_WORK_PROMPT.txt). No application changes.


## Ambitious spatial portfolio direction | 2026-12-06

User requested a bolder creative direction using WebGL/Three.js while remaining modern, neat and usable. Proposed The Living Gallery: real project evidence on shallow-arc exhibit surfaces in the existing lake, product-driven light/reflection, stable DOM text/navigation, direct case-study links and a simplified single-exhibit phone presentation. This is a visual proposal, not source implementation.

Refreshed official Lusion, 14islands and Dogstudio sources and visually inspected their desktop homepages in Chrome. The [direction specification](design/portfolio-directions-2026-12-06/LIVING_GALLERY.md) records eight sources including five project cases, publication/launch limits, observation confidence, original adaptations, three considered directions, five Work-page priorities, tokens, motion, responsive/fallback behavior and an implementation/verification plan. Active Theory returned a JavaScript-only page; no visual claims are made for it. Desktop concept generated with the built-in image tool, using the original site screenshot and actual project brand posters as references.


## Completely different dark direction | 2026-12-06

User requested another design and explicitly rejected a bright treatment. Created [Dark Signal](design/portfolio-directions-2026-12-06/06-dark-signal.png), a matte-black kinetic editorial concept: oversized owner masthead, open roadway/alert graphic, named project controls and clear case-study link. Omits the lake/exhibit-gallery metaphor in this proposal. Inspected generated composition for dark theme, hierarchy, readable copy and project controls. The roadway is an illustrative presentation, not verified live product UI. Built-in image generation; [exact prompt](design/portfolio-directions-2026-12-06/DARK_SIGNAL_PROMPT.txt) and [direction specification](design/portfolio-directions-2026-12-06/DARK_SIGNAL.md). Reused same-day research and refreshed Metalab/14islands official pages. No app code changed.


## Mesh3D reference study and The Fold | 2026-12-06

User introduced [Mesh3D Gallery](https://mesh3d.gallery/), then requested trying a direction. Read selected entries for Bricelab, Daiki Fujita, Igloo Inc. and Rogier de Boevé; a fifth Shader Studio entry failed to load. Operated the gallery and Rogier's live entrance/project selection, then Bricelab's hold-Space entry and architectural wireframe reveal. The subsequent browser attachment failed, so the fully settled Bricelab project gallery was not inspected. Gallery addition dates are not launch dates.

Created [The Fold concept](design/portfolio-directions-2026-12-06/07-the-fold.png): a dark continuous pleated surface presenting existing Survue evidence, with stable ordinary caption/navigation. Does not copy Rogier's smoke/tile composition or Bricelab's architecture. Inspected the generated output: dark preference, original brand/copy, caption separation and four named controls are present. During implementation, scale the actual evidence to remain readable rather than let the sculpture dominate it. Static image only; no source changes or motion/performance validation. Built-in image generation; [exact prompt](design/portfolio-directions-2026-12-06/THE_FOLD_PROMPT.txt). [Source ledger, confidence boundaries and interaction plan](design/portfolio-directions-2026-12-06/MESH3D_FOLD_STUDY.md).


## Project Atlas and wider Mesh3D catalog | 2026-12-06

Created another requested dark [Project Atlas image](design/portfolio-directions-2026-12-06/08-project-atlas.png) with the built-in image tool, using original site and real Forma/Quill/Kairo asset references. [Exact prompt](design/portfolio-directions-2026-12-06/PROJECT_ATLAS_PROMPT.txt); [specification](design/portfolio-directions-2026-12-06/PROJECT_ATLAS.md). The image was already generating when the user pointed to the full Mesh3D catalog, so it is not attributed to the follow-up research.

Then directly checked the 536-entry catalog, filtered to 105 personal portfolios and 30 black-and-white portfolios, screened loaded names for 24 entries and inspected sampled preview rows. Opened Josh Puckett, Carter Ogunsola and uxblonde live: followed Josh's plain content into the screenshot tunnel, tested Carter's keyboard project transition, observed uxblonde's startup into its spatial content field. No claim to have reviewed all 536 sites. The [wider catalog ledger](design/portfolio-directions-2026-12-06/MESH3D_WIDER_CATALOG.md) distinguishes preview screening, detailed listing descriptions and actual live interactions, with dates and limitations. No website code changed.

## Cinema, games and animation research | 2026-12-06

Following the user's request to broaden inspiration, sampled official COCOON and INSIDE trailers, Sony Pictures Animation's Spider-Verse style breakdown, the official Scavengers Reign trailer, and Ordinary Folk's Equilibrium footage. Read Ordinary Folk's Distance process page separately. These are excerpt observations, not full films watched or games played. The [cross-media study](design/portfolio-directions-2026-12-06/CINEMA_GAME_MOTION_STUDY.md) records dates, sources, confidence boundaries, five Work priorities, and three original directions: The Cutaway, Scale Shift and Time Echo.

Preferred hypothesis: The Cutaway connects the user's existing process storytelling to a continuous reveal from human experience into the underlying product decisions. Survue provides a specific first example: an unseen approach becomes a visible warning relationship, then a spatial cutaway presents existing evidence at reading scale. Dark palette, stable named project navigation, immediate case-study access and settled reading states are requirements. No new mockup or application changes; motion quality and usability are unverified until a later authorized prototype.

### The Cutaway visual preview | 2026-12-06

On the user's subsequent request for an image, generated [a desktop Cutaway concept](design/portfolio-directions-2026-12-06/09-the-cutaway.png) with built-in image generation. [Exact prompt](design/portfolio-directions-2026-12-06/THE_CUTAWAY_PROMPT.txt). Visually inspected: dark cinematic roadway, cyclist/vehicle relationship, opened diagram layer, separate warning detail, readable owner/project/navigation and all four named projects. Warning diagram is illustrative concept art, not an exact product screenshot. Image introduces a serif secondary text treatment for exploration. This static preview does not validate motion, performance or responsive behavior. No application code changes.

## Fixed pavilion Work redesign — 2026-12-06

User authorized implementation of one fixed 3D pavilion with scroll-selected projects and warm light feedback. Latest clarification supersedes the earlier no-match option: match the pavilion to the intro arch's weathered stone and lit joints while preserving the supplied pavilion's roof/opening/display arrangement. [Source ledger, five Work weaknesses and fixes, considered directions, implementation and acceptance plan](design/pavilion-2026-12-06/DIRECTION.md).

Initial browser critique at 1200×613: films and caption work, but roof silhouette, overly bright stone and overlapping index require refinement. Initial 390×844 critique: narrow camera's upward aim pushes the building out of frame; adjust only the Work camera composition on narrow screens and retain About's authored camera. These are observed issues being fixed, not final verification claims.

Pavilion implementation completed and browser-critically revised: actual extruded geometry, four masonry piers, hip roof, lantern/ceiling pattern, original arch stone texture, original project films, fixed-camera switching and an 850ms warm sweep. Ordinary title/index/CTA remain immediately usable. Inspected desktop, laptop, phone, small phone and landscape, including a mid-wipe screenshot, menu isolation and case-study return to selected Quill. Corrected initial roof/material issues, mobile camera/fog framing, arrow/platform contact and large-desktop index spacing. Full details and source-asset provenance are in the linked direction document.

Build, TypeScript, changed-file ESLint, content and 16 scroll/navigation checks pass. Broad scene validation has five failures in unchanged legacy quality/monolith/station checks; not an all-green suite. Reduced-motion/WebGL fallback branches were source reviewed, not separately browser exercised. No deployment or real-device performance claim.

### Pavilion proportions, navigation and actual arch masonry — 2026-12-06

Latest user feedback supersedes the initial gold/lantern treatment. Rebuilt the building taller and wider with a rectangular stone lintel, deeper recessed ceiling and overlapping hip-roof tiles. Removed yellow accents, lamp, numbering/counter, duplicate scroll arrows and top mobile project list. Restored the original site's footer/profile/email tokens, progress pills and CTA with DotArrow; the selected project now has a neutral left marker.

The first texture-only stone approximation was explicitly rejected. The runtime now uses masonry sections extracted from the actual unchanged `intro-arch.glb`, with original UVs and full base-colour/normal/roughness maps. Reproducible preparation script and about 2.1 MB derived asset accompany the change. [Current direction, asset provenance, five weaknesses/fixes and critique](design/pavilion-2026-12-06/DIRECTION.md). Inspected desktop/mobile and a neutral mid-wipe frame; TypeScript, changed-file lint and build pass. Local only; no real-device performance claim.

## Approved desktop and mobile GLBs integrated — 2026-12-07

Replaced the earlier procedural Work pavilion with the approved darker, flat-roof ivy pavilion assets. Desktop/landscape tablet use the wide model; portrait phones/tablets use the tall model. A uniformly scaled building and independently fitted, camera-parallel display retain native project-film proportions, with contain handling for transitions and poster fallback. Original media, project routes, footer and neutral transition styling are preserved.

[Integration evidence, five Work weaknesses/fixes, source provenance, resource handling and browser critique](design/pavilion-2026-12-07/INTEGRATION.md). Generated runtime GLBs at about 5.8 MB / 4.6 MB while leaving the Blender masters unchanged. Browser samples at desktop, phone and both tablet orientations report projected media aspect 1.777778 and identical x/y/z model scales. No deployment or real-device performance claim.

Final integration verification: changed-file ESLint, TypeScript and optimized build pass. Browser checked all four project choices, short landscape phone, rapid orientation reversal, and Quill case-study/To index round trip. Original 16:9 media aspect remains 1.777778 in the projected screen; models use uniform scale. No browser errors in the final scene. Viewport reset; local preview left open.

## Pavilion sizing refinement — 2026-12-07

User requested a larger desktop/tablet pavilion while approving the existing mobile size. Increased only desktop/tablet uniform fit limits; phone limits and native preview proportions remain unchanged. Removed the requested Work footer contacts and replaced the header role label. [Implementation and verification](design/pavilion-2026-12-07/INTEGRATION.md). This is a refinement of the approved reference direction above.

## Pavilion material reference correction — 2026-12-07

Darkened original-arch stone, reduced pavilion fill, and replaced flat ivy colors with a textured olive range on both responsive GLBs. Supplied desktop/portrait images and the actual intro arch are the visual sources. [Five material weaknesses, fixes and repeated browser critique](design/pavilion-2026-12-07/INTEGRATION.md).

## Suspended pavilion display — 2026-12-07

Reduced desktop/tablet display size to reveal the architecture; kept phone film size. Added dark beveled 3D framing, oval chain links, S-hooks and mounting eyes from the supplied hardware reference. [Five refinements and responsive browser critique](design/pavilion-2026-12-07/INTEGRATION.md).

## Gold pavilion hardware — 2026-12-07

User superseded the dark-metal finish with gold. Updated the shared frame/suspension materials to warm gold with a darker bronze backing, preserving geometry and sizing.

## Pavilion physical appearance — 2026-12-07

Corrected suspension load paths, fixed-size interlocking links, eye stems and bolted lintel brackets. Made the frame vertical, added local gold reflections and selectively updated soft shadows. [Five weaknesses/fixes and responsive browser critique](design/pavilion-2026-12-07/INTEGRATION.md).

## Work spacing and alignment — 2026-12-07

Unified navigation/project row spacing and aligned the role label, project copy and CTA to a shared column. [Measured desktop/tablet alignment and mobile critique](design/pavilion-2026-12-07/INTEGRATION.md).

## Confirmed base-only direction — 2026-12-07

Applied only the user-confirmed backward extension of the base from the red-arrow annotation. All rejected pillar, overall-platform and camera changes stay reverted. [Scope and verification](design/pavilion-2026-12-07/INTEGRATION.md).

## Rear support alignment — 2026-12-07

Moved the rear support pair to the extended paving edge and, with explicit user approval, extended the rear roof/beam to connect. No front geometry, camera or UI changes. [Scope and browser verification](design/pavilion-2026-12-07/INTEGRATION.md).

## Final pavilion gap and mount lighting — 2026-12-07

Added a confined right-attachment highlight, balanced frontal orientation, and applied the user-requested additional rear base/pillar/roof depth. [Scope and verification](design/pavilion-2026-12-07/INTEGRATION.md).
