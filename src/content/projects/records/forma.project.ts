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
  "Forma's member overview on desktop: the next booking with the member's mat, studio check-in, the rest of today's classes and the credit balance.",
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
  "Forma's member overview on desktop with the next booking and studio check-in at the top, the credit balance beside them and the monthly calendar below.",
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
    "I tested a fitness booking prototype and revised three points of confusion: credit balances, cancellation refunds and membership access.",
  accentColor: "#166D63",
  seo: {
    title: "Forma — fitness studio app case study",
    description:
      "A Google UX Design certificate project revisited as a browser prototype: five usability participants informed changes to booking balances, refunds and membership access. Revisions not yet retested.",
  },
  caseStudy: {
    storyPlayback: "manual",
    // Sage and white screens: a pale green page, teal highlight.
    colors: { bg: "#e8f1ed", text: "#0f1c19", highlight: "#166d63", plate: "#d2e4dc" },
    info: {
      about: {
        summary:
          "A fitness studio app for finding classes, booking with membership credits and managing reservations.",
        description:
          "Forma brings class schedules, bookings, attendance and membership information into one app for fitness studio members. I started it as a Google UX Design certificate project in 2023. In 2026, I built a responsive browser prototype to examine how people choose classes, understand their credits and manage reservations.",
        contribution:
          "I designed the experience and built the front end in HTML, CSS and JavaScript. I interviewed five recent fitness-class bookers and tested the prototype with five participants, then revised booking balances, cancellation refunds and membership access. Those revisions have not yet been retested.",
      },
      timeline: "Design · 2023; prototype and testing · 2026",
      status: "Built · prototype",
      roleNote: "Google UX Design certificate project, revisited in 2026",
      platform: "Phone, tablet and desktop",
      projectType: "Google UX Design certificate project",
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
              "All five participants found a class without help. Later tasks revealed three points of confusion.",
            supportingPoints: [
              "3 of 5 didn’t immediately know their balance after booking.",
              "2 of 5 paused because the cancellation refund was unclear.",
              "3 of 5 looked in Settings for their membership balance.",
            ],
            title: "Finding a class was only the first step",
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
            anchorAliases: ["choosing"],
            summary:
              "I interviewed five recent fitness-class bookers, recruited through family and friends, to choose what to test.",
            supportingPoints: [
              "Four checked class times first.",
              "Three also checked the instructor.",
              "Two were unsure about cancellation credits.",
            ],
            title: "Use booking experiences to choose the test tasks",
            description:
              "The design already included a schedule, credit balance and booking confirmation. I wanted to know whether people could use those screens without an explanation.\n\nBefore testing, I spoke with five people who had recently booked fitness classes. I recruited them through family and friends. Three used credit based memberships and two paid a monthly fee.\n\nI asked about their most recent booking, what they checked before choosing a class and what happened when they needed to cancel. Where possible, they showed me the app they used.\n\nFour participants checked the time first. Three also checked the instructor. Cost and availability helped them decide whether to continue with a booking.\n\nThree described opening several class pages to compare those details. Two had previously been unsure whether cancelling a class would return their credits.\n\nThese conversations helped me choose what to examine in the prototype: the information in the schedule, the credit balance at confirmation and the cancellation message.",
          },
        ],
      },
      {
        id: "testing",
        label: "Testing",
        stories: [
          {
            id: "schedule",
            anchorAliases: ["tasks"],
            summary:
              "Five people tried class selection, booking, cancellation and membership tasks. Two had also taken part in the interviews.",
            supportingPoints: [
              "I observed navigation, expectations and when help was needed.",
              "All five found a suitable class without help.",
              "I kept time, coach, credit cost and availability together.",
            ],
            title: "Keep the schedule; examine what happens next",
            description:
              "I tested the prototype with five people who had experience booking fitness classes. Two had also taken part in the interviews.\n\nI asked each person to:\n\n1. Find an evening class on a given day.\n\n2. Book it and explain how many credits would remain.\n\n3. Find the reservation.\n\n4. Cancel it and explain what would happen to their credits.\n\n5. Find their membership balance.\n\nI watched where they went, asked them to explain what they expected and recorded when they needed help.\n\nAll five participants found a suitable class without help. They used the time and availability shown in the schedule to narrow their choices.\n\nI kept the class time, coach, credit cost and availability together. This part of the flow did not need a major change.",
            visual: {
              type: "image",
              media: image(
                "schedule.png",
                "The class schedule for Monday with day tiles, time filters, credit costs, coaches, open spots, a waitlist and a cancelled class.",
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
            summary:
              "3 of 5 participants found the class cost and current balance, but didn’t immediately know what would remain.",
            annotations: [
              {
                x: 60,
                y: 51,
                shot: 1,
                title: "Start with the current balance",
                body: "Show the credits available before this booking.",
              },
              {
                x: 40,
                y: 58,
                shot: 1,
                title: "Subtract the class cost",
                body: "Keep the cost in the same reading order as the calculation.",
              },
              {
                x: 70,
                y: 68,
                shot: 1,
                title: "Clarify the result label",
                body: "Replace “Left after booking” with “Balance after booking,” after the current balance and cost. The revision has not yet been retested.",
              },
            ],
            title: "Make the remaining balance easier to identify",
            description:
              "Three participants could find the class cost and current balance, but did not immediately know how many credits they would have after booking.\n\nThe earlier screen already showed “Left after booking.” Its presence did not mean that everyone understood it immediately. I treated this as a hierarchy and reading-order problem.\n\nI reordered the figures as current balance, class cost and balance after booking, and changed “Left after booking” to “Balance after booking.” The screen also repeats the class, time, coach and mat so the member can check the reservation before confirming.\n\nThe revision has not yet been retested, so I do not know whether the new order and label resolve the confusion.",
            supportingPoints: [
              "Finding: “Left after booking” was already shown, but was not immediately understood.",
              "Change: reorder the figures and clarify the result label.",
              "Status: revised design; not yet retested.",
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
                "The revised booking confirmation: current balance 200, class cost −40, balance after booking 160, then the cancellation rule above Confirm · 40 credits.",
                976,
                1248,
              ),
              beforeLabel: "Before",
              afterLabel: "After",
            },
          },
          {
            id: "cancel",
            summary:
              "2 of 5 participants reached cancellation but paused because they didn’t know whether their credits would return.",
            supportingPoints: [
              "Finding: the consequence of cancelling was unclear.",
              "Change: show the refund before confirmation and in the action label.",
              "Status: revised design; not yet retested.",
            ],
            title: "Explain the refund before someone cancels",
            description:
              "Two participants reached the cancellation control but paused before using it. They wanted to know whether they would get their credits back.\n\nI added a confirmation step that puts the refund amount above the final action and repeats it in the button. The member can check the consequence before committing, or choose “Keep booking.” After cancellation, the success message confirms that the reservation has been cancelled and the credits returned.\n\nThe current build also follows a studio cancellation rule: inside 8 hours of class, half the credits come back. The screen gives that reason under the balance, so cancelling Engine Intervals that afternoon reads “Cancel and return 23 credits.”\n\nThis change has not yet been retested.",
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
                "After: a Cancel booking confirmation showing 23 credits returned, a balance of 223 after cancelling, the reason that half of the 45 credits come back within 8 hours, a filled Cancel and return 23 credits button and a quieter Keep booking option.",
                976,
                1156,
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
            summary:
              "3 of 5 participants opened Settings when asked to find their membership balance. The Profile/Settings distinction wasn’t obvious.",
            supportingPoints: [
              "Finding: people looked outside the intended destination.",
              "Change: keep details in Profile and add a dashboard link.",
              "Status: revised design; not yet retested.",
            ],
            title: "Give membership a route from the dashboard",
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
                    "The desktop dashboard's side rail: a balance card with 200 credits, 340 points, Add credits and Membership, above the rest of today's classes.",
                    600,
                    1080,
                  ),
                },
                {
                  label: "Phone",
                  media: sized(
                    "balance-phone.png",
                    "The phone dashboard with a 200 credits row and a View membership button below the next booking and studio check-in.",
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
        label: "Build and next test",
        stories: [
          {
            id: "retest",
            summary: "The revised designs have not yet been retested.",
            supportingPoints: [
              "Plan: repeat the tasks with three new people.",
              "Check whether they can explain the remaining balance and refund.",
              "Check whether they find membership from the dashboard without help.",
            ],
            title: "The next test needs to check understanding",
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
              "I built the front end in HTML, CSS and JavaScript. It uses sample studio data and saves reservations and credit balances in the browser.\n\nThe prototype supports browsing classes, booking and cancellation across phone, tablet and desktop. Sign in, payments and studio check in are simulated.\n\nOn smaller screens, the content stacks into one column and navigation moves to the bottom. The next booking stays near the top, with attendance and activity history below.\n\nIn December 2026 I gave the prototype a new visual style. The “before” screens on this page show the version participants tested; the rest show the current build.",
            visual: {
              type: "sequence",
              heading: "The same overview on three screens",
              items: [
                { label: "Desktop", media: overview },
                {
                  label: "Tablet",
                  media: sized(
                    "studio-ipad-device.png",
                    "Forma's overview on an 11-inch iPad with the next booking and its mat, check-in, the credit balance, the calendar and regular classes.",
                    994,
                    1400,
                  ),
                },
                {
                  label: "Phone",
                  media: sized(
                    "studio-iphone-device.png",
                    "Forma's overview on an iPhone with the next booking and the member's mat in one column, above the tab bar.",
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
            summary:
              "The sessions informed three revisions. They do not establish whether the revised flow is easier to use.",
            supportingPoints: [
              "Booking: reorder the figures and clarify the balance label.",
              "Cancellation: explain the refund before the action.",
              "Membership: add a route from the dashboard.",
            ],
            title: "Three revisions, ready for a second test",
            description:
              "Testing led to three changes: reordering the booking figures and clarifying the balance label, adding a cancellation confirmation that explains the refund, and adding a direct route to membership information.\n\nThe sessions showed that information could be present without being understood or found at the right moment. I revised its order, wording and location. A second test is needed to find out whether those choices help.",
            outcome:
              "A revised browser prototype, informed by five usability participants. The revised designs have not yet been retested.",
            next: "Repeat the tasks with three new people and record whether they can explain the remaining balance, predict the credit refund and find membership without help. Report any remaining confusion alongside successful tasks.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "kairo",
} satisfies Project;
