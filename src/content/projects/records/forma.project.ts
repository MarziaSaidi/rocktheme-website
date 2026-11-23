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

const sized = (file: string, alt: string, width: number, height: number): ImageMedia => ({
  kind: "image",
  src: `/images/projects/forma/${file}`,
  alt,
  width,
  height,
});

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
  shortDescription:
    "A fitness studio app for finding classes, booking with credits and managing reservations.",
  accentColor: "#166D63",
  seo: {
    title: "Forma — fitness studio app case study",
    description:
      "My Google UX Design certificate final project: a fitness studio app designed for mobile, tablet and desktop in 2023, with its front end built in 2026.",
  },
  caseStudy: {
    storyPlayback: "manual",
    // Sage and white screens: a pale green page, teal highlight.
    colors: { bg: "#e8f1ed", text: "#0f1c19", highlight: "#166d63", plate: "#d2e4dc" },
    info: {
      timeline: "2023 and 2026",
      roleNote: "Google UX Design certificate project, revisited in 2026",
      platform: "Phone, tablet and desktop",
      externalUrl: "https://forma-woad-ten.vercel.app/app.html",
      externalLabel: "Try Forma",
    },
    stages: [
      {
        id: "demo",
        label: "Overview",
        stories: [
          {
            id: "booking",
            summary:
              "A fitness booking design from 2023, revisited as a browser prototype in 2026.",
            supportingPoints: [
              "Find a class and check its cost.",
              "Book or cancel a reservation.",
              "Review credits and membership.",
            ],
            title: "The project",
            description:
              "I designed Forma during my UX certificate in 2023. The app brought class bookings, attendance and membership information into one place.\n\nIn 2026, I returned to the project and built a browser prototype. I used it to test the booking flow and find out which parts of the design needed more work.",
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
        id: "research",
        label: "Research",
        stories: [
          {
            id: "questions",
            summary: "I interviewed five people about their recent class bookings.",
            supportingPoints: [
              "Three used credit-based memberships.",
              "Two paid a monthly fee.",
              "Discussed choosing, booking, and cancelling.",
            ],
            title: "What I needed to find out",
            description:
              "The design already included a schedule, credit balance and booking confirmation. I wanted to know whether people could use those screens without an explanation.\n\nBefore testing, I spoke with five people who had recently booked fitness classes. I recruited them through family and friends. Three used credit based memberships and two paid a monthly fee.\n\nI asked about their most recent booking, what they checked before choosing a class and what happened when they needed to cancel. Where possible, they showed me the app they used.",
          },
          {
            id: "choosing",
            summary: "Time, instructor, cost, and availability shaped class choices.",
            supportingPoints: [
              "Four checked the time first.",
              "Three also checked the instructor.",
              "Two were unsure whether cancellation returned credits.",
            ],
            title: "What mattered when choosing a class",
            description:
              "Four participants checked the time first. Three also checked the instructor. Cost and availability helped them decide whether to continue with a booking.\n\nThree described opening several class pages to compare those details. Two had previously been unsure whether cancelling a class would return their credits.\n\nThese conversations helped me choose what to examine in the prototype: the information in the schedule, the credit balance at confirmation and the cancellation message.",
          },
        ],
      },
      {
        id: "testing",
        label: "Testing",
        stories: [
          {
            id: "tasks",
            summary: "Five participants tested the booking flow; two had also been interviewed.",
            supportingPoints: [
              "Find and book an evening class.",
              "Explain the remaining credits.",
              "Cancel and find the membership balance.",
            ],
            title: "Testing the booking flow",
            description:
              "I tested the prototype with five people who had experience booking fitness classes. Two had also taken part in the interviews.\n\nI asked each person to:\n\n1. Find an evening class on a given day.\n\n2. Book it and explain how many credits would remain.\n\n3. Find the reservation.\n\n4. Cancel it and explain what would happen to their credits.\n\n5. Find their membership balance.\n\nI watched where they went, asked them to explain what they expected and recorded when they needed help.",
          },
          {
            id: "schedule",
            summary: "All five participants found a suitable class without help.",
            supportingPoints: [
              "Keep time and coach together.",
              "Show credit cost and availability.",
              "No major schedule change was needed.",
            ],
            title: "The schedule gave people enough information to choose",
            description:
              "All five participants found a suitable class without help. They used the time and availability shown in the schedule to narrow their choices.\n\nI kept the class time, coach, credit cost and availability together. This part of the flow did not need a major change.",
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
        ],
      },
      {
        id: "booking-flow",
        label: "Booking",
        stories: [
          {
            id: "confirm",
            summary: "Three participants didn’t immediately know their balance after booking.",
            annotations: [
              {
                x: 60,
                y: 64,
                shot: 1,
                title: "Start with the current balance",
                body: "Show the credits available before this booking.",
              },
              {
                x: 40,
                y: 73,
                shot: 1,
                title: "Subtract the class cost",
                body: "Keep the cost in the same reading order as the calculation.",
              },
              {
                x: 70,
                y: 86,
                shot: 1,
                title: "Make the result explicit",
                body: "200 credits minus 40 leaves 160. The revised design has not yet been retested.",
              },
            ],
            title: "The credit balance needed another step",
            description:
              "Three participants could find the class cost and current balance, but did not immediately know how many credits they would have after booking.\n\nThe information was there, but they still had to do the calculation.\n\nI made the balance after booking the last line of the confirmation screen, after the current balance and the class cost.\n\nThe screen also repeats the class, time and coach so the member can check the reservation before confirming.",
            supportingPoints: [
              "Current balance · 200",
              "Class cost · 40",
              "Balance after booking · 160",
            ],
            visual: {
              type: "comparison",
              before: sized(
                "confirm-before.png",
                "The earlier booking confirmation: class cost, then your balance, then what is left after booking.",
                1040,
                980,
              ),
              after: sized(
                "confirm-after-v2.png",
                "The revised booking confirmation: current balance 200, class cost 40, balance after booking 160.",
                1040,
                980,
              ),
              beforeLabel: "Before",
              afterLabel: "After",
            },
          },
          {
            id: "cancel",
            summary: "Two participants paused because the cancellation refund wasn’t clear.",
            supportingPoints: [
              "Show the refund before confirmation.",
              "Make the return amount part of the action.",
              "Revised design; not yet retested.",
            ],
            title: "Cancellation needed to explain the refund",
            description:
              "Two participants reached the cancellation control but paused before using it. They wanted to know whether they would get their credits back.\n\nI added the refund amount before the final confirmation. After cancellation, the success message confirms that the reservation has been cancelled and the credits returned.",
            visual: {
              type: "comparison",
              before: sized(
                "cancel-before.png",
                "Before: the booked class page with a Cancel booking button that cancelled at once.",
                960,
                1740,
              ),
              after: sized(
                "cancel-after-v2.png",
                "After: a Cancel booking confirmation showing 45 credits returned, a balance of 245 after cancelling, a filled Cancel and return 45 credits button and a quieter Keep booking option.",
                1040,
                980,
              ),
              beforeLabel: "Before",
              afterLabel: "After",
            },
          },
        ],
      },
      {
        id: "membership",
        label: "Membership",
        stories: [
          {
            id: "balance",
            summary: "Three participants looked in Settings for their membership balance.",
            supportingPoints: [
              "Put the credit balance on the dashboard.",
              "Link directly to membership details.",
              "Revised design; not yet retested.",
            ],
            title: "Members looked in Settings for their balance",
            description:
              "Three participants opened Settings when asked to find their membership credits.\n\nI had separated Profile from Settings so membership activity and account controls had different places. The test showed that this distinction was not obvious to everyone.\n\nI kept the full membership information in Profile and added a credit balance on the dashboard with a link to it. Members could now reach the information from the screen they saw first.",
            visual: {
              type: "sequence",
              heading: "The balance on the dashboard, with its link to membership",
              items: [
                {
                  label: "Desktop",
                  media: sized(
                    "balance-rail.png",
                    "The desktop dashboard's balance card with Add credits and View membership.",
                    640,
                    900,
                  ),
                },
                {
                  label: "Phone",
                  media: sized(
                    "balance-phone.png",
                    "The phone dashboard with a 200 credits row and a View membership button below the next booking.",
                    780,
                    1688,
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
            id: "retest",
            summary: "The revised designs have not yet been retested.",
            supportingPoints: [
              "Repeat the tasks with three new people.",
              "Check understanding of balances and refunds.",
              "Check whether membership is easier to find.",
            ],
            title: "Checking the changes",
            description:
              "I made these changes after the sessions and haven’t tested them yet. Next, I’d ask three new people to repeat the booking, cancelling and membership tasks, and check whether they can explain the balance before booking, understand that cancelling returns their credits, and find their membership from the dashboard.\n\nThese sessions gave me evidence about specific tasks in the prototype. They did not measure long term use or how the app would work in a real studio.",
          },
          {
            id: "front-end",
            summary: "A responsive browser prototype built in HTML, CSS, and JavaScript.",
            supportingPoints: [
              "Reservations and credits save locally.",
              "Phone, tablet, and desktop layouts.",
              "Sign-in, payments, and check-in are simulated.",
            ],
            title: "Bringing the design into the browser",
            description:
              "I built the front end in HTML, CSS and JavaScript. It uses sample studio data and saves reservations and credit balances in the browser.\n\nThe prototype supports browsing classes, booking and cancellation across phone, tablet and desktop. Sign in, payments and studio check in are simulated.\n\nOn smaller screens, the content stacks into one column and navigation moves to the bottom. The next booking stays near the top, with attendance and activity history below.",
            visual: {
              type: "sequence",
              heading: "The same overview on three screens",
              items: [
                { label: "Desktop", media: overview },
                {
                  label: "Tablet",
                  media: sized(
                    "studio-ipad-device.png",
                    "Forma's overview on an 11-inch iPad with the next booking, check-in, calendar and regular classes.",
                    994,
                    1400,
                  ),
                },
                {
                  label: "Phone",
                  media: sized(
                    "studio-iphone-device.png",
                    "Forma's overview on an iPhone with the next booking, check-in and the monthly calendar in one column.",
                    667,
                    1400,
                  ),
                },
              ],
            },
          },
        ],
      },
      {
        id: "outcome",
        label: "What changed",
        stories: [
          {
            id: "result",
            summary: "Testing led to three changes at the point of decision.",
            supportingPoints: [
              "Balance after booking.",
              "Refund before cancellation.",
              "Membership access from the dashboard.",
            ],
            title: "What changed",
            description:
              "Testing led to three changes: showing the balance after booking, explaining credit returns before cancellation and adding a direct route to membership information.\n\nThe main issue was where information appeared in the flow. People needed to understand the cost before confirming and the refund before cancelling. I moved those answers to the point where they were making the decision.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "kairo",
} satisfies Project;
