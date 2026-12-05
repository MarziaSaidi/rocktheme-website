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
    "I designed and built a spreadsheet import for up to 100 contacts, with a review step to fix mistakes before saving. Shipped in 2025.",
  accentColor: "#a8c947",
  seo: {
    title: "Quill & Pigeon bulk contact import",
    description:
      "A design engineering case study about Quill & Pigeon's spreadsheet-based contact import, review, validation, and completion flow.",
  },
  caseStudy: {
    storyPlayback: "manual",
    titleSignature: "ink",
    // Existing olive case-study palette, paired with the original product screens.
    colors: { bg: "#d4d8b4", text: "#15170a", highlight: "#565a12", plate: "#eceed9" },
    reel: { fullStory: "inline-errors" },
    info: {
      about: {
        summary:
          "A spreadsheet import for a handwritten-card service, helping people review and correct recipient details before saving them.",
        description:
          "Quill & Pigeon helps people send handwritten cards from local New England artists and remember birthdays, anniversaries and holidays. Adding recipients is part of getting started. This feature lets people import up to 100 contacts from a CSV or Excel file, review the list and correct mistakes before saving, instead of entering every person by hand.",
        contribution:
          "As a design and development intern, I owned the import feature from research through design, development and launch. I designed and built file selection, editable review, validation feedback, existing-contact handling and confirmation. The feature shipped to production in 2025.",
      },
      timeline: "Internship · January–August 2025",
      roleNote: "I owned this feature from research through design, development, and launch.",
      status: "Shipped · in production",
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
      externalUrl: "https://www.quillandpigeon.com/",
      externalLabel: "Visit site",
    },
    stages: [
      {
        id: "context",
        label: "Overview",
        stories: [
          {
            id: "bulk-import",
            summary:
              "I owned the import feature from research through design, development, and launch.",
            supportingPoints: [
              "Problem: re-entering a spreadsheet of recipients by hand.",
              "Key decision: review and correct the list before saving.",
              "Delivered: CSV and Excel import, shipped in 2025.",
            ],
            title: "From a spreadsheet to saved contacts",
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
        label: "The Problem",
        stories: [
          {
            id: "recipient-setup",
            summary:
              "The challenge was deciding what could be saved when a spreadsheet contained mistakes or existing contacts.",
            supportingPoints: [
              "Missing details and unreadable dates need correction.",
              "Repeated nicknames must be resolved.",
              "Existing contacts need different handling from new ones.",
            ],
            title: "A valid file can still contain bad contact data",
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
        label: "Key Solutions",
        stories: [
          {
            id: "select",
            summary:
              "I made the accepted formats and template available before upload, while keeping manual entry for a single recipient.",
            supportingPoints: [
              "CSV and Excel accepted.",
              "A template shows the expected structure.",
              "Choosing a file does not save contacts.",
            ],
            title: "Help people choose the right file",
            description:
              "The upload window shows the accepted file types. It also includes a template so people can check how to organize their spreadsheet before uploading it.\n\nAfter choosing a file, people can see its name and remove it if they picked the wrong one. Nothing is saved at this point.",
            visual: { type: "group", images: [media.select, media.selected], fit: "contain" },
          },
          {
            id: "inline-errors",
            anchorAliases: ["validation"],
            summary:
              "I paired an issue summary with field-level guidance so people could see both what was wrong and where to fix it.",
            supportingPoints: [
              "Errors block import; merge warnings are distinct.",
              "Date messages show the format the app expects.",
              "Corrections stay in place between steps.",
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
            title: "Make errors actionable inside the review",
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
          {
            id: "merge-result",
            anchorAliases: ["merge"],
            summary:
              "I kept saved addresses and birthdays by default, with an explicit choice to replace an address from the sheet.",
            supportingPoints: [
              "A matching contact does not silently overwrite saved details.",
              "Show differences after import.",
              "Review a replacement address one contact at a time.",
            ],
            title: "Import new contacts without silently replacing saved details",
            description:
              "When a spreadsheet includes someone already in the account, the import keeps their saved address and birthday. If the spreadsheet has different details, it shows the difference.\n\nPeople can choose “Use the sheet’s address” for an individual contact. This opens an address form where they can check the street, city, state, and ZIP before saving. The form also explains that shipping is available only within the United States.\n\nThis avoids replacing existing details without the person knowing.",
            visual: { type: "image", media: media.result, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "process",
        label: "Process",
        stories: [
          {
            id: "research-to-production",
            summary: "I owned the import from research through design, development and launch.",
            supportingPoints: [
              "Design: upload, review, errors, existing contacts, confirmation.",
              "Build: TypeScript and Node.js, with parsing in the browser and on the server.",
              "Launch: beta with 100 users, then production in 2025.",
            ],
            title: "From research to a shipped feature",
            description:
              "I started with research, then designed the upload, review, error and confirmation screens.\n\nI built the feature in TypeScript and Node.js. Spreadsheets are read in the browser for quick feedback and checked again on the server before anything is saved.\n\nThe feature went to a beta with 100 users and shipped to production in 2025.",
          },
        ],
      },
      {
        id: "challenge",
        label: "Challenge",
        stories: [
          {
            id: "review-before-import",
            anchorAliases: ["workflow"],
            summary:
              "I kept the full list together rather than importing only the rows without errors.",
            supportingPoints: [
              "Partial imports could leave people unsure what was skipped.",
              "An editable table lets them fix names and dates in place.",
              "Tradeoff: even a clean file gets a review step.",
            ],
            title: "Keep the list together, even when some rows need work",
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
            title: "Shipped in 2025. Next: measure where imports stall.",
            description:
              "The final screen shows how many contacts were added, merged, or flagged with warnings. People can see the result and review any remaining differences.\n\nI owned the design and development of the import feature, including the upload, review, error handling, and confirmation screens.",
            outcome:
              "The feature was beta tested with 100 users and shipped to production in 2025. Beta users imported their lists without asking for help, so the flow shipped unchanged.",
            next: "I’d track how many people complete an import after starting one, and how often they leave the review screen to fix their spreadsheet. That would help me understand where the flow still needs work.",
          },
        ],
      },
      {
        id: "takeaways",
        label: "My Takeaways",
        layout: "faq",
        stories: [
          {
            id: "messy-file",
            title: "I design for the file people actually have, not the clean one.",
            description:
              "Real spreadsheets arrive with missing details, unreadable dates, repeated nicknames and people who are already saved. I designed the review step around those cases, so mistakes get fixed in the app instead of being saved or sent back to the spreadsheet.",
          },
          {
            id: "no-silent-changes",
            title: "I don’t let software change people’s data behind their back.",
            description:
              "When an import matches a saved contact, it keeps their address and birthday and shows what is different. Replacing an address is a choice someone makes, one contact at a time.",
          },
          {
            id: "end-to-end",
            title: "I can own a feature from research to production.",
            description:
              "I designed and built the upload, review, validation, merge and confirmation screens, wrote the parsing in the browser and on the server, and shipped it in 2025.",
          },
          {
            id: "beta-not-proof",
            title: "A quiet beta is a start, not proof.",
            description:
              "100 beta users imported their lists without asking for help, so the flow shipped unchanged. That shows people could finish, not where they hesitated. The next step is measuring how many complete an import and how often they leave the review screen.",
          },
          {
            id: "differently",
            title: "What I’d do differently",
            description:
              "I’d add tracking before the beta, so 100 users would have given me completion rates and drop-off points, not only the absence of help requests.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "survue",
} satisfies Project;
