import type { ImageMedia, Project, VideoMedia } from "../project.types";

const image = (file: string, alt: string, width: number, height: number): ImageMedia => ({
  kind: "image",
  src: "/images/projects/quill-and-pigeon/story/" + file,
  alt,
  width,
  height,
});

const media = {
  recipients: image(
    "add-recipients.jpg",
    "Quill & Pigeon recipient setup with spreadsheet import alongside manual entry.",
    1252,
    687,
  ),
  select: image(
    "select-file.png",
    "Import Contacts dialog with a CSV or XLSX drop area and template download link.",
    1338,
    706,
  ),
  selected: image(
    "selected-file.png",
    "Import Contacts dialog showing the selected spreadsheet before upload.",
    1338,
    492,
  ),
  review: image(
    "review-contacts.png",
    "Editable review table showing two parsed contacts and an Import 2 Contacts action.",
    2048,
    722,
  ),
  errors: image(
    "validation-review.png",
    "Review table with a 4-alert summary: a Duplicate nickname, a date the app can't read with an example of the expected format, and a contact marked Will merge.",
    2048,
    1174,
  ),
  result: image(
    "import-result.png",
    "Import-complete dialog: 5 added, 1 merged with an existing contact, and 3 contacts with warnings, each with a Use the sheet's address action.",
    2048,
    1540,
  ),
  editAddress: image(
    "edit-address.png",
    "Edit address dialog for Mia with street, city, state, ZIP and a United States-only country field.",
    900,
    884,
  ),
  videoPoster: image(
    "import-review-poster.jpg",
    "Frame of the Quill & Pigeon contact import at the review table, with alerts on three rows.",
    1600,
    1214,
  ),
} as const;

const contextVideo: VideoMedia = {
  kind: "video",
  src: "/media/projects/quill-and-pigeon/import-review.mp4",
  title:
    "Quill & Pigeon contact import, from choosing a file through fixing errors, merging an existing contact and updating an address",
  poster: media.videoPoster,
};

export const quillAndPigeonProject = {
  id: "quill-and-pigeon",
  slug: "quill-and-pigeon",
  title: "Quill & Pigeon",
  order: 6,
  year: 2025,
  category: "Web product",
  role: ["Design + Development Intern"],
  featured: true,
  enabled: true,
  contentStatus: "draft",
  placeholderFields: [],
  homepageImage: {
    kind: "image",
    src: "/images/projects/quill-and-pigeon/monolith-screen.jpg",
    alt: "Quill & Pigeon recipient setup: spreadsheet import, Google or Facebook import, and manual entry.",
    width: 640,
    height: 922,
  },
  caseStudyUrl: "/work/quill-and-pigeon",
  visualEmphasis: "standard",
  scenePlacement: "near",
  accentBehavior: "project",
  shortDescription:
    "I designed and built a spreadsheet import that lets people fix contact data before it's saved.",
  accentColor: "#a8c947",
  seo: {
    title: "Quill & Pigeon bulk contact import",
    description:
      "A design engineering case study about Quill & Pigeon's spreadsheet-based contact import, review, validation, and completion flow.",
  },
  caseStudy: {
    storyPlayback: "manual",
    titleSignature: "ink",
    // The app's own plum, sampled from its screens.
    world: {
      base: "#0c090e",
      glow: "#602f81",
      glowSoft: "#3a1d52",
      accent: "#c9a7e6",
      plate: "#17121b",
    },
    info: {
      timeline: "January–August 2025",
      roleNote: "Sole owner, from research to production",
      status: "Shipped to production",
      deliverables: {
        design: "Research, import flow, review and error states",
        code: "Front end and parsing, in TypeScript and Node.js",
      },
      company: "Quill & Pigeon",
      responsibilities: [
        "Research",
        "Product design",
        "Front-end development",
        "Spreadsheet parsing in the browser and on the server",
        "Editable review and validation UI",
      ],
      tools: ["TypeScript", "JavaScript", "Node.js"],
      platform: "Web",
      projectType: "Bulk contact import",
      externalUrl: "https://quillandpigeon.com/",
      externalLabel: "Visit site",
    },
    stages: [
      {
        id: "context",
        label: "Overview",
        stories: [
          {
            id: "bulk-import",
            eyebrow: "Design + development",
            title: "Import a list. Keep control of every contact.",
            description:
              "Quill & Pigeon sends handwritten cards from local New England artists and reminds people before birthdays, anniversaries and holidays. Those reminders only work once someone's recipients and dates are in. I owned the bulk contact import on my own, from research to production: the design, the TypeScript front end and the Node.js parsing behind it.",
            supportingPoints: [
              "CSV and XLSX spreadsheet input",
              "Review and correction before saving",
              "Confirmation for each imported contact",
            ],
            decision: "Make uploading a spreadsheet and saving its contacts two separate actions.",
            visual: {
              type: "video",
              media: contextVideo,
              fit: "contain",
              playback: "controls",
              label: "The import, start to finish",
            },
          },
        ],
      },
      {
        id: "problem",
        label: "Problem",
        stories: [
          {
            id: "recipient-setup",
            eyebrow: "The starting point",
            title: "A contact list needs more than an upload button.",
            description:
              "Entering contacts one at a time repeats work when the list already lives in a spreadsheet, as it often does for someone sending holiday cards to everyone they know. But a file that opens can still hold bad data: two contacts with the same nickname, a date that can't exist, or a person who is already in the account.",
            constraint: "CSV or XLSX, up to 100 recipients per import.",
            decision:
              "Keep adding one person by hand, and give spreadsheet imports their own review path.",
            visual: { type: "image", media: media.recipients, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "import-states",
        label: "Upload",
        layout: "pair",
        stories: [
          {
            id: "select",
            eyebrow: "Decision / a clear entry point",
            title: "Show the expected file before the upload.",
            description:
              "The import dialog accepts CSV and XLSX and offers a template beside the file picker, so people see the structure it expects before they choose a file.",
            decision: "Put file guidance where the file is chosen, to prevent a wrong input.",
            visual: { type: "image", media: media.select, fit: "contain", zoomable: true },
          },
          {
            id: "ready",
            eyebrow: "Decision / upload is not save",
            title: "Choosing a file saves nothing.",
            description:
              "The chosen file stays visible with an option to remove it. Nothing is parsed or saved until people continue, so a wrong file costs one click.",
            decision: "Keep the file choice explicit and reversible before parsing begins.",
            visual: { type: "image", media: media.selected, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "workflow",
        label: "Review",
        stories: [
          {
            id: "review-before-import",
            eyebrow: "Decision / fix it here",
            title: "Fix the data here, not in the spreadsheet.",
            description:
              "Every row arrives as editable fields, with the contact count on the final button. People correct a name or a date in place instead of going back to the file and uploading it again.",
            decision: "Make the review table the checkpoint before anything is saved.",
            considered:
              "Importing only the valid rows. People couldn't tell which rows had been left out or why.",
            tradeoff:
              "Review adds a step even when the file is clean. That step is where bad data gets caught.",
            visual: { type: "image", media: media.review, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "validation",
        label: "Errors",
        stories: [
          {
            id: "inline-errors",
            eyebrow: "Decision / actionable feedback",
            title: "Count the issues. Point to the correction.",
            emphasis: "the correction.",
            description:
              "A summary at the top gives the size of the job; a label beside each field says what is wrong. A repeated nickname is marked Duplicate. A date that can't be read shows an example of the format it expects. A person already in the account is marked Will merge, in amber rather than red, because it isn't an error. Import stays blocked until no errors remain.",
            decision:
              "Put the explanation next to the value that needs fixing, and block the import until it is fixed.",
            visual: {
              type: "image",
              media: media.errors,
              fit: "contain",
              zoomable: true,
              focus: [
                { x: 2.4, y: 17.4, width: 95.1, height: 7.8 },
                { x: 6.2, y: 47.8, width: 12.4, height: 7.4 },
                { x: 61.5, y: 63.1, width: 12.4, height: 16.5 },
                { x: 6.2, y: 68.6, width: 12.4, height: 13.2 },
              ],
            },
          },
          {
            id: "frontend-boundary",
            eyebrow: "Build / TypeScript and Node.js",
            title: "One flow from file to saved contacts.",
            description:
              "I built the import in TypeScript and JavaScript, with Node.js on the server. One import carries through every state, and nothing people fix is lost between steps.",
            decision:
              "Parse the file in the browser for fast feedback, and again on the server as a safety check.",
            supportingPoints: [
              "Selected file → upload → editable review",
              "Review → field feedback → correction in place",
              "Final import → saved-contact confirmation",
            ],
          },
        ],
      },
      {
        id: "merge",
        label: "Merge",
        layout: "pair",
        stories: [
          {
            id: "merge-result",
            eyebrow: "Decision / existing contacts",
            title: "Keep what's on file. Show what differs.",
            description:
              "The result separates contacts added, merged and flagged. When the sheet disagrees with a contact already on file, the address and birthday on file stay, and each warning names what the sheet had instead.",
            decision:
              "Never overwrite saved details silently; let people choose the sheet's address per contact.",
            visual: { type: "image", media: media.result, fit: "contain", zoomable: true },
          },
          {
            id: "edit-address",
            eyebrow: "Address / one contact at a time",
            title: "Fix one address without leaving the import.",
            description:
              "Use the sheet's address opens that contact's address as separate fields, so a street, city or ZIP can be checked before it's saved. Shipping is US-only, and the form says so.",
            visual: { type: "image", media: media.editAddress, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "outcome",
        label: "Outcome",
        stories: [
          {
            id: "controlled-import",
            eyebrow: "Outcome / what shipped",
            title: "Show exactly what was saved.",
            description:
              "The import ends with a count of what was added, merged and flagged, so nobody has to go back and check the list.",
            outcome:
              "Beta-tested with 100 users and shipped to production in 2025. It is still live, working the way I left it.",
            next: "Measure how many started imports end in saved contacts, and how often people leave review to fix the file instead.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "survue",
} satisfies Project;
