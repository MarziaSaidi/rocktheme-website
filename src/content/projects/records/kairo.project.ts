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
    // Ice-blue screens: a pale blue page, blue highlight.
    colors: { bg: "#e8eff9", text: "#0d1424", highlight: "#2c5cb4", plate: "#d2dff1" },
    info: {
      about: {
        summary:
          "An interactive product demo that adapts to what a visitor needs, using Calendly as the example product.",
        description:
          "Kairo explores how software could introduce itself differently to different visitors. A visitor describes a scheduling need, tries a generated Calendly demo and asks for changes. The prototype composes scenarios from supported product capabilities, while application code controls availability and booking behavior. Example bookings do not create real reservations or emails.",
        contribution:
          "I designed and built this independent project end to end, covering the product concept, interaction flow, AI integration and front end in Next.js, React and TypeScript. I implemented specification validation and follow-up refinement. So far, I am the only person who has tested it.",
      },
      timeline: "2026",
      roleNote: "Independent project",
      status: "Live prototype",
      deliverables: {
        design: "Interaction and demo flow",
        code: "Full app in Next.js with Claude",
      },
      platform: "Web",
      projectType: "Independent prototype",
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
            summary: "Turn a visitor’s own words into a working product demo.",
            supportingPoints: [
              "Describe a need.",
              "Try the generated workflow.",
              "Ask for a change.",
            ],
            title: "Type what you need. Get a working demo.",
            description:
              "Kairo turns a visitor's description of their need into a working demo of a real product, with Calendly as the example. I designed and built it, from the idea to the code. The recording shows a demo being generated, booked and then changed.",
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
            annotations: [
              {
                x: 43,
                y: 39,
                title: "Start with their own words",
                body: "The visitor describes what they do and need, rather than choosing from a feature list.",
              },
              {
                x: 73,
                y: 39,
                title: "Turn the context into a demo",
                body: "Evolve uses that description to generate a workflow grounded in Calendly’s real capabilities.",
              },
              {
                x: 44,
                y: 80,
                title: "Let them try the workflow",
                body: "The generated example lets visitors select a time and continue through the booking steps. This prototype has only been tested by me so far.",
              },
            ],
            summary: "A dentist, recruiter, and conservator need different scheduling workflows.",
            supportingPoints: [
              "Start with the visitor’s words.",
              "Use Calendly as the example product.",
              "Generate a scenario for their context.",
            ],
            title: "What if software could introduce itself differently to everyone?",
            description:
              "Product demos show every visitor the same thing. A dentist, a recruiter and a conservator might all need a scheduling tool, but for different reasons. Using Calendly, I built one system that turns each visitor's own words into a demo of their workflow, with no hand-made demo per audience.",
            decision: "Start from the visitor's words, not from a list of features.",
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
            summary: "Let the model choose the scenario and keep the behavior in code.",
            supportingPoints: [
              "Choose from real Calendly capabilities.",
              "Validate the typed specification.",
              "Calculate times and booking state in code.",
            ],
            title: "The model picks the features. The code makes them work.",
            description:
              "A generated demo is useless if it shows features the product doesn't have. Claude chooses only from Calendly's real capabilities (availability, invitee questions, reminders, group scheduling) and returns a typed spec. Schema checks reject anything else. The app's own code then works out the times and keeps the booking consistent.",
            decision: "Let the model compose the scenario and keep the behaviour in code.",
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
            summary: "Change the lesson duration and buffer while keeping the useful context.",
            supportingPoints: [
              "Update to a 60-minute lesson.",
              "Add a 30-minute buffer.",
              "Keep the student question and reminder.",
            ],
            title: "Ask for a change. The demo keeps what still fits.",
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
            summary: "Confirm the example while making its limits explicit.",
            supportingPoints: [
              "Retain the time, student level, and reminder.",
              "Clearly label the booking as a demo.",
              "Create no real booking or email.",
            ],
            title: "Book it, with a clear note that it isn't real.",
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
      {
        id: "outcome",
        label: "Outcome",
        stories: [
          {
            id: "result",
            summary: "Designed and built end to end; only tested by me so far.",
            supportingPoints: [
              "Generate a working demo from a sentence.",
              "Refine the scenario on request.",
              "Next: compare understanding against a standard tour.",
            ],
            eyebrow: "Outcome / what was built",
            title: "One system, a different demo for every visitor.",
            description:
              "Kairo generates a working, bookable demo from a sentence, and changes it on request without losing what the visitor already chose.",
            outcome: "Live and working, designed and engineered end to end.",
            constraint:
              "So far I'm the only one who has tried it. Next, I'd test whether visitors who get a demo built for them understand the product faster than with a standard tour.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "quill-and-pigeon",
} satisfies Project;
