import type { ImageMedia, Project, VideoMedia } from "../project.types";

const image = (file: string, alt: string): ImageMedia => ({
  kind: "image",
  src: `/images/projects/forma/${file}`,
  alt,
  width: 1600,
  height: 870,
});

const poster = image(
  "demo-poster.png",
  "Forma's member overview on desktop: the next booking, studio check-in, a monthly calendar and the credit balance.",
);

const demo: VideoMedia = {
  kind: "video",
  src: "/media/projects/forma/booking-demo.mp4",
  title: "Forma: open the studio app, find a class, check the cost and book it",
  poster,
};

export const formaProject = {
  id: "forma",
  slug: "forma",
  title: "Forma",
  order: 9,
  year: 2023,
  category: "Fitness app",
  role: ["UX/UI design", "Front end"],
  featured: true,
  enabled: true,
  contentStatus: "draft",
  placeholderFields: [],
  homepageImage: poster,
  caseStudyUrl: "/work/forma",
  visualEmphasis: "standard",
  scenePlacement: "far",
  accentBehavior: "project",
  shortDescription:
    "I designed a studio membership app for phone, tablet and desktop, then built its front end.",
  accentColor: "#166D63",
  seo: {
    title: "Forma — fitness studio app case study",
    description:
      "My Google UX Design certificate final project: a fitness studio app designed for mobile, tablet and desktop in 2023, with its front end built in 2026.",
  },
  caseStudy: {
    storyPlayback: "manual",
    // The app's own deep teal on sage, sampled from its screens.
    world: {
      base: "#070d0c",
      glow: "#166d63",
      glowSoft: "#9cc7b6",
      accent: "#8fd6c4",
      plate: "#0f1817",
    },
    info: {
      timeline: "Designed spring 2023 · built 2026",
      roleNote: "Google UX Design certificate, final project",
      status: "Live front-end prototype",
      deliverables: {
        design: "App design for mobile, tablet and desktop",
        code: "Front end in HTML, CSS and JavaScript",
      },
      platform: "Mobile, tablet and desktop",
      projectType: "Course project · case-study draft",
      tools: ["HTML", "CSS", "JavaScript"],
      externalUrl: "https://forma-woad-ten.vercel.app/app.html",
      externalLabel: "Open the app",
    },
    stages: [
      {
        id: "demo",
        label: "Product demo",
        stories: [
          {
            id: "booking",
            title: "Find a class, see what it costs, book it.",
            description:
              "A recording of the live app with its sample member: open the overview, browse the week's classes, open Yoga Flow and book it. The balance drops from 200 to 160 credits. Nothing is paid; the bookings and credits are stored in the browser.",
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
        id: "brief",
        label: "The brief",
        stories: [
          {
            id: "capstone",
            eyebrow: "The starting point",
            title: "One studio app, on every screen a member uses.",
            description:
              "Forma was my final project for the Google UX Design certificate in spring 2023: an app for a fitness studio's members, designed for phone, tablet and desktop. Members come to it to book a class, check in at the studio and keep track of how they move. In 2026 I built its front end, so the design now runs in a browser.",
            decision:
              "Design the member's everyday tasks first, and fit each screen size around them.",
            visual: {
              type: "image",
              media: image(
                "welcome.png",
                "Forma's welcome screen on desktop with the studio's brand panel and options to create an account, sign in or explore.",
              ),
              fit: "contain",
              zoomable: true,
            },
          },
        ],
      },
      {
        id: "screens",
        label: "Three screens",
        layout: "pair",
        stories: [
          {
            id: "tablet",
            eyebrow: "Tablet",
            title: "The same overview, rearranged for the hand.",
            description:
              "On a tablet the sidebar gives way to a bottom bar within thumb reach. The next booking and check-in stay at the top, and the calendar and regular classes sit side by side.",
            decision: "Keep the order of tasks the same on every screen; only the layout changes.",
            visual: {
              type: "image",
              media: image(
                "studio-ipad.png",
                "Forma's overview on an 11-inch iPad with the next booking, check-in, calendar and regular classes.",
              ),
              fit: "contain",
              zoomable: true,
            },
          },
          {
            id: "phone",
            eyebrow: "Phone",
            title: "One column, next booking first.",
            description:
              "On a phone everything stacks into one column. The next class and its booking come first, check-in follows, and the month's training days sit below.",
            decision: "Put what the member does today above what they did this month.",
            visual: {
              type: "image",
              media: image(
                "studio-iphone.png",
                "Forma's overview on an iPhone with the next booking, check-in and the monthly calendar in one column.",
              ),
              fit: "contain",
              zoomable: true,
            },
          },
        ],
      },
      {
        id: "booking-flow",
        label: "Booking",
        stories: [
          {
            id: "schedule",
            title: "Show the cost and the spots before the tap.",
            description:
              "Each class in the schedule shows its credit cost, the time, the coach and whether there's room, a waitlist or a cancellation. Members can compare classes without opening each one.",
            decision: "Put cost and availability on the schedule, not only in the details.",
            visual: {
              type: "image",
              media: image(
                "schedule.png",
                "The class schedule for Monday with credit costs, coaches, open spots, a waitlist and a cancelled class.",
              ),
              fit: "contain",
              zoomable: true,
            },
          },
          {
            id: "confirm",
            title: "Say what's left before anything is spent.",
            description:
              "The confirmation repeats the class, time and coach, then shows the cost, the current balance and what remains after booking. Once booked, the class shows the member's spot in the room and a way to cancel with the credits returned.",
            decision: "Show the balance after booking on the confirm step.",
            visual: {
              type: "image",
              media: image(
                "confirm.png",
                "The booking confirmation for Yoga Flow: 40 credits from a balance of 200, leaving 160.",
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
            eyebrow: "Outcome / what was built",
            title: "A working front end of the 2023 design.",
            description:
              "I built Forma in plain HTML, CSS and JavaScript, with no framework. It covers sign-up and sign-in, the overview, the class schedule, booking, cancelling, waitlists, credit packages, check-in, activity, goals and an editable profile, on phone, tablet and desktop.",
            outcome: "Live and working on sample studio data.",
            constraint:
              "It's a front end only: sign-in, payments and check-in are simulated in the browser. Next, it would need a real studio back end and testing with members who book classes every week.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "survue",
} satisfies Project;
