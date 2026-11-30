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
    2036,
    1162,
  ),
  result: image(
    "import-result.png",
    "Import-complete dialog: 5 added, 1 merged with an existing contact, and 3 contacts with warnings, each with a Use the sheet's address action.",
    2048,
    1540,
  ),
  videoPoster: image(
    "import-review-poster.jpg",
    "The Quill & Pigeon import review table, with alerts on three rows.",
    1600,
    914,
  ),
} as const;

const contextVideo: VideoMedia = {
  kind: "video",
  src: "/media/projects/quill-and-pigeon/import-review.mp4",
  title:
    "Quill & Pigeon import review: fixing a duplicate nickname and an unreadable date before importing",
  poster: media.videoPoster,
};

export const quillAndPigeonProject = {
  id: "quill-and-pigeon",
  slug: "quill-and-pigeon",
  title: "Quill & Pigeon",
  order: 11,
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
    "I designed and built a contact import feature so people could upload a spreadsheet, fix mistakes, and save their contacts without entering everyone by hand.",
  accentColor: "#a8c947",
  seo: {
    title: "Quill & Pigeon bulk contact import",
    description:
      "A design engineering case study about Quill & Pigeon's spreadsheet-based contact import, review, validation, and completion flow.",
  },
  caseStudy: {
    storyPlayback: "manual",
    titleSignature: "ink",
    // White screens with a plum brand: a pale lilac page, plum highlight.
    colors: { bg: "#d4d8b4", text: "#15170a", highlight: "#565a12", plate: "#eceed9" },
    reel: { fullStory: "inline-errors" },
    info: {
      timeline: "January to August 2025",
      roleNote: "I owned this feature from research through design, development, and launch.",
      status: "Shipped to production",
      deliverables: {
        design:
          "Research, upload and review screens, error messages, and development using TypeScript and Node.js.",
      },
      deliverablesLabel: "My work",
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
            summary: "Import up to 100 contacts without entering everyone by hand.",
            supportingPoints: [
              "Upload a CSV or Excel file.",
              "Review and correct the list.",
              "Save when the contacts are ready.",
            ],
            title: "Adding a contact list should take less work",
            description:
              "Quill & Pigeon helps people send handwritten cards from local New England artists and remember birthdays, anniversaries, and holidays.\n\nBefore people can use those reminders, they need to add their recipients and dates. For someone with a spreadsheet of contacts, entering each person again is extra work.\n\nI designed and built a way to import up to 100 contacts at once. People can upload a CSV or Excel file, review the contacts, and fix mistakes before saving.",
            visual: {
              type: "video",
              media: contextVideo,
              fit: "contain",
              playback: "controls",
              label: "Fixing an import",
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
            summary: "A successful upload can still contain contacts that aren’t ready to save.",
            supportingPoints: [
              "Keep manual entry available.",
              "Review the spreadsheet before saving.",
              "Catch missing details and repeated contacts.",
            ],
            title: "Uploading a file doesn’t mean the contacts are ready to save",
            description:
              "A spreadsheet can contain missing details, invalid dates, repeated nicknames, or contacts already in the account.\n\nThe feature needed to help people add their list without carrying those mistakes into their saved contacts.",
            decision:
              "I kept the option to add one person manually and created a separate flow for importing a spreadsheet. Uploading the file would open a review screen. Saving the contacts would be a separate action.",
            visual: { type: "image", media: media.recipients, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "import-states",
        label: "Upload",
        stories: [
          {
            id: "select",
            summary: "Make the file requirements clear before people upload.",
            supportingPoints: [
              "CSV and Excel accepted.",
              "A template shows the expected structure.",
              "Check or remove the selected file.",
            ],
            title: "Help people choose the right file",
            description:
              "The upload window shows the accepted file types. It also includes a template so people can check how to organize their spreadsheet before uploading it.\n\nAfter choosing a file, people can see its name and remove it if they picked the wrong one. Nothing is saved at this point.",
            visual: { type: "group", images: [media.select, media.selected], fit: "contain" },
          },
        ],
      },
      {
        id: "workflow",
        label: "Review",
        stories: [
          {
            id: "review-before-import",
            summary: "Let people correct contacts in the app instead of starting again.",
            supportingPoints: [
              "Edit names and dates in place.",
              "Keep the full list together.",
              "Show how many contacts will be imported.",
            ],
            title: "Let people fix mistakes without uploading again",
            description:
              "After uploading, people see their contacts in an editable table. They can correct a name or date directly in the app instead of returning to the spreadsheet and starting over.\n\nThe final button shows how many contacts they’re about to import.",
            considered:
              "I considered importing only the rows without errors. But that could leave people unsure about which contacts were skipped. I kept the full list together so they could review and correct it before saving.",
            tradeoff:
              "This adds a step for people whose files have no errors, but gives everyone a chance to check what will be saved.",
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
            summary: "Put each problem beside the field that needs attention.",
            supportingPoints: [
              "Summarize the issues at the top.",
              "Explain the expected date format.",
              "Distinguish errors from contacts that will merge.",
            ],
            annotations: [
              {
                x: 48,
                y: 21,
                title: "Start with the summary",
                body: "See how many issues need attention before checking individual rows.",
              },
              {
                x: 19,
                y: 52,
                title: "Explain the field error",
                body: "A repeated nickname is marked beside the editable field.",
              },
              {
                x: 75,
                y: 74,
                title: "Show the expected format",
                body: "An unreadable date includes an example so people know how to correct it.",
              },
            ],
            title: "Show what needs fixing and where",
            emphasis: "and where",
            description:
              "A summary at the top shows how many issues need attention. Each affected field also has a message explaining the problem.\n\nA repeated nickname is marked “Duplicate.” An unreadable date includes an example of the expected format. A contact already in the account is marked “Will merge,” with a warning color to distinguish it from an error.\n\nPeople can make corrections in the table. Import stays unavailable until the errors are fixed.",
            decision:
              "I built the flow so edits stay in place as people move between steps. The data is checked in the browser for quick feedback and checked again on the server before saving.",
            visual: {
              type: "image",
              media: media.errors,
              fit: "contain",
              zoomable: true,
              focus: [
                { x: 1.96, y: 16.78, width: 96.02, height: 8.43 },
                { x: 5.26, y: 46.82, width: 14.05, height: 9.38 },
                { x: 62.18, y: 62.22, width: 14.78, height: 18.85 },
                { x: 5.26, y: 67.81, width: 14.05, height: 14.97 },
              ],
            },
          },
        ],
      },
      {
        id: "merge",
        label: "Existing contacts",
        stories: [
          {
            id: "merge-result",
            summary: "Keep existing contact details unless someone chooses to replace them.",
            supportingPoints: [
              "Show differences from the spreadsheet.",
              "Review an address before replacing it.",
              "Make changes one contact at a time.",
            ],
            title: "Keep saved details unless someone chooses to replace them",
            description:
              "When a spreadsheet includes someone already in the account, the import keeps their saved address and birthday. If the spreadsheet has different details, it shows the difference.\n\nPeople can choose “Use the sheet’s address” for an individual contact. This opens an address form where they can check the street, city, state, and ZIP before saving. The form also explains that shipping is available only within the United States.\n\nThis avoids replacing existing details without the person knowing.",
            visual: { type: "image", media: media.result, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "outcome",
        label: "Outcome",
        stories: [
          {
            id: "controlled-import",
            summary: "Beta tested with 100 users and shipped to production in 2025.",
            supportingPoints: [
              "Show contacts added, merged, and flagged.",
              "Beta users imported without asking for help.",
              "Next: measure completion and review-screen exits.",
            ],
            title: "A clear record of what was imported",
            description:
              "The final screen shows how many contacts were added, merged, or flagged with warnings. People can see the result and review any remaining differences.\n\nI owned the design and development of the import feature, including the upload, review, error handling, and confirmation screens.",
            outcome:
              "The feature was beta tested with 100 users and shipped to production in 2025. Beta users imported their lists without asking for help, so the flow shipped unchanged.",
            next: "I’d track how many people complete an import after starting one, and how often they leave the review screen to fix their spreadsheet. That would help me understand where the flow still needs work.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "survue",
} satisfies Project;
