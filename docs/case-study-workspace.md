# Case study reel

The case-study page is a reel, after the studied Lusion case pages (design/screenshots/stage-77-lusion-study/STUDY.md). On desktop the scroll wheel moves a sideways strip: the intro, then each story as a short card followed by its evidence, then the next study. Below 1000px the same strip runs downward.

## Architecture

The `/work/[slug]` route is a statically generated App Router page. It loads one project record on the server and hands plain data to one client component.

- `buildReel` (`src/components/work/reel/reelItems.ts`) turns the record's stages into the intro, story cards and frames, in reading order. It knows no project names.
- `CaseStudyReel` renders the page: its own header, the intro, the cards (real text, server-rendered), an empty box for every frame, and the next study's panel.
- `createReelEngine` (`reelEngine.ts`) moves it. It runs the scroll, draws every frame with one WebGL canvas, carries the visitor to the next study, and draws the leaf shadows and the loader.
- `getCaseStudyColors` (`src/content/projects/caseStudyColors.ts`) gives each study its colours, authored or derived.
- `project.types.ts` is the content contract. Content records cannot supply CSS, component names, or raw HTML.

The site's own frame stays on a case study: the name, the role, "To index" and the corner sound button, in the study's colours (the highlight for the marks). The reel aligns to the frame's margins and its scroll hint is set in the frame's mono capitals. Only the side navigation and the page's progress line are hidden.

## Authoring stages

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
  colors: { bg: "#ece5f3", text: "#1a1020", highlight: "#602f81", plate: "#dacde8" },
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
- **Leaf shadows.** Soft palm shadows lie across the page and drift with the pointer.
- **Loader.** A full page load shows a count to 100 that follows the frames actually arriving, then a diagonal wipe. Moving between studies never shows it.
- **Sound.** Hovers and clicks use the site's sound system (`sceneAudio`), and the corner button is the site's sound switch.
- **Reduced motion** keeps the scroll without easing, and drops the zoom, drift, bend, blur and leaf movement.
- **Without WebGL** each frame shows its composed image directly.

## Direct links

`/work/slug#story-id` opens on that story's card. A stage id (`#problem`) also works and opens on the stage's first card.
