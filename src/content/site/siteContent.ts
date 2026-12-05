export type SiteLink = Readonly<{
  label: string;
  href: string;
  isPlaceholder?: boolean;
}>;

export type NavigationItem = SiteLink &
  Readonly<{
    key: SectionId;
  }>;

export const siteContent = {
  name: "Marzia Saidi",
  role: "Design engineer and product designer",
  introduction: "I design product experiences and build the interfaces behind them.",
  availability: {
    label: "Open to roles · 2026",
    isPlaceholder: true,
  },
  email: {
    label: "Email",
    href: "mailto:marzia.saidi67@gmail.com",
  },
  linkedIn: {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/marzia-saidisoftwareengineer/",
  },
  github: {
    label: "GitHub",
    href: "https://github.com/MarziaSaidi",
  },
  navigation: [
    { key: "selected-work", label: "Work", href: "/" },
    { key: "about", label: "About", href: "/about" },
  ] satisfies readonly NavigationItem[],
  skipLinkLabel: "Skip to main content",
  hero: {
    displayLines: ["From the first", "sketch to the", "last commit."],
    accessibleHeading: "From the first sketch to the last commit.",
    lead: "I design interfaces and ship the production code behind them.",
    scrollLabel: "Scroll to enter",
    planeGroupLabel: "Featured project previews",
  },
  work: {
    displayHeading: "Selected work",
    galleryLabel: "Selected projects",
    viewLabel: "View case study",
    enterLabel: "Enter selected work",
    nextLabel: "Next project",
    previousLabel: "Previous project",
  },
  inShort: {
    label: "In short",
    rows: [
      {
        label: "Who I am",
        // Marzia's own words (2026-12-05), read first by the river.
        items: [
          {
            text: "I’ve spent 2 years shipping consumer products at scale. I think in systems, build in code, and always leave room for a little fun.",
          },
        ],
      },
      {
        label: "What I do",
        items: [
          { text: "Product design" },
          { text: "Interface design" },
          { text: "Front-end engineering" },
          { text: "3D for the web" },
        ],
      },
      {
        label: "Selected work",
        items: [
          { text: "Kairo", note: "Design Engineer", year: "2026", href: "/work/kairo" },
          {
            text: "Quill & Pigeon",
            note: "Design + Development Intern",
            year: "2025",
            href: "/work/quill-and-pigeon",
          },
          { text: "Survue", note: "Founding Product Designer", year: "2024", href: "/work/survue" },
          { text: "Forma", note: "UX/UI design and front end", year: "2023", href: "/work/forma" },
        ],
      },
      {
        label: "Background",
        items: [
          { text: "Computer science" },
          { text: "Google UX Design certificate", year: "2023" },
        ],
      },
    ],
  },
  statement: {
    /**
     * Five beats, one idea each. Line breaks belong to the editorial
     * composition; `accent` is a word lit in moonlight, `accentLine` a whole
     * line. `step` marks the three beats of "How I made this".
     */
    passages: [
      {
        moment: "hello",
        title: "I’m Marzia.\nI make ideas real.",
        accentLine: 1,
      },
      { moment: "draw", step: 1, title: "First, I draw it.", accent: "draw" },
      { moment: "build", step: 2, title: "Then I build it.", accent: "build" },
      { moment: "light", step: 3, title: "Then I light it.", accent: "light" },
      {
        moment: "inside",
        title: "Now it’s real.\nStep inside.",
        accentLine: 1,
      },
    ],
    stepsLabel: "How I made this",
  },
  contact: {
    displayLines: ["Let’s create", "the unexpected."],
    accessibleHeading: "Let’s create the unexpected.",
    lead: "Have an idea worth building? I would love to hear it.",
    primaryLabel: "Email Marzia",
    planeLabel: "Start a conversation",
  },
  footer: {
    copyright: "Marzia Saidi © 2026",
    backToTopLabel: "Back to top",
  },
} as const;
import type { SectionId } from "@/config/sections";
