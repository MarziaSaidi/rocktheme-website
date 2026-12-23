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
              "I designed Forma in 2023 and rebuilt it as a browser prototype in 2026 to find out which parts of booking needed work.",
            supportingPoints: [
              "Role: UX/UI design and front end.",
              "Research: five interviews, then five usability sessions.",
              "Result: three revisions to credits, refunds and membership, not yet retested.",
              "Next: retest with three new people. Can they explain the balance and predict the refund?",
            ],
            title: "A fitness studio app, tested with five people and revised",
            description:
              "I designed Forma during my UX certificate in 2023. The app brought class bookings, attendance and membership information into one place.\n\nIn 2026, I returned to the project and built a browser prototype. I used it to test the booking flow and find out which parts of the design needed more work.",
            visual: {
              type: "video",
              media: demo,
              fit: "contain",
              playback: "controls",
              label: "Product demo",
              mobile: sized(
                "studio-iphone-device.png",
                "Forma's home screen on an iPhone: the next booking, Engine Intervals at 6:30 PM with Kofi Mensah, and the member's mat in row 1, spot 4.",
                667,
                1400,
              ),
            },
          },
        ],
      },
      {
        id: "problem",
        label: "The Problem",
        stories: [
          {
            id: "problem-credits",
            summary:
              "A booking spends credits, and a cancellation may or may not return them. Members have to work that out before they commit.",
            supportingPoints: [
              "3 of 5 interviewees used credit-based memberships.",
              "3 opened several class pages to compare details.",
              "2 had been unsure whether cancelling would return their credits.",
            ],
            title: "Finding a class is easy. Knowing what it costs you is not.",
            description:
              "Studio apps put the schedule first, and the schedule mostly works. The harder part comes after: a booking takes credits, a cancellation may return some of them, and the balance lives somewhere else in the app.\n\nIn interviews, two of five people had already been unsure whether cancelling would give their credits back. That told me where to look before testing anything.",
          },
        ],
      },
      {
        id: "findings",
        label: "Key Findings",
        stories: [
          {
            id: "findings-summary",
            summary:
              "All five participants found a class without help. Three later tasks showed where the design stopped explaining itself.",
            supportingPoints: [
              "The schedule works: 5 of 5 found a suitable class without help.",
              "The balance was shown, but not read: 3 of 5 didn’t know what would remain.",
              "Cancelling felt like a risk: 2 of 5 paused before cancelling.",
              "Membership was looked for in Settings: 3 of 5 opened Settings first.",
            ],
            // The screens participants tested, where insights 02 and 03 happened.
            visual: {
              type: "sequence",
              heading: "The tested screens",
              items: [
                {
                  label: "Balance shown, not read",
                  media: sized(
                    "confirm-before.png",
                    "The earlier booking confirmation: class cost, then your balance, then what is left after booking.",
                    1040,
                    980,
                  ),
                },
                {
                  label: "Cancel with no refund shown",
                  media: sized(
                    "cancel-before.png",
                    "Before: the booked class page with a Cancel booking button that cancelled at once.",
                    960,
                    1740,
                  ),
                },
              ],
            },
            title: "The information was on screen. People still couldn’t read it in time.",
            description:
              "Insight 01: the schedule works. All five participants found a suitable class without help, using the time and availability shown. This part did not need a major change.\n\nInsight 02: the balance was shown, but not read. Three participants found the class cost and current balance but didn’t immediately know what would remain. “Left after booking” was already on the screen.\n\nInsight 03: cancelling felt like a risk. Two participants reached the cancel control and paused. They wanted to know whether their credits would come back.\n\nInsight 04: membership was looked for in Settings. Three participants opened Settings when asked to find their membership balance. The Profile and Settings split wasn’t obvious.",
          },
        ],
      },
      {
        id: "booking-flow",
        label: "Key Solutions",
        stories: [
          {
            id: "confirm",
            summary:
              "Current balance, minus class cost, equals balance after booking, in that order.",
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
                body: "Replace “Left after booking” with “Balance after booking,” after the current balance and cost.",
              },
            ],
            title: "Show the booking as a sum",
            description:
              "Three participants could find the class cost and current balance, but did not immediately know how many credits they would have after booking.\n\nThe earlier screen already showed “Left after booking.” Its presence did not mean that everyone understood it immediately. I treated this as a hierarchy and reading-order problem.\n\nI reordered the figures as current balance, class cost and balance after booking, and changed “Left after booking” to “Balance after booking.” The screen also repeats the class, time, coach and mat so the member can check the reservation before confirming.",
            supportingPoints: [
              "Reordered: balance, cost, result.",
              "Renamed “Left after booking” to “Balance after booking”.",
              "The class, time, coach and mat repeat before confirming.",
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
              "A confirmation step shows how many credits come back, and the button says it too.",
            supportingPoints: [
              "Refund amount above the final action and in the button label.",
              "“Keep booking” as the quieter way out.",
              "Inside 8 hours, half the credits return, and the screen says why.",
            ],
            title: "Say the refund before the cancel",
            description:
              "Two participants reached the cancellation control but paused before using it. They wanted to know whether they would get their credits back.\n\nI added a confirmation step that puts the refund amount above the final action and repeats it in the button. The member can check the consequence before committing, or choose “Keep booking.” After cancellation, the success message confirms that the reservation has been cancelled and the credits returned.\n\nThe current build also follows a studio cancellation rule: inside 8 hours of class, half the credits come back. The screen gives that reason under the balance, so cancelling Engine Intervals that afternoon reads “Cancel and return 23 credits.”",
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
          {
            id: "balance",
            summary: "The dashboard shows the credit balance with a link to membership.",
            supportingPoints: [
              "Full membership details stay in Profile.",
              "Balance and link added to the dashboard on desktop and phone.",
            ],
            title: "Put membership on the first screen",
            description:
              "Three participants opened Settings when asked to find their membership credits.\n\nI kept the full membership information in Profile and added a credit balance on the dashboard with a link to it. Members could now reach the information from the screen they saw first.",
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
        id: "process",
        label: "Process",
        stories: [
          {
            id: "questions",
            anchorAliases: ["choosing", "research"],
            summary:
              "I interviewed five recent fitness-class bookers, recruited through family and friends, to choose what to test.",
            supportingPoints: [
              "Four checked class times first.",
              "Three also checked the instructor.",
              "Two were unsure about cancellation credits.",
            ],
            title: "Interviews pick the test tasks",
            description:
              "The design already included a schedule, credit balance and booking confirmation. I wanted to know whether people could use those screens without an explanation.\n\nBefore testing, I spoke with five people who had recently booked fitness classes. I recruited them through family and friends. Three used credit based memberships and two paid a monthly fee.\n\nI asked about their most recent booking, what they checked before choosing a class and what happened when they needed to cancel. Where possible, they showed me the app they used.\n\nFour participants checked the time first. Three also checked the instructor. Cost and availability helped them decide whether to continue with a booking.\n\nThree described opening several class pages to compare those details. Two had previously been unsure whether cancelling a class would return their credits.\n\nThese conversations helped me choose what to examine in the prototype: the information in the schedule, the credit balance at confirmation and the cancellation message.",
          },
          {
            id: "schedule",
            anchorAliases: ["tasks", "testing"],
            summary:
              "Five people tried class selection, booking, cancellation and membership tasks. Two had also taken part in the interviews.",
            supportingPoints: [
              "I observed navigation, expectations and when help was needed.",
              "All five found a suitable class without help.",
              "I kept time, coach, credit cost and availability together.",
            ],
            title: "Five tasks, five people",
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
          {
            id: "front-end",
            anchorAliases: ["build"],
            summary: "A responsive browser prototype built in HTML, CSS, and JavaScript.",
            supportingPoints: [
              "Reservations and credits save locally.",
              "Phone, tablet, and desktop layouts.",
              "Sign-in, payments, and check-in are simulated.",
            ],
            title: "A working prototype in the browser",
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
        id: "challenge",
        label: "Challenge",
        stories: [
          {
            id: "structure",
            summary:
              "I separated Profile from Settings on purpose. Three of five people looked in the wrong one.",
            title: "My structure made sense to me, not to the people using it",
            description:
              "I had put membership activity in Profile and account controls in Settings, so each had its own place. In testing, three people opened Settings to find their membership balance.\n\nI could have changed the structure to match where they looked, or kept it and added a way in from the screen they saw first. I kept Profile as the home for membership and added the balance and a link to the dashboard.",
            decision: "Keep membership in Profile; add the balance and a link on the dashboard.",
            tradeoff:
              "Two routes now lead to the same information, so the dashboard has one more item to carry.",
          },
        ],
      },
      {
        id: "outcome",
        label: "Outcome",
        stories: [
          {
            id: "result",
            anchorAliases: ["retest"],
            summary:
              "Five sessions led to three changes. A second round is needed to show whether they work.",
            supportingPoints: [
              "Booking: reorder the figures and clarify the balance label.",
              "Cancellation: explain the refund before the action.",
              "Membership: add a route from the dashboard.",
            ],
            title: "Three revisions, ready for a second test",
            description:
              "Testing led to three changes: reordering the booking figures and clarifying the balance label, adding a cancellation confirmation that explains the refund, and adding a direct route to membership information.\n\nThe sessions showed that information could be present without being understood or found at the right moment. I revised its order, wording and location. A second test is needed to find out whether those choices help.",
            outcome:
              "A revised browser prototype, informed by five usability participants. The revisions have not yet been retested.",
            next: "Repeat the booking, cancelling and membership tasks with three new people. Check whether they can explain the balance after booking, predict the refund and find membership without help.",
          },
        ],
      },
      {
        id: "takeaways",
        label: "My Takeaways",
        layout: "faq",
        stories: [
          {
            id: "decision-moment",
            title: "I design for the moment of decision, not the screen.",
            description:
              "“Left after booking” was already on the confirmation screen, and three of five people still couldn’t say what they’d have left. The information existed; it just wasn’t where the decision happened. Now I find the point where someone commits, like booking or cancelling, and put the number they need right there, in the order they’d work it out.",
          },
          {
            id: "research-decides",
            title: "I let research decide what gets tested, and what gets left alone.",
            description:
              "Five interviews pointed me at credits and cancellation, so I built the test tasks around them. The schedule held up for all five participants, so I didn’t redesign it. The time went where people actually got stuck.",
          },
          {
            id: "evidence-limits",
            title: "I’m clear about what my evidence can prove.",
            description:
              "Five sessions showed where people hesitated. They didn’t show how often that happens, or whether my fixes work. So I present the changes as revisions, and the next round checks whether people can explain the balance and the refund, not only whether they finish the task.",
          },
          {
            id: "prototype-in-code",
            title: "I prototype in code so the test runs on the real thing.",
            description:
              "Participants booked and cancelled in a working browser prototype, with balances that updated as they went. That made the credit confusion visible in a way a click-through mock might have hidden.",
          },
          {
            id: "differently",
            title: "What I’d do differently",
            description:
              "I’d retest the three revisions before the December visual refresh. Checking that people understand the balance and refund matters more than how the screens look, and a short second round with three new people would have answered it.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "playground",
} satisfies Project;
