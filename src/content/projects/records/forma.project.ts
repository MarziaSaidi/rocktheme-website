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

const overview = image(
  "overview.png",
  "Forma's member overview on desktop with the next booking and studio check-in at the top, and attendance and monthly activity below.",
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
  role: ["UX/UI design and front end"],
  featured: true,
  enabled: true,
  contentStatus: "draft",
  placeholderFields: [],
  homepageImage: poster,
  caseStudyUrl: "/work/forma",
  visualEmphasis: "standard",
  scenePlacement: "far",
  accentBehavior: "project",
  shortDescription: "A fitness studio app for booking classes and managing a membership.",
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
      timeline: "Designed in 2023. Built in 2026.",
      roleNote: "Google UX Design certificate final project",
      platform: "Phone, tablet and desktop",
      externalUrl: "https://forma-woad-ten.vercel.app/app.html",
      externalLabel: "Open Forma",
    },
    stages: [
      {
        id: "demo",
        label: "Overview",
        stories: [
          {
            id: "booking",
            title: "My final project for the Google UX Design certificate",
            description:
              "Forma was my final project for the Google UX Design certificate. I designed an app where studio members could book classes, check their attendance and keep track of their membership credits.\n\nIn 2026, I returned to the project and built a browser prototype.",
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
        id: "dashboard",
        label: "Dashboard",
        stories: [
          {
            id: "dashboard-priority",
            title: "Deciding what belonged on the dashboard",
            description:
              "The app included bookings, attendance, fitness goals and membership information. I needed to decide which of those should appear first.\n\nI put the next booking and studio check in at the top. A member arriving for a class could find those without scrolling through their activity history. Attendance and monthly activity sit below.\n\nMy notes also included workout recommendations and wearable insights. Those were part of the concept, but I did not build an AI service or connect a wearable.",
            visual: { type: "image", media: overview, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "booking-flow",
        label: "Booking",
        stories: [
          {
            id: "schedule",
            title: "Showing enough information to choose a class",
            description:
              "I put the time, coach, credit cost and availability directly in the class schedule.\n\nMembers can see whether a class has open spots, a waitlist or has been cancelled before opening its details. They can also compare the credit costs of different classes from the same screen.",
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
            title: "Making the credit cost clear",
            description:
              "Before a member confirms a booking, the app shows their current balance, the class cost and what they will have left.\n\nFor example, a member booking a 40 credit class with a balance of 200 sees that their remaining balance will be 160.\n\nI included the class name, time and coach on that screen so the member can check the reservation before spending credits. After booking, they can view or cancel it. Cancelling returns the credits in the prototype.",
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
        id: "profile",
        label: "Profile",
        stories: [
          {
            id: "profile-settings",
            title: "Separating Profile from Settings",
            description:
              "I gave Profile and Settings different jobs.\n\nProfile holds information about the member’s participation at the studio, including credits, stats and membership activity. Settings holds account controls.\n\nThis kept membership information together instead of mixing it with account management.",
          },
        ],
      },
      {
        id: "screens",
        label: "Screens",
        stories: [
          {
            id: "responsive",
            title: "Designing for different screens",
            description:
              "On desktop, I used a sidebar and placed sections beside each other. On phone, the content stacks into one column and navigation sits at the bottom.\n\nThe next booking stays near the top in each layout. I kept the main tasks in the same order while changing how they fit the screen.",
            visual: {
              type: "sequence",
              heading: "The same overview on three screens",
              items: [
                { label: "Desktop", media: overview },
                {
                  label: "Tablet",
                  media: image(
                    "studio-ipad.png",
                    "Forma's overview on an 11-inch iPad with the next booking, check-in, calendar and regular classes.",
                  ),
                },
                {
                  label: "Phone",
                  media: image(
                    "studio-iphone.png",
                    "Forma's overview on an iPhone with the next booking, check-in and the monthly calendar in one column.",
                  ),
                },
              ],
            },
          },
        ],
      },
      {
        id: "build",
        label: "Build",
        stories: [
          {
            id: "front-end",
            title: "Building the app",
            description:
              "I built the front end with HTML, CSS and JavaScript. The prototype uses sample classes and saves bookings and credit balances in the browser.\n\nSomeone can browse the schedule, book a class and cancel it. Sign in, payments and studio check in are simulated.",
            visual: {
              type: "image",
              media: image(
                "booked.png",
                "A booked Forma class showing the member's spot and an option to cancel with the credits returned.",
              ),
              fit: "contain",
              zoomable: true,
            },
          },
        ],
      },
      {
        id: "outcome",
        label: "Result",
        stories: [
          {
            id: "result",
            title: "What I can say about the result",
            description:
              "I finished the interface across three screen sizes and built a working booking flow.",
            outcome:
              "I did not conduct user research or usability testing, so I cannot say whether the design improved the booking experience. I would need to test that with people who regularly attend studio classes.",
            next: "The first things I would check are whether they can choose a class from the schedule, understand the credit balance and find a reservation to cancel.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "survue",
} satisfies Project;
