# Approved pavilion models integrated into Work — 2026-12-07

## Scope and authority
User requested replacement of the project-page pavilion on desktop, tablet and phone using the newly approved Blender models, explicitly preserving the original project previews without stretching or squeezing. This replaces the old procedural/hip-roof pavilion. Existing site content, project media, navigation, case studies, footer and intro arch remain.

## Sources
- Approved desktop master: `assets-src/ivy-pavilion/ivy-stone-pavilion.glb`; full Blender source and import-validation report beside it.
- Approved portrait master: `assets-src/ivy-pavilion-mobile/ivy-stone-pavilion-mobile.glb`; narrower architectural spans and natural pillar/ivy thickness.
- User's desktop/mobile pavilion images and the accepted darker stone factor of 0.36. Observed and implemented 2026-12-07; user-supplied visual evidence, high confidence.
- Original Brice/navigation and agency content-hierarchy research remains in [the reference ledger](../pavilion-2026-12-06/DIRECTION.md). It informs retained navigation/hierarchy; no new claims about external-site motion or recency are made for this integration.
- Bundled Next.js client-boundary documentation and installed glTF-Transform Meshopt/simplification source were read for implementation.

## Five Work weaknesses and fixes
1. The page still constructed an earlier approximation rather than the approved asset. Load the actual flat-roof, ivy-clad GLBs, with PBR materials and complete stone pillars.
2. Existing viewport fitting applied unequal x/y scales. Use a single scalar for all axes, with perspective-aware bounds fitting. No asset geometry is squeezed for a different viewport.
3. A wide film could inherit a portrait exhibit's proportions. Keep the display separate from the building, size it from native media aspect, and use a contain shader for incoming/outgoing media. Orient the display parallel to the viewing plane to preserve the projected rectangle's aspect too.
4. Orientation changes could select a mismatched building. Portrait phones/tablets use the tall asset, landscape tablets/desktops use the wide asset. Short phone landscape has a separate composition. Stale asynchronous responses are invalidated.
5. Full asset masters were heavy downloads. Generate separate compressed web copies, preserving the embedded original PBR textures, colours and masters. Keep only the active model's resources after a variant swap.

## Files and behavior
`scripts/prepare-pavilions.mjs` creates runtime copies in `public/assets/pavilions/`. Desktop is about 5.8 MB (436k triangles); portrait about 4.6 MB (285k triangles). The source masters remain unchanged at about 33.6/22.8 MB. [Runtime preparation manifest](../../public/assets/pavilions/manifest.json).

`workPavilion.ts` now loads those assets. Its screen plays the same authored `work-motion.mp4` clips selected by the original Work page, with native width/height passed through the exhibit channel. It freezes outgoing video at its own aspect, contains media of differing proportions, retains the neutral white-violet wipe and pauses/reclaims media resources. DOM metadata and links remain immediate; fallback posters retain native image proportions. No new package or renderer.

The original Work camera remains fixed across selections. Narrow and portrait tablet Work compositions are level, preserving room below the pavilion for the existing caption/CTA. This camera adjustment is scoped to Work; About keeps its own path. Portrait tablet caption CSS stacks as phone captions do; the empty desktop Index label is hidden when its project list is hidden.

## Browser critique and evidence
Local Chrome inspection included desktop 1308×613, phone 390×844 and 320×568, tablet portrait 768×1024 and 1024×1366, and tablet landscape 1024×768. The actual flat roof, ivy, steps and stone asset appeared after each requested variant loaded. The existing Forma and Survue films and original case-study destinations were retained.

Live DOM measurements from the rendered screen projection reported `1.777778` (16:9) at every sampled size. The three model-scale components were identical at each sample (e.g. desktop `0.366097,0.366097,0.366097`, phone `1.210828,1.210828,1.210828`, large portrait tablet `1.400390,1.400390,1.400390`). These verify aspect and uniform fitting, rather than treating a successful build as design proof.

Initial critique identified the need to separate short phone landscape from landscape tablet composition and to hide the orphaned Index label on a portrait tablet. Both were corrected. A stale-load guard was added for quick orientation reversals. Final interaction checks and build results are recorded below when complete.

## Limits
The supplied project films are landscape media and stay landscape within the portrait building; they are not stretched into a tall poster. Real touch hardware, mobile GPU performance, screen-reader behavior and forced WebGL failure are not claimed from these browser checks. Changes are local, not deployed.

## Final verification
Changed-file ESLint, TypeScript and optimized production build pass. Final browser checks also covered 600×320 short landscape, all four project selections (Survue, Forma, Kairo, Quill), mobile progress controls, and a rapid landscape→portrait reversal. The portrait model remained selected after reversal. The short landscape view used the wide model and kept the caption/action clear of the model.

The Quill case-study link opened the existing case study; To index returned to selected Quill with the new desktop asset and original film. Browser error logs were empty during the settled final scene. The temporary viewport override was reset and the local preview tab retained. Measurements continued to report 1.777778 for the screen aspect, with uniform x/y/z scale, after the final orientation and project changes.

## Final requested frame cleanup — 2026-12-07

Removed the Work-page LinkedIn, GitHub and email footer links while preserving contact access elsewhere on the site. Replaced the header availability placeholder with the factual label “Design engineer.” Applied on top of current main, retaining the already-pushed About hero and mobile case-study fixes.

The user also requested a wider/taller on-page pavilion after integration. Increased uniform fitting limits for desktop and tablet while retaining native preview aspect. The final clarification keeps phones unchanged: viewports with a short edge below 600px retain their previous portrait and landscape size limits.

Final caption refinement retains project names and descriptions, removing category/year and discipline lines for every project. Removed the duplicate left-side role label; the right-side “Design engineer” remains. Final phone scale at 390×844 is the original `1.210828,1.210828,1.210828`; preview aspect remains `1.777778`. Desktop and portrait tablet composition were inspected in Chrome. Changed-file ESLint and TypeScript pass. An additional webpack build could not complete: Google Fonts DNS was unavailable and existing global-only CSS Module selectors in RiftControl and CaseStudyReel are rejected by webpack. Those unrelated styles were left unchanged.

## Pavilion stone and ivy correction — 2026-12-07

Compared the supplied desktop/mobile pavilion images with the actual intro arch and runtime pavilion. The approved composition stays unchanged. Reference direction: darker weathered stone, deep olive ivy, brighter new-growth tips and restrained leaf sheen. This refines the supplied references, with no new agency direction or claim of fresh external research.

Five material weaknesses and fixes:
1. Stone looked too pale under Work lighting: reduced shared stone albedo from 0.36 to 0.20, keeping the original arch PBR maps.
2. Broad frontal fill flattened the masonry: reduced pavilion wash from 170 to 130 and fill from 45 to 28, preserving the neutral transition sweep.
3. Leaves had solid, flat colors: added a shared 256px leaf-surface texture with subtle mottling and branching veins.
4. Foliage lacked the reference's olive range: differentiated shaded forest, mature olive and brighter new-growth leaves; refined fern, moss and vein colors.
5. Material updates could diverge across devices: one preparation function updates both actual GLBs, with explicit original leaf-topology checks before UV mapping. Geometry, preview aspect, model fitting and mobile dimensions are unchanged.

First browser critique: darker stone is closer to the intro; ivy initially lost too much visibility on phone. Restored selective olive highlights for the second pass. Surface texture is embedded in each GLB and adds about 96KB per model. Source Blender masters remain unchanged; runtime asset generation reproduces the web materials.

Final material verification: inspected desktop, 768×1024 tablet and 390×844 phone after regenerating both assets. Olive highlights remain visible against the darker masonry. Browser error log was empty; phone scale remains `1.210828` on all axes and preview aspect `1.777778`. Temporary viewport override reset.

## Suspended project frame — 2026-12-07

User requested smaller desktop/tablet project previews so the roof and both side piers remain visible, with real frame depth, hooks and chains. Final clarification keeps the phone film size unchanged and adds hardware there too. Source: supplied close-up of dark linked suspension hardware; intended finish is restrained architectural metalwork.

Five refinements: (1) Wide display obscured the pavilion opening: reduced desktop display width from 11.2 to 8.7 model units. (2) Portrait tablet needed more architectural clearance: width 5.02 to 4.35; phone remains 5.02. (3) Flat rectangular outline lacked depth: built a continuous extruded, beveled metal surround and recessed backing. (4) Straight rods did not read as suspension: replaced them with actual oval tube links in alternating perpendicular planes, S-hooks, attachment eyes and ceiling mounting plates. (5) Initial hardware appeared too bright and ornamental: refined it to slim, consistent-gauge oval links and subdued dark metal with restrained bevel highlights.

Browser critique covered desktop, 768×1024 portrait tablet, 1024×768 landscape tablet and 390×844 phone. The smaller desktop/tablet screen reveals the upper structure and inner piers. Mobile film dimensions remain unchanged; projected aspect is still 1.777778 and uniform model scale 1.210828. Project selection was exercised on mobile; settled browser error log was empty. Temporary viewport overrides reset. Changed-file ESLint and TypeScript pass. The frame is runtime 3D geometry and does not alter the pavilion GLBs or the project films.

## Physically plausible suspension and materials — 2026-12-07

User requested real-world visual physics. Five issues and fixes: (1) A camera-facing tilted frame was inconsistent with gravity: the frame now stays vertical with its suspension eyes aligned above its centre depth; source film width/height remain intact. Desktop now shows natural perspective foreshortening. (2) Eyes floated above the rail: added solid stems and orthogonal eye/hook planes. (3) Chain pitch varied with available length: all oval links now retain the same dimensions and 0.214-unit pitch, alternating perpendicular planes, including the first link against the hook; a rigid upper stud takes up the remainder. (4) Roof attachments needed a credible load path: plates extend beneath the actual front lintel, with two bolt heads, an upper eye and stud. (5) Flat gold and unshadowed masonry lacked depth: added a local prefiltered night-sky/moon reflection to the metal and a shadow-casting soft key light. Shadow updates happen only when placement changes, at 512px on phones and 1024px otherwise.

Implementation is a visually plausible static assembly, not a structural engineering or dynamic rigid-body simulation. No ambient lighting, intro materials, source films or pavilion geometry were replaced. Browser critique covered desktop, portrait tablet and phone, plus mobile project selection. Stable mobile film aspect remains 1.777778 and model scale 1.210828 on all axes. Browser error log was empty. Gold highlights now follow the beveled geometry; suspension remains taut and the frame stays level. Temporary viewport override reset.

## Work spacing and alignment detail pass — 2026-12-07

Matched the project index's row rhythm to Work/About using a shared 20px token. Coarse pointers use a shared 44px row target for both lists. The header role label and desktop project text now share one horizontal-position token; removed the CTA's 4px text inset and made its rule span the text column. Browser measurements at 1308px wide report role/title/description/CTA x=1020.23px; at 1024px role/title/CTA x=798.72px. Navigation and project row tops match at y=94px and y=114px, then projects continue every 20px. Mobile text and CTA left edges were visually checked at 390×844; geometry/media are unchanged. Temporary viewport override reset.

## Confirmed rear-only base extension — 2026-12-07

After reverting the rejected proportion changes, user confirmed the red-arrow direction: extend only the base backward. Extended the rear half of foundation/paving by 50% in depth (25% additional total depth). Front half, width, height, pillar positions/thickness, roof, plants, hardware, camera and preview dimensions remain unchanged. Connected-component filtering excludes pillar feet. Original fitting bounds are stored with the GLB so the extended base cannot trigger automatic pavilion resizing. Browser checked desktop and mobile; mobile scale is still 1.210828 on all axes and preview aspect 1.777778; error log empty.

## Rear pillars aligned to the extended base — 2026-12-07

User requested moving only the rear pair backward to the new base edge. After being told this puts them beyond the old rear roof beam, user explicitly selected extending the rear roof to meet them. Rear pillars translate in depth only: desktop −1.455 units and mobile −1.055 units. Width, height, thickness and front supports remain unchanged. Rear footing edges retain the original approximately 0.02-unit setback from the paving edge. The rear roof/beam depth reaches the new support centres. Stored fitting bounds retain prior composition; camera, screen, hardware and page layout are unchanged. Browser checked desktop and phone; mobile scale 1.210828 and aspect 1.777778, no console errors. Asset-generation ESLint passed; both GLBs regenerated successfully.

## Final gap and attachment-light refinement — 2026-12-07

User requested a matching highlight on the right chain roof attachment, then explicitly requested more backward base depth and rear-pillar movement so both gaps are visible, with a push to main. Added a tightly limited light at the right mount. Corrected the off-axis pavilion yaw to face the actual eye, balancing left/right separation without changing camera position. Increased rear-half base depth factor from 1.5 to 2, carried the rear pair to the new paving edge, and maintained the approved connecting rear roof extension. Front geometry, preview source/dimensions and UI stay unchanged. Desktop browser inspection shows visible gaps on both sides and no console errors. Asset generation, changed-file ESLint and TypeScript pass.
