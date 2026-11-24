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
