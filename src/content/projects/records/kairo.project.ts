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
const pianoRequest = image(
  "piano-request.png",
  "The visitor types a piano-teaching request while the default recorded dentist example is still visible below, before generation.",
);
const pianoGenerated = image(
  "piano-generated.png",
  "The generated Piano Trial Lesson (30 min) workflow replaces the recorded starter example. The cleared input above displays its dentist placeholder.",
);
const demo: VideoMedia = {
  kind: "video",
  src: "/media/projects/kairo/product-demo-refinement.mp4",
  title: "Kairo: describe a need, evolve a demo, interact and refine it",
  poster: pianoGenerated,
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
      status: "Built · live prototype",
      deliverables: {
        design: "Interaction and demo flow",
        code: "Full app in Next.js with Claude",
      },
      platform: "Web",
      projectType: "Independent prototype",
      externalUrl: "https://kairo-one-theta.vercel.app/",
      externalLabel: "Try Kairo",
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
        label: "Overview",
        stories: [
          {
            id: "live-experience",
            summary:
              "One recorded journey: a piano teacher requests a trial lesson, tries it, then changes its duration and buffer.",
            supportingPoints: [
              "Start: a 30-minute trial with a student-level question and reminder.",
              "Refine: a 60-minute lesson with 30 minutes afterward.",
              "Finish: review and confirm a simulated booking.",
            ],
            title: "Type what you need. Get a working demo.",
            description:
              "Kairo turns a visitor’s description of a need into an interactive product demo, using Calendly as the example. This recording follows a fictional piano teacher who requests a 30-minute trial lesson, asks students their level and includes a reminder.\n\nThe visitor tries the generated flow, requests a 60-minute lesson with a 30-minute buffer, then completes the revised example. No real reservation or email is created. The recording trims part of the generation wait; it does not demonstrate typical response time.",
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
        id: "problem",
        label: "The Problem",
        stories: [
          {
            id: "fixed-tour",
            summary:
              "People evaluating scheduling software have different tasks, even when they need the same features. A fixed tour starts from the features.",
            supportingPoints: [
              "A piano teacher and a dentist need the same scheduling capabilities.",
              "A standard tour shows both of them the same thing.",
              "My hypothesis: their own task is a better starting point.",
            ],
            title: "Every visitor gets the same tour, whatever they came to do",
            description:
              "People evaluating scheduling software can have different tasks even when they need the same underlying capabilities. A product tour usually walks every visitor through the same features in the same order.\n\nI wanted to know whether a visitor’s own description of their task could be a better starting point. This is a product hypothesis, not a finding from user research.",
          },
        ],
      },
      {
        id: "interaction",
        label: "Key Solutions",
        stories: [
          {
            id: "different-contexts",
            anchorAliases: ["strategy"],
            annotations: [
              {
                x: 43,
                y: 39,
                shot: 0,
                title: "Start from the visitor’s task",
                body: "The visitor describes a piano trial, student-level question and reminder. The dentist example below is the recorded starter, before generation.",
              },
              {
                x: 33,
                y: 83,
                shot: 1,
                title: "The generated scenario replaces the starter",
                body: "The preview now shows Piano Trial Lesson (30 min), with time selection followed by student details, a reminder and review.",
              },
              {
                x: 43,
                y: 39,
                shot: 1,
                title: "The upper field has been cleared",
                body: "After generation, the input returns to its dentist placeholder. This is example text, not the active scenario. The piano workflow below retains the submitted context.",
              },
            ],
            summary:
              "My hypothesis: a visitor can understand a scheduling product through a workflow built around their own task.",
            supportingPoints: [
              "Use a piano lesson as the worked example.",
              "Replace the recorded starter with a generated workflow.",
              "Compare usefulness with a standard tour in a future test.",
            ],
            title: "Start from the visitor’s words, not a feature list",
            description:
              "People evaluating scheduling software can have different tasks even when they need the same underlying capabilities. I explored whether a visitor’s own description could provide a better starting point than a fixed tour.\n\nThe worked example is a piano teacher requesting a trial lesson, a student-level question and a reminder. The first screen shows the typed request above a recorded starter example; the second shows the generated piano workflow.\n\nThe main input is cleared after successful generation, so its dentist placeholder appears again. It does not replace the submitted piano context. This placeholder is a presentation ambiguity in the app; the active scenario is identified in the generated preview.",
            decision: "Start from the visitor's words, not from a list of features.",
            visual: {
              type: "sequence",
              heading: "The same piano request, before and after generation",
              items: [
                { label: "Request", media: pianoRequest },
                { label: "Generated piano workflow", media: pianoGenerated },
              ],
            },
          },
          {
            id: "refinement",
            summary:
              "The follow-up changes the piano lesson’s duration and buffer. It retains scenario context and starts fresh booking selections.",
            supportingPoints: [
              "Change: 30 minutes becomes 60, with a 30-minute buffer.",
              "Retain: piano context, student question and reminder.",
              "Reset: selected time and entered answers for the revised example.",
            ],
            title: "Keep the scenario context; restart the booking",
            description:
              "The visitor requests “Make the trial lesson 60 minutes and leave 30 minutes after each lesson.” Kairo sends that request with the earlier piano-teaching context. In the recorded revision, the student-level question and reminder remain part of the scenario.\n\nA successful revision initializes a fresh workflow. The selected time and entered answers are reset, so the visitor chooses again against the new constraints. Retaining the scenario is different from preserving booking selections.\n\nThat choice avoids carrying an incompatible selection into the revised lesson, but it asks the visitor to repeat inputs.",
            annotations: [
              {
                x: 75,
                y: 62,
                title: "Change two constraints",
                body: "The request specifies a 60-minute trial and 30 minutes after each lesson; it is sent with the earlier scenario context.",
              },
              {
                x: 44,
                y: 67,
                title: "Make the reset explicit",
                body: "The interface says a revision starts a fresh example. Booking selections and answers are reset after a successful update.",
              },
              {
                x: 27,
                y: 82,
                title: "This is the pre-update example",
                body: "The 30-minute piano lesson remains visible while the refinement is being entered. The next review screen shows the revised 60-minute version.",
              },
            ],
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
            summary:
              "The visitor completes the revised 60-minute piano example and sees a confirmation that explicitly creates no real booking or email.",
            supportingPoints: [
              "Retain the time, student level, and reminder.",
              "Clearly label the booking as a demo.",
              "Create no real booking or email.",
            ],
            title: "Confirm the example without implying a real booking",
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
        id: "engineering",
        label: "Process",
        stories: [
          {
            id: "grounded-composition",
            summary:
              "I let Claude compose a scenario from a defined capability set, while the application controls booking behavior.",
            supportingPoints: [
              "Product pack: constrain the features the demo may use.",
              "Specification checks: validate the generated steps and options.",
              "Application code: calculate availability and hold booking state.",
            ],
            title: "The model picks the features. The code makes them work.",
            description:
              "I separated scenario composition from interactive behavior. A product pack defines the capabilities and options a demo can use. Claude returns a typed scenario and steps, rather than arbitrary executable UI. Schema and capability checks run before the result is rendered.\n\nIf the specification fails, the server sends the issues back for one repair attempt. A second failed result is rejected. This provides a defined check against unsupported features; it does not prove that every generated sentence is correct.\n\nThe application calculates available times from the duration, buffer and busy intervals in the demo, and manages selections, required answers, review and confirmation. The tradeoff is flexibility: the model can compose supported modules, but it cannot invent a new interaction outside them.",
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
        id: "challenge",
        label: "Challenge",
        stories: [
          {
            id: "generation-recovery",
            title: "A failed update should not erase a working demo",
            summary:
              "If refinement fails, the implementation keeps the current example and the visitor’s request available.",
            supportingPoints: [
              "Show progress and disable duplicate submissions while waiting.",
              "Replace the demo only after a successful, validated response.",
              "On failure, show an error and preserve the current experience.",
            ],
            description:
              "The generation controls show a busy state while a request is running. For refinement, the current demo is only replaced after a successful response passes schema parsing.\n\nIf the request fails, the error says “We couldn’t revise this demo. Your current experience is still available.” The existing demo and entered refinement remain in place. The visitor can keep using the example or try the request again.",
          },
        ],
      },
      {
        id: "outcome",
        label: "Outcome",
        stories: [
          {
            id: "result",
            summary:
              "I built generation, refinement and a complete simulated workflow. Whether this improves product understanding remains untested with other people.",
            supportingPoints: [
              "Delivered: a working, context-based product demo.",
              "Evidence: the recorded piano journey and implementation.",
              "Next: compare product understanding with a standard tour.",
            ],
            eyebrow: "Outcome / what was built",
            title: "Built end to end. Ready for user testing.",
            description:
              "The prototype turns a visitor’s request into an interactive demo and accepts follow-up refinements. The recorded piano example shows the generated scenario, changed constraints, fresh selections, review and simulated confirmation.\n\nThe project demonstrates product design and engineering scope. It has not yet shown whether visitors understand a product better through a personalized example than through a standard tour.",
            outcome: "Live and working, designed and engineered end to end.",
            constraint: "So far, I am the only person who has tested the prototype.",
            next: "Compare the same scheduling task in Kairo and a standard tour with prospective users. Check whether they can explain the capabilities, complete the task and distinguish a simulated booking from a real one. Report misunderstandings and recovery behavior as well as successful tasks.",
          },
        ],
      },
      {
        id: "takeaways",
        label: "My Takeaways",
        layout: "faq",
        stories: [
          {
            id: "ai-where-it-helps",
            title: "I keep AI in the part it’s good at.",
            description:
              "Claude composes the scenario from a fixed set of capabilities; application code calculates availability and holds the booking state. The model can’t invent an interaction that doesn’t exist, which costs some flexibility but keeps the demo honest about what the product does.",
          },
          {
            id: "design-the-failure",
            title: "I design the failure, not only the happy path.",
            description:
              "If a refinement fails, the working demo and the visitor’s request stay on screen with a plain message. A new demo replaces the old one only after it passes validation.",
          },
          {
            id: "context-vs-selections",
            title: "I separate what someone asked for from what they picked.",
            description:
              "A revision keeps the scenario, like the piano lesson, the student question and the reminder, but resets the chosen time and answers. That stops an old selection from carrying into a lesson it no longer fits.",
          },
          {
            id: "label-the-simulation",
            title: "I make a simulation look like a simulation.",
            description:
              "The confirmation says plainly that no real booking or email was created, so a demo can’t be mistaken for the product doing something real.",
          },
          {
            id: "differently",
            title: "What I’d do differently",
            description:
              "I’d put Kairo in front of other people much earlier. So far I’m the only one who has tested it, so I can show that it works, not that it helps visitors understand a product better than a standard tour.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "quill-and-pigeon",
} satisfies Project;
