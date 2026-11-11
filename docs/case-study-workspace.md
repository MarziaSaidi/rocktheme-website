# Case study workspace

## Architecture

The `/work/[slug]` route remains a statically generated Next.js App Router page. It loads one project record on the server, resolves its stages, and passes serializable content into a focused client component.

- `CaseStudyWorkspace` lays the cover and every story out as one scrolling page and keeps the URL hash on the stage being read.
- `StoryVisualView` renders images, videos, labeled screen sequences, image groups, code artifacts, and before/after comparisons without knowing any project names.
- `ProjectFacts` filters optional metadata before rendering, so missing values never leave empty labels.
- `getCaseStudyStages` returns authored stages unchanged. It also adapts the original block records while they are migrated.
- `project.types.ts` is the content contract. Content records cannot supply CSS, component names, or raw HTML.

## Authoring stages

New and migrated projects should add `caseStudy.info` and `caseStudy.stages` to their project record. Stage labels and order always come from that record.

```ts
caseStudy: {
  info: {
    timeline: "Timeline pending",
    company: "Company pending",
    team: "Team pending",
    responsibilities: ["Responsibility pending"],
    tools: ["Tool pending"],
    platform: "Platform pending",
    projectType: "Project type pending",
    externalUrl: "https://example.com",
    externalLabel: "View live project",
    roleNote: "Independent project",
    status: "Status pending",
    deliverables: { design: "Design work pending", code: "Code work pending" },
  },
  stages: [
    {
      id: "context",
      label: "Context",
      stories: [
        {
          id: "starting-point",
          eyebrow: "Context",
          title: "Approved heading pending",
          description: "Approved project copy pending.",
          visual: {
            type: "image",
            media: projectImage,
            fit: "contain",
          },
          durationSeconds: 6,
        },
      ],
    },
  ],
},
```

Use three to seven stages. Each stage needs at least one story. A single-story stage has no carousel controls or progress strip.

## Visual types

- `image`: one image, with `contain` as the default fit.
- `video`: a native video player with a poster and accessible title.
- `group`: several related images displayed together.
- `comparison`: two labeled screens side by side, at the shared phone size.
- `sequence`: a labeled set of real project screens in one row at the shared phone size; a row longer than its space becomes a filmstrip. Each screen opens its source at full size. The `layout` value (`row`, `board`, `mosaic`) is kept in content but no longer changes the presentation.
- `palette`: labelled hex color swatches.
- `typography`: a Helvetica Neue specimen using named examples.
- `assets`: original exported icons or components with descriptive labels and full-size links.
- `spacing`: labelled positive pixel values for an explicit spacing guideline.
- `code`: a scrollable engineering artifact with an optional language and label.
- no visual: a text-led stage with no empty media placeholder.

Use `cover` only for photography or presentation imagery where cropping is intentional.

Set `zoomable: true` on a wide image to provide a full-size link beneath the viewer. A story may also supply `supportingVideo` to link to a prototype recording without displacing its primary visual.

## Page composition

The page is set like a quiet editorial page: one reading column (40rem) for the words, and the evidence opening out below it (up to 70rem) on a panel. Type stays small and calm. Each story has one large line, its headline in the display face. Everything else is body text or 13px labels in sentence case.

Each stage is a chapter. It opens with a small label: its number in the app's accent, in the display face, then its name.

Every story reads the same way: the headline, the reasoning, any points, and the notes, then the evidence below. The story's eyebrow is no longer shown, because the chapter label says where the reader is. A `pair` stage shows its two stories one after the other, with their shots a little narrower.

Decision, constraint and outcome are set as notes under one hairline, two to a row at most. A caption and the full-size link share one quiet line beneath the panel. The first story's evidence is not repeated when the cover already shows it. The page ends with the next case study.

## The app's colours

Each case study takes the colours of the app it is about, sampled from its own screens:

```ts
caseStudy: {
  world: {
    base: "#090606",     // the page's dark base, tinted toward the app
    glow: "#e4002b",     // the app's colour, glowing behind the page
    glowSoft: "#5a0614", // a second, softer light low on the other side
    accent: "#ff6f82",   // title, chapter numbers, status dot, link rules, the site frame
    plate: "#140c0d",    // the panel each screenshot sits on
  },
},
```

- The page stays dark for every app, light apps included. The app shows in the glow, the accent and the panel.
- `accent` must reach at least 4.5:1 on `base`. Body text passes everywhere over the glow. Small labels use 64% white so they stay at about 4.5:1 or better.
- Without `world`, all five colours are derived from `accentColor`.
- The colours are set on the root only while that case study is on screen (`:root:has([data-case-world="slug"])`), so the site frame takes the accent and nothing carries over to the next page.
- The weather behind the page is two radial lights and a still SVG mist (`WorldSky`), fixed behind the content. It does not move.

Every phone screen on the page stands at one height (`--device-h`), whatever the layout and however many screens there are. A row of screens longer than its panel becomes a filmstrip: the next screen peeks in at the panel's edge, the strip snaps screen by screen, and it can be swiped, scrolled with a trackpad, dragged with a mouse, moved with its arrow buttons, or moved with the arrow keys once focused. A counter and a progress line show which screens are in view.

Screenshots, videos and filmstrips sit on the panel. Palette, typography, asset and spacing visuals are set as spec sheets: each part near its own size on a dot-grid canvas only as large as its contents. Icons sit at their own size in small tiles, components near their on-phone size, and spacing as a ruler drawn at four times scale.

Spacing follows one scale: 8, 16, 24, 32, 48, 64, 96 and 160 px.

## Story behavior

The case study reads top to bottom: the cover, then every story of every stage. On every screen size the evidence follows its copy. A story's copy and evidence arrive the first time it scrolls into view.

There is no fixed navigation over the page: the chapter openers are the signposts, and the site's progress line shows how far along the reader is. The left and right arrow keys scroll one story back or on.

`caseStudy.storyPlayback` is no longer read; nothing advances on a timer.

The cover shows the project's category and year, its title in the app's accent, the lead, and four facts two by two with the same labels on every case study: Role, Status, Timeline, Deliverables. The cover's video or image sits below on its panel.

- `caseStudy.info.roleNote` adds a quieter second line under the role, for example "Independent project".
- `caseStudy.info.status` says what came of the work, for example "Shipped to production". When it is set, `externalUrl` and `externalLabel` appear as a link at the end of the Status row instead of a separate button.
- `caseStudy.info.deliverables` holds one short phrase each for `design` and `code`.
- A record with neither a status nor deliverables still shows its platform and tools.

On every screen size the facts come straight after the lead, before the cover's evidence.

Reduced-motion mode scrolls without smoothing and shows content without transitions.

## Direct links

The stage being read is stored as a clean URL hash, for example `/work/project-slug#context`, and a link with a hash opens on that stage. Scrolling replaces the hash without adding history. Following a link to another stage's hash adds a history entry, so back and forward return to it.
