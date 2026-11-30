# Case study reel

The case-study page is a reel, after the studied Lusion case pages (design/screenshots/stage-77-lusion-study/STUDY.md). On desktop the scroll wheel moves a sideways strip: the intro, then each story as a short card followed by its evidence, then the next study. Below 1000px the same strip runs downward.

## Architecture

The `/work/[slug]` route is a statically generated App Router page. It loads one project record on the server and hands plain data to one client component.

- `buildReel` (`src/components/work/reel/reelItems.ts`) turns the record's stages into the intro, story cards and frames, in reading order. It knows no project names.
- `CaseStudyReel` renders the page: its own header, the intro, the cards (real text, server-rendered), an empty box for every frame, and the next study's panel.
- `createReelEngine` (`reelEngine.ts`) moves it. It runs the scroll, draws every frame with one WebGL canvas, carries the visitor to the next study and draws the loader.
- `getCaseStudyColors` (`src/content/projects/caseStudyColors.ts`) gives each study its colours, authored or derived.
- `project.types.ts` is the content contract. Content records cannot supply CSS, component names, or raw HTML.

The site's own frame stays on a case study: the name, the role, "To index" and the corner sound button, in the study's colours (the highlight for the marks). The reel aligns to the frame's margins and its scroll hint is set in the frame's mono capitals. Only the side navigation and the page's progress line are hidden.

## Authoring stages

The four featured studies also supply `caseStudy.info.about` with `summary`, `description`, and `contribution`. The summary is the cover's product-purpose lead. After the opening product frame, `buildReel` inserts a shared About section with the description, a My role paragraph, and labeled role, timeline, optional collaborators, project type, platform, and status. It is visible in the reading flow and supports `#about-project`; it does not open an explorer. Missing collaborators are omitted. Records without this optional content keep the previous cover behavior.

The About section uses the existing reel measurement and reveal system, with two columns on desktop and stacked copy above a compact metadata grid on phones. Existing story cards, media and anchors remain available after it.

Each project adds `caseStudy.info` and `caseStudy.stages` to its record. Stage labels and order come from that record.

```ts
caseStudy: {
  info: {
    timeline: "January to August 2025",
    status: "Shipped to production",
    responsibilities: ["Research", "Product design"],
    deliverablesLabel: "My work",
    tools: ["TypeScript", "Node.js"],
    externalUrl: "https://example.com",
    externalLabel: "Visit site",
  },
  colors: { bg: "#d4d8b4", text: "#15170a", highlight: "#565a12", plate: "#eceed9" },
  reel: { fullStory: "inline-errors" },
  stages: [
    {
      id: "context",
      label: "Overview",
      stories: [
        {
          id: "bulk-import",
          title: "Adding a contact list should take less work",
          description: "First paragraph.\n\nSecond paragraph.",
          decision: "Optional note.",
          visual: { type: "video", media: contextVideo },
        },
      ],
    },
  ],
},
```

## How a record becomes the reel

- **Intro.** The category and year, the title (72px), a lead and the lists, with no button (the scroll hint leads on):
  - the lead is the `shortDescription` plus the first story's first paragraph;
  - the lists are `deliverablesLabel` ("My work") with `responsibilities`, then Facts (timeline, role, status, tools), then the external link.
- **First story.** Its visual is the first frame, already peeking in from the right. The rest of its copy follows as a card.
- **Every other story** is a card, then its frame:
  - the card shows the stage number in the highlight colour and its label in the quiet colour, the title (38px), the paragraphs and points at 13/20, and then one note each for decision, considered, trade-off, constraint, outcome and next;
  - longer stories get wider cards (`size` s, m or l), so a card never runs off the screen.
- **The end.** The next study's title on its own colours. Keep scrolling and a bar fills, then the visitor is carried to it.

## Frames

Each frame is drawn from the real screenshots and recordings onto a panel (`colors.plate`):

| visual             | frame                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------- |
| `image`, landscape | one screen, 16:9 up to 2.3:1                                                           |
| `image`, portrait  | a single phone                                                                         |
| `group`            | screens side by side (phones in a row when all are portrait)                           |
| `sequence`         | one row at one height, each with its label                                             |
| `comparison`       | the two screens in a row, labelled Before and After unless named                       |
| `video`            | the recording as a screen, or as a phone when portrait (`crop` and `corner` respected) |
| `supportingVideo`  | its own frame after the story's visual                                                 |

Palette, typography, assets, spacing and code visuals are not shown in the reel.

`reel.fullStory` names the story whose visual becomes the one full-height square. Its screens sit whole on the panel, like every other frame.

A `mobile` cut of an image is used on the downward reel.

## Colours

`caseStudy.colors` sets the page, taken from the app's own screens. Light screens give a light page; dark screens give a dark one.

- `bg`: the page.
- `text`: titles and copy, at least 7:1 on `bg`. Quiet labels (My work, Facts, Links, the card labels and notes, list dots) use `text` 64% over `bg`, which must reach 4.5:1.
- `highlight`: the meta line, stage numbers, metrics, the next study's label, the site frame's marks, and each frame before its image arrives. At least 4.5:1 on `bg`. Keep it off other labels so it still leads.
- `plate`: the panel the screens sit on.

`validate-content` checks all three contrasts. It also checks that `fullStory` names a story with a visual.

A project without `colors` gets a dark page tinted toward its `accentColor`.

When the next study's panel fills the screen, the header takes that study's colours. The page background is carried across the route change, so nothing flashes.

## Motion

- **Scroll.** The wheel, trackpad, touch drag and keys (arrows, Page Up/Down, Space, Home, End) all ease toward their target with a 7.5/s follow. Tabbing to something off screen brings it into view.
- **Frames:**
  - Each frame zooms in from 0.6× while its rounded mask grows from 60% to the full box. This runs with an expo-out ease over 1s and replays whenever the frame comes back into view.
  - The work drifts inside its frame (each texture is 10% wider than the frame).
  - Scrolling fast bends the frames and blurs them along the movement, up to 0.15 of the screen per frame.
  - Videos play only while they are on screen.
- **Cards.** Their parts rise in, staggered, as the card reaches the screen.
- **Controls** are the site's own (`SoundToggle`, "To index"), so they move as they do everywhere else.
- **Loader.** A full page load shows a count to 100 that follows the frames actually arriving, then a diagonal wipe. Moving between studies never shows it.
- **Sound.** Hovers and clicks use the site's sound system (`sceneAudio`), and the corner button is the site's sound switch.
- **Reduced motion** keeps the scroll without easing, and drops the zoom, drift, bend and blur.
- **Without WebGL** each frame shows its composed image directly.

## Direct links

`/work/slug#story-id` opens on that story's card. A stage id (`#problem`) also works and opens on the stage's first card.

## Concise stories and interactive evidence (2026-11-22)

The template, colors, scroll engine and original assets remain the same. A story can author `summary` for its visible sentence and `supportingPoints` for short bullets. Its original `description` and decision/research notes remain available through Read more. Cards are sized from visible copy rather than the full explanation. Authored concise copy currently covers Kairo, Quill & Pigeon, Survue and Forma; placeholder records retain their original material.

`StudyExplorer` opens evidence in a native modal dialog. Image sequences have individually selectable screens, comparisons have Before/After controls, screenshots have Enlarge/Fit controls, and recordings expose native video controls. Escape closes the dialog and focus returns to its trigger. The reel's wheel, touch and key handlers yield while a dialog is open. The no-WebGL fallback preserves the new controls.

Stories can supply `annotations`: `{ x, y, title, body, shot? }`. Coordinates refer to the original screenshot in percent; `shot` is a zero-based index for a group, sequence or comparison. The content validator checks coordinates and screenshot references. Selecting either a numbered pointer or its explanation updates both. Explanations sit beside the screen on desktop and below it on phones. Annotation examples: Quill's validation review, Survue's warning states and Forma's revised credit confirmation. Essential findings and testing limitations remain in the visible summary and bullets.

### Usability refinements

Stories with evidence offer a direct primary action to their corresponding frame. Shared action labels describe the destination (Compare designs, Watch demo, View annotated screen). Design details opens the preserved prose at a narrower reading width. Reading copy is 16px; the original template and colors remain.

The persistent Jump to select lists unique stages, scrolls using the reel engine, updates the fragment and focuses the selected heading. On a horizontal/vertical breakpoint change, the engine maps the reader's cached content anchor into the new layout instead of reusing the old pixel offset. Detail dialogs explicitly retain project color variables.

The screen inspector has a selected annotation, Previous/Next controls, a position announcement, and a pointer-visibility switch. Marker disks are 28px inside 44px buttons. Zoom and pointer visibility share a toolbar below the image. Annotated comparisons retain the same evidence column when switching to the original state.

### Current section picker

`CaseStudyContents` replaces the native Jump to select. It shows the current section and position and opens a palette-matched contents popover. The engine reports stage changes through `onStageChange`; the popover marks the active link, supports arrows/Home/End, and uses native Escape/outside dismissal. Selecting a section keeps the existing deep-link and heading-focus behavior. This navigation-only revision does not modify story action buttons or StudyExplorer.

### Previous-project scroll transition

A Previous case study panel sits one viewport before the opening, outside the normal layout flow. The engine permits negative scroll positions down to this panel and uses the same deliberate edge-hold logic for both directions. Changing direction or leaving an edge cancels its carry progress. Home still returns to the current project's opening.

The registry's `getPreviousProject` inverts authored next links, favoring featured studies when old placeholder routes share the same destination. Client-side forward visits remember their actual source, so returning from a branch uses the project just visited. Both neighbors are prefetched. The reverse destination uses `#reel-end`, which the engine resolves to the last content item before the Next panel; a reverse arrival therefore continues naturally into the previous story rather than reopening its introduction.

`reelBoundary.ts` owns symmetric edge progress. `scripts/check-reel-navigation.ts`, included in `validate:scroll`, covers featured-sequence reciprocity, wraparound, placeholder-branch defaults, both edge directions, cancellation, isolated pulses and direction changes. Details, dropdown navigation and existing action-button styles are unchanged.
