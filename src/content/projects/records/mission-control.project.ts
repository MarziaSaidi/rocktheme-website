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
  shortDescription: "AI prepares the return review. Staff make the final decision.",
  accentColor: "#A22371",
  seo: {
    title: "Mission Control — returns review case study",
    description:
      "A working returns-review prototype where AI prepares an assessment and staff approve or reject the return.",
  },
  caseStudy: {
    storyPlayback: "manual",
    info: {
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
              "A recorded workflow using sample order data: inspect the request, generate an AI assessment, review its reasoning, and record a staff decision. Approval saves a decision against that assessment version; it does not issue a payment.",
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
        id: "evidence",
        label: "Evidence",
        stories: [
          {
            id: "sources",
            title: "Keep evidence visible.",
            description:
              "Customer requests, shop rules, and staff inspection have clear sources. Product reference photos are kept separate from evidence of the returned item's condition.",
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
              "Staff approve or reject a specific assessment version. Changing the return details requires reassessment; earlier decisions remain in the case history.",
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
    ],
  },
  nextProjectSlug: "survue",
} satisfies Project;
