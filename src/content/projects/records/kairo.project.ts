import type { ImageMedia, Project, VideoMedia } from "../project.types";

const image = (file: string, alt: string): ImageMedia => ({
  kind: "image",
  src: `/images/projects/kairo/${file}`,
  alt,
  width: 1600,
  height: 870,
});
const poster = image(
  "demo-poster.png",
  "Kairo Experience Lab with a visitor-context input and an interactive Calendly starting example.",
);
const demo: VideoMedia = {
  kind: "video",
  src: "/media/projects/kairo/product-demo-refinement.mp4",
  title: "Kairo: describe a need, evolve a demo, interact and refine it",
  poster,
};
export const kairoProject = {
  id: "kairo",
  slug: "kairo",
  title: "Kairo",
  order: 10,
  year: 2026,
  category: "AI product experiences",
  role: ["Design Engineer"],
  featured: true,
  enabled: true,
  contentStatus: "draft",
  placeholderFields: [],
  homepageImage: poster,
  caseStudyUrl: "/work/kairo",
  visualEmphasis: "standard",
  scenePlacement: "far",
  accentBehavior: "project",
  shortDescription: "I built a product demo that changes depending on who's using it.",
  accentColor: "#386CCB",
  seo: {
    title: "Kairo — What if software could introduce itself differently to everyone?",
    description:
      "A product and engineering case study exploring interactive AI-generated demos grounded in verified product capabilities.",
  },
  caseStudy: {
    storyPlayback: "manual",
    info: {
      platform: "Web",
      projectType: "Independent prototype · case-study draft",
      responsibilities: [
        "Product Strategy",
        "Interaction Design",
        "AI Engineering",
        "Frontend Development",
      ],
      tools: ["Next.js", "React", "TypeScript", "Claude"],
    },
    stages: [
      {
        id: "demo",
        label: "Product journey",
        stories: [
          {
            id: "live-experience",
            title: "Describe a need. Evolve. Interact and refine.",
            description:
              "I designed and engineered Kairo, an AI-powered experience engine that connects visitor intent with verified product capabilities to create personalized, functional interfaces. My focus spanned product strategy, interaction design, AI engineering and frontend development. This real interaction recording shows live generation, a working booking example and a follow-up refinement.",
            visual: {
              type: "video",
              media: demo,
              fit: "contain",
              playback: "controls",
              label: "Live product demo",
            },
          },
        ],
      },
      {
        id: "strategy",
        label: "Product strategy",
        stories: [
          {
            id: "different-contexts",
            title: "What if software could introduce itself differently to everyone?",
            description:
              "Static screenshots, feature lists and predefined demos explain the same product to every visitor. A dentist, a recruiter and a conservator may need the same scheduling product for completely different reasons. I wanted visitors to describe what they need and explore an interactive demonstration built around that context. Using Calendly as the reference product, I explored one underlying system that could support different workflows without a separately designed demo for every audience.",
            visual: { type: "image", media: poster, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "engineering",
        label: "AI engineering",
        stories: [
          {
            id: "grounded-composition",
            title: "Make generated experiences useful and grounded.",
            description:
              "The challenge was making generated interfaces interactive and faithful to what the product can do. Claude selects from supported availability, invitee-question, reminder and collective-scheduling capabilities and returns a typed specification. Schema checks reject unknown capabilities and invalid calendar data. Application code computes available times and keeps the event, answers and reminders connected. The model composes the scenario; the application implements its behavior.",
            visual: {
              type: "image",
              media: image(
                "review-refined.png",
                "The generated 60-minute piano lesson review with a selected time, student-level answer and reminder.",
              ),
              fit: "contain",
              zoomable: true,
            },
          },
        ],
      },
      {
        id: "interaction",
        label: "Interaction design",
        stories: [
          {
            id: "refinement",
            title: "Let the experience respond to a follow-up need.",
            description:
              "After trying the generated piano-teaching demo, the visitor requests a 60-minute lesson with 30 minutes afterward. Kairo includes the earlier context when generating the revision. Duration and buffer change, while the student question and reminder remain. The revised example resets its selections so the visitor chooses a time that fits the new constraints.",
            visual: {
              type: "image",
              media: image(
                "refinement.png",
                "The visitor asks Kairo to change the lesson to 60 minutes with a 30-minute buffer.",
              ),
              fit: "contain",
              zoomable: true,
            },
          },
          {
            id: "connected-confirmation",
            title: "Carry the revised workflow through to its result.",
            description:
              "The visitor selects a new time, supplies a student level, reviews a reminder and confirms the example. The confirmation retains those choices and explicitly states that no real booking or email was created.",
            visual: {
              type: "image",
              media: image(
                "confirmation-refined.png",
                "The refined 60-minute piano lesson example confirmed with its selected time, student level and reminder.",
              ),
              fit: "contain",
              zoomable: true,
            },
          },
        ],
      },
    ],
  },
  nextProjectSlug: "mission-control",
} satisfies Project;
