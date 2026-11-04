import type { ImageMedia, Project, VideoMedia } from "../project.types";

const poster: ImageMedia = {
  kind: "image",
  src: "/images/projects/mission-control/demo-poster.png",
  alt: "Mission Control returns workspace showing a sample sandal return, evidence, policy checks, and proposed refund.",
  width: 1600,
  height: 870,
};

const demo: VideoMedia = {
  kind: "video",
  src: "/media/projects/mission-control/returns-demo.mp4",
  title: "Mission Control: AI assessment and staff approval of a sample return",
  poster,
};

export const missionControlProject = {
  id: "mission-control",
  slug: "mission-control",
  title: "Mission Control",
  order: 9,
  year: 2026,
  category: "AI returns review",
  role: ["Product design", "Design engineering"],
  featured: true,
  enabled: true,
  contentStatus: "draft",
  placeholderFields: [],
  homepageImage: poster,
  caseStudyUrl: "/work/mission-control",
  visualEmphasis: "standard",
  scenePlacement: "far",
  accentBehavior: "project",
  shortDescription:
    "I designed and built a returns tool where AI prepares the review and staff make the call.",
  accentColor: "#A22371",
  seo: {
    title: "Mission Control — returns review case study",
    description:
      "A working returns-review prototype where AI prepares an assessment and staff approve or reject the return.",
  },
  caseStudy: {
    storyPlayback: "manual",
    info: {
      roleNote: "Independent project",
      status: "Live prototype",
      deliverables: {
        design: "Review flow and interface",
        code: "Full app in Next.js with OpenAI",
      },
      platform: "Web",
      projectType: "Independent prototype · case-study draft",
      tools: ["Next.js", "React", "OpenAI"],
    },
    stages: [
      {
        id: "demo",
        label: "Product demo",
        stories: [
          {
            id: "return-review",
            title: "AI prepares the review. Staff make the decision.",
            description:
              "A recording with sample order data: open a return, let AI assess it, check its reasons, and record a staff decision. Approval saves the decision; it doesn't send money.",
            visual: {
              type: "video",
              media: demo,
              fit: "contain",
              playback: "controls",
              label: "Product demo",
            },
          },
        ],
      },
      {
        id: "problem",
        label: "Problem",
        stories: [
          {
            id: "why-review",
            eyebrow: "The starting point",
            title: "Every return is a small investigation.",
            description:
              "A return request comes with a customer's reason, an order, the shop's rules and, once the parcel arrives, the item itself. Someone has to put all of that together before saying yes or no. I took this on as a passion project: an AI tool that does the groundwork while a person keeps the decision.",
            decision:
              "Let AI do the gathering and the first assessment. Keep the decision with a person.",
          },
        ],
      },
      {
        id: "evidence",
        label: "Evidence",
        stories: [
          {
            id: "sources",
            title: "Show where every reason comes from.",
            description:
              "Each reason in the assessment points to its source: the customer's request, the shop's rules, or the staff inspection. Product photos from the catalogue are kept apart from photos of the item that came back, so nobody mistakes one for the other.",
            decision: "Never show an AI reason without its source.",
            visual: {
              type: "image",
              media: {
                ...poster,
                src: "/images/projects/mission-control/assessment.png",
                alt: "A live AI assessment with reasons attributed to order details, staff inspection, and the customer's request.",
              },
              fit: "contain",
              zoomable: true,
            },
          },
        ],
      },
      {
        id: "decision",
        label: "Staff decision",
        stories: [
          {
            id: "approval",
            title: "Approval belongs to a person.",
            description:
              "Staff approve or reject one specific assessment. If the return details change, the AI has to assess it again, and earlier decisions stay in the history.",
            decision: "Tie every approval to the exact assessment it was based on.",
            visual: {
              type: "image",
              media: {
                ...poster,
                src: "/images/projects/mission-control/decision.png",
                alt: "The approved sample return and its recorded assessment, staff note, and decision history.",
              },
              fit: "contain",
              zoomable: true,
            },
          },
        ],
      },
      {
        id: "outcome",
        label: "Outcome",
        stories: [
          {
            id: "result",
            eyebrow: "Outcome / what was built",
            title: "A working review tool, from request to decision.",
            description:
              "I designed and built Mission Control end to end in Next.js, React and the OpenAI API: the request view, the AI assessment, the sources, and the staff decision with its history.",
            outcome: "Live and working: it runs the whole review on sample orders.",
            constraint:
              "Nobody outside the project has used it yet. Next, I'd test it with people who review returns for a living and measure how often they change the AI's suggestion.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "survue",
} satisfies Project;
