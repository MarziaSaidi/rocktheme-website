# Fixed stone pavilion — current revision, 2026-12-06

## Accepted direction
One taller, wider real 3D pavilion in the existing lake. The camera and structure stay fixed when projects change. Keep the existing films, summaries, role/year, case-study destinations, footer contacts, progress pills and menu isolation.

Latest instructions supersede the first pavilion treatment: **no yellow accents, hanging lamp, gold trim, list numbering, project counter, or extra scroll/arrow row**. Put a neutral active marker to the left of the project name, like the supplied Brice reference. Hide the added top project list on mobile and retain the old bottom progress controls. Restore the site's existing body-text CTA, DotArrow and footer tokens.

The new supplied image `f31a7599-fde6-4d8e-b6c2-f782edf2f6dc.png` is the architectural reference: tall stone piers, an open rectangular lintel, a recessed ceiling, a pronounced tiled hip roof and three stone steps. The user's follow-up specifically rejects the first revision's regular boxes and cropped texture: **reuse the actual intro arch's masonry geometry and PBR material**.

## Evidence and reference matrix
Observed 2026-12-06. Publication and launch dates unavailable unless stated; no claim that these projects launched recently.

| Source | Evidence / confidence | Adaptation |
| --- | --- | --- |
| User's three-panel pavilion image | Direct visual: one building, central evidence, vertical warm reveal. High for composition; motion is illustrated rather than observed. | One static building, shader sweep across old/new project textures. |
| [Bricelab](https://www.bricelab.dev/) | Supplied desktop/mobile screenshots plus live accessible controls: previous/next, Work/About, project name, category/year, case-study action. High for hierarchy. Attempted live next interaction timed out; exact transition timing unverified. | Grouped index and nav, clear current project, visible previous/next. Original typography and real content retained. |
| Existing intro, `IntroDoorway.tsx`, `intro-arch.glb`, stage-115 screenshot | Direct source and visual inspection. Dark weathered masonry, lit joints, water setting. High. | Rounded irregular stone courses, warm joints, same existing lake scene. |
| [Work & Co](https://work.co/work/) — Canada Goose, Pfizer, JW Anderson | Official index checked live. Descriptive introductions and detail links; textual evidence only. High for content, no motion claims. | Keep a short project summary and immediate case-study link. |
| [Clay](https://clay.global/work) — Slack, Discover | Official index checked live. Demo and mobile-app project descriptions, service labels. High for content; visual behavior not inspected. | Preserve actual films and category instead of replacing evidence with generic art. |
| [Metalab](https://www.metalab.com/work) — Midjourney, Suno | Official index checked live. Product descriptions, services and imagery. High for content; live motion unverified. | Present project identity, evidence and role as distinct readable information. |

## Five current weaknesses and fixes: Work
1. Short, narrow exhibit: raise pier height and screen-space size, widen the desktop pavilion and give portrait phones a taller composition.
2. Flat facade and shallow roof: replace the arch-shaped mask with a deep rectangular lintel, recessed stone ceiling, supports and overlapping slate rows. Roof tiles use instancing.
3. Regular synthetic blocks did not match the intro: extract column sections and a smaller stone surface directly from `intro-arch.glb`, preserving original UVs and base-colour, normal and roughness/metallic maps. Reuse these surfaces instead of stretching an atlas crop over new boxes.
4. Yellow trim, lamp, right-side dots and counts introduced a different visual system: remove them. Use the site's neutral text tokens, a small left marker and a white-violet transition.
5. Extra arrows/top phone index and restyled footer duplicated existing navigation: remove the duplicate row and phone list; restore the original progress pills, profile/email typography and case-study CTA with its shared DotArrow.

## Implementation and source provenance
`WorkIndex.tsx` retains its existing wheel/key/swipe and return-state logic. `WorkIndex.module.css` restores the original footer/CTA from the repository baseline and keeps responsive exhibit metadata. Header placement changes are scoped to Work.

`workPavilion.ts` builds the deeper roof/ceiling, display, foundation and support structure. `scripts/prepare-pavilion-stone.mjs` reads the unchanged `public/assets/rocks/intro-arch.glb`, selects source masonry sections, retains all UVs and PBR maps, and simplifies the extracted geometry for the runtime. Its output is `public/assets/rocks/pavilion-masonry.glb` (about 2.1 MB). Whole column sections replace the repeated cube grid. Recessed cores seal the cut ends of the smaller reused surfaces. Original arch artwork and entry code are unchanged.

The screen's outgoing film freezes before its decoder is released. The 850ms wipe and white-violet local light run in the shared scene. Reduced motion uses posters and direct changes. DOM captions and links remain independent of scene animation. Only the current film plays; hidden documents and leaving Work pause it. Geometry, material, texture, instancing and video resources are disposed with the scene.

## Browser critique and verification
Chrome local preview, 2026-12-06. Inspected the revised building and footer on desktop and at 390×844, 320×568 and 600×320. The first larger roof crossed the role label; moved that label left into the existing header grid. The initial geometric stone still looked regular despite a source colour texture, confirming the user's objection. Replaced it with the original masonry sections and full PBR maps; inspected the resulting irregular silhouette, surface detail and moss. Added recessed cores behind cropped lintel/step surfaces and increased portrait height without widening beyond the viewport.

Verified named selection from Survue to Forma, matching title/route, left active marker and a mid-transition screenshot with a white sweep. The bottom Forma progress control also changed the matching project and route. The extra arrow/scroll row and numbering are absent. Mobile shows only the existing bottom progress controls and body-font CTA with DotArrow. Error logs were empty in the inspected scenes.

TypeScript, changed-file ESLint and optimized build pass. Previous content/navigation checks passed before this revision; they were not repeated because the switching logic and content are unchanged. The broader scene validator's five previously documented failures concern unchanged quality/monolith/station expectations. Reduced motion, WebGL failure, screen readers and real-phone GPU performance have not been separately exercised in this session. Work is local, not deployed.
