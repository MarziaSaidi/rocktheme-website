import type { ImageMedia, Project, VideoMedia } from "../project.types";

const image = (file: string, alt: string, width = 430, height = 932): ImageMedia => ({
  kind: "image",
  src: `/images/projects/survue/story/${file}`,
  alt,
  width,
  height,
});

const media = {
  flow: image(
    "user-flow-wide.png",
    "Survue user flow: pairing and choosing a recording mode before the ride, Detection with green, yellow and red warning levels during it, Gallery with automatic and personal recordings after it, and Settings.",
    3200,
    1600,
  ),
  flowMobile: image(
    "app-flow-mobile.png",
    "Survue user flow, stacked: pairing and choosing a recording mode before the ride, Detection with green, yellow and red warning levels during it, Gallery with automatic and personal recordings after it, and Settings.",
    1020,
    4746,
  ),
  wireWelcome: image(
    "wireframe-welcome.png",
    "Early Welcome wireframe with device discovery action.",
  ),
  wirePair: image(
    "wireframe-pair.png",
    "Early Pair wireframe with Connect and Not My Device actions.",
  ),
  wireHome: image(
    "wireframe-home.png",
    "Early Home wireframe with Gallery, Detection, and Settings destinations.",
  ),
  wireDetection: image(
    "wireframe-detection.png",
    "Early Detection wireframe with road view and ride controls.",
  ),
  wireSettings: image(
    "wireframe-settings.png",
    "Early Settings wireframe with theme, sound, warnings, and help.",
  ),
  distance: image(
    "idea-distance.png",
    "First detection concept showing distance behind the cyclist.",
  ),
  risk: image(
    "idea-risk-level.png",
    "Second detection concept showing a large numeric risk level.",
  ),
  position: image(
    "idea-position-warning.png",
    "Third detection concept showing vehicle position in a simplified road.",
  ),
  welcome: image(
    "connection-page.png",
    "Finished device welcome screen inviting the rider to discover Survue.",
  ),
  found: image(
    "pair-nearby-v4.png",
    "Pairing sheet showing Survue Rear nearby with its battery level and a Connect button.",
  ),
  ready: image(
    "finish-setup-v4.png",
    "Finish setup screen confirming the light is paired, alerts are on, and the microSD card is ready.",
  ),
  clear: image(
    "ride-green-v4.png",
    "Green ride state: a road seen from above with the rider at the top and a car far behind, and an All clear card reading Car far behind, 110 m.",
  ),
  yellow: image(
    "ride-yellow-v4.png",
    "Yellow ride state: the car has moved up the road, with a Car approaching banner and a Caution card reading 64 m.",
  ),
  red: image(
    "ride-red-v4.png",
    "Red ride state: the car is right behind the rider, with a Car close behind banner and a High risk card reading 12 m.",
  ),
  gallery: image(
    "gallery-v4.png",
    "Gallery of clips the light saved when a car or truck passed too close, with pass distance and speed.",
  ),
  automatic: image(
    "automatic-recordings.png",
    "Finished Automatic Recordings list of saved clips.",
    430,
    1097,
  ),
  settings: image(
    "settings-v4.png",
    "Settings with the connected light, alert style, Survue alarm, device details, and appearance.",
    430,
    1000,
  ),
  home: image(
    "welcome-dark.png",
    "Finished Survue home with cycling imagery and Gallery, Detection, and Settings navigation.",
  ),
  contextPoster: image(
    "survue-demo-poster.jpg",
    "Survue welcome screen on an iPhone: Know what’s coming from behind, with a Get started button.",
    784,
    1616,
  ),
} as const;

const prototype: VideoMedia = {
  kind: "video",
  src: "/media/projects/survue/survue-demo.mp4",
  title:
    "Survue prototype walkthrough on an iPhone: pairing the light, finishing setup, a ride going from green to yellow to red, the ride summary, a saved close pass, settings, and switching from dark to light mode",
  poster: media.contextPoster,
};

const item = (label: string, screen: ImageMedia, loop?: string) => ({
  label,
  media: screen,
  ...(loop ? { loop: `/media/projects/survue/${loop}` } : {}),
});

export const survueProject = {
  id: "survue",
  slug: "survue",
  title: "Survue",
  order: 8,
  year: 2024,
  category: "Cycling safety app",
  role: ["Founding Product Designer"],
  featured: true,
  enabled: true,
  contentStatus: "draft",
  placeholderFields: ["unprovidedProductStates"],
  homepageImage: {
    kind: "image",
    src: "/images/projects/survue/monolith-screen.jpg",
    alt: "Survue welcome screen beside a live detection state warning of a vehicle at risk level 1.",
    width: 640,
    height: 922,
  },
  caseStudyUrl: "/work/survue",
  visualEmphasis: "standard",
  scenePlacement: "mid",
  accentBehavior: "project",
  shortDescription:
    "I designed Survue’s cycling app and helped build it in C#. The central design question: how to show an approaching car’s position and warning level.",
  accentColor: "#F50B46",
  seo: {
    title: "Survue cycling safety app",
    description:
      "A cycling app case study covering warning concepts, a consistent road view, and C# development with two engineering interns. Rider comprehension remains unverified.",
  },
  caseStudy: {
    storyPlayback: "manual",
    titleSignature: "approach",
    // Dark screens with a signal red: a dark warm page, red highlight.
    colors: { bg: "#150d0e", text: "#f4e2e3", highlight: "#ff3355", plate: "#22161a" },
    reel: { fullStory: "final-direction" },
    info: {
      about: {
        summary:
          "A companion app for a camera-equipped bike tail light that detects cars approaching from behind.",
        description:
          "Survue combines a camera-equipped bike tail light with a mobile app. Cyclists can connect the light before a ride, view approaching traffic while riding and review recorded close passes afterward. The central design challenge was presenting vehicle position and warning information so riders could understand what was happening behind them quickly.",
        contribution:
          "As the founding product designer, I led the app structure, user flows, wireframes, interface design and interactive prototype. I presented the designs to the founder and contributed to development in C# alongside two engineering interns. The app was built from my designs; rider-testing results are not available.",
      },
      timeline: "September to December 2024",
      team: "Founder and two engineering interns",
      roleNote: "I led the app design and worked on development with two engineering interns.",
      status: "App built from my designs",
      deliverables: {
        design:
          "App structure, user flows, wireframes, interface design, interactive prototype, and development in C#.",
      },
      deliverablesLabel: "My work",
      responsibilities: [
        "Product design",
        "App structure and interaction flows",
        "Prototyping",
        "Visual foundations and components",
        "App development in C# and .NET",
      ],
      tools: ["Figma", "C#", ".NET"],
      platform: "Mobile · iOS",
      projectType: "Cycling safety app",
    },
    stages: [
      {
        id: "context",
        label: "Overview",
        stories: [
          {
            id: "second-pair-of-eyes",
            summary:
              "I led the app design and contributed to development with two engineering interns. The app connects to a bike light that detects approaching cars.",
            supportingPoints: [
              "My scope: app structure, flows, interface and prototype.",
              "Key decision: combine vehicle position with the warning level.",
              "Outcome: app built; no rider-testing results reported.",
            ],
            title: "Show what’s approaching from behind",
            description:
              "Survue is a bike tail light with a camera that detects approaching cars. It tracks their position and movement, then warns the rider through a speaker and a phone app.\n\nI designed the app, including connecting the device, seeing approaching cars, reviewing close passes, and changing settings. I also helped build it in C# with two engineering interns.",
            visual: {
              type: "video",
              media: prototype,
              fit: "contain",
              playback: "controls",
              label: "Prototype",
              // The video is the phone on the plate colour; trim to the phone's outline.
              crop: { top: 16, right: 21, bottom: 64, left: 21 },
              corner: [15.2, 7.4],
            },
          },
        ],
      },
      {
        id: "problem",
        label: "Problem",
        stories: [
          {
            id: "glance",
            summary:
              "The device tracks speed, position and path. I needed to decide which information to emphasize on a handlebar-mounted phone.",
            supportingPoints: [
              "Design goal: understand the warning with a brief glance.",
              "Constraint: the founder’s colors and Helvetica Neue.",
              "Open question: how riders interpret the warning in use.",
            ],
            title: "Riders need to understand a warning quickly",
            description:
              "The device could track a car’s speed, position, and path. My main design challenge was deciding how to show that information on a phone mounted to the handlebars.\n\nA rider shouldn’t need to study the screen to understand what’s happening behind them. I needed to make the warning clear while keeping setup, recordings, and settings easy to find when they weren’t riding.",
            constraint:
              "I worked within the brand colors and Helvetica Neue typeface chosen by the founder.",
            visual: {
              type: "image",
              media: media.flow,
              mobile: media.flowMobile,
              fit: "contain",
              zoomable: true,
            },
          },
        ],
      },
      {
        id: "structure",
        label: "App structure",
        stories: [
          {
            id: "complete-flow",
            summary:
              "I separated setup, riding and saved clips so the riding screen could focus on approaching traffic.",
            supportingPoints: [
              "Before: find and connect the light.",
              "During: road view, alerts and ride controls.",
              "After: review recorded close passes in Gallery.",
            ],
            title: "Separate setup, riding, and recordings",
            description:
              "I started by mapping the screens and how people would move between them.\n\nBefore a ride, riders connect the light to their phone. During the ride, the Ride screen shows approaching cars. Afterward, Gallery shows the close passes the light recorded.\n\nPairing walks through finding the light, securing the connection, and a short setup checklist. Gallery collects the clips the light saved on its own whenever a car came too close.",
            decision:
              "I kept setup and the clip list off the riding screen. While riding, the rider can turn the alert sound off or end the ride, and speed, ride time, and battery sit in one line of small text. All of it stays below the road view so nothing covers it.",
            visual: {
              type: "sequence",
              heading: "Original wireframes",
              layout: "board",
              items: [
                item("Welcome", media.wireWelcome),
                item("Pair", media.wirePair),
                item("Home", media.wireHome),
                item("Detection", media.wireDetection),
                item("Settings", media.wireSettings),
              ],
            },
          },
        ],
      },
      {
        id: "detection",
        label: "Warning screen",
        stories: [
          {
            id: "distance-and-risk",
            summary:
              "I explored three ways to emphasize proximity, warning level and vehicle position. These were design explorations, not rider-test findings.",
            supportingPoints: [
              "Distance: make the gap to the vehicle the main message.",
              "Risk number: emphasize urgency, without a spatial view.",
              "Road view: pair vehicle position with a warning.",
            ],
            title: "Choose what the warning needs to communicate",
            description:
              "The first concept showed the cyclist and car on a road, with “18 ft behind” as the main message. It emphasized proximity. I wanted the warning to communicate more than the gap alone.\n\nThe second concept emphasized a numeric level and “Medium risk.” It made the warning prominent but removed the spatial view of the vehicle.\n\nThe third concept put vehicle position and a warning together on a simple road. I chose that direction so the interface could show where the car was as well as the warning level.\n\nThis was my design rationale. I do not have rider-testing evidence that one concept was understood faster or more accurately than another.",
            annotations: [
              {
                x: 50,
                y: 43,
                shot: 0,
                title: "Distance as the main message",
                body: "The road shows the cyclist and car; “18 ft behind” emphasizes the gap. I wanted to communicate the warning alongside proximity.",
              },
              {
                x: 49,
                y: 29,
                shot: 1,
                title: "Warning level without a spatial view",
                body: "The large 2 and Medium risk label emphasize the warning, while the vehicle’s position is no longer shown.",
              },
              {
                x: 49,
                y: 64,
                shot: 2,
                title: "Position and warning together",
                body: "The road view keeps the vehicle in relation to the rider and adds a warning. This was the chosen direction, not a validated usability result.",
              },
            ],
            visual: {
              type: "sequence",
              heading: "Three concepts",
              items: [
                item("Distance", media.distance),
                item("Risk number", media.risk),
                item("Road view", media.position),
              ],
            },
          },
          {
            id: "final-direction",
            summary:
              "I kept the road, warning card and controls in the same places as vehicle position and warning level changed.",
            supportingPoints: [
              "Decision: preserve the layout across green, yellow and red.",
              "Text, distance, sound and haptics accompany the color.",
              "Unverified: how quickly riders interpret these cues.",
            ],
            annotations: [
              {
                x: 64,
                y: 56,
                shot: 0,
                title: "One road at every level",
                body: "The rider sits at the top and cars come up from behind. Here the nearest one is still 110 m back.",
              },
              {
                x: 63,
                y: 48,
                shot: 1,
                title: "One road at every level",
                body: "The car moves up the road as it closes in, and the road turns yellow.",
              },
              {
                x: 37,
                y: 40,
                shot: 2,
                title: "One road at every level",
                body: "This illustrated state places the car close behind the rider at 12 m, with a red road. The example is not a verified detection or recording threshold.",
              },
              {
                x: 74,
                y: 79,
                shot: 0,
                title: "Distance in large type",
                body: "Even when it’s clear, the card says how far back the nearest car is.",
              },
              {
                x: 40,
                y: 78,
                shot: 1,
                title: "Distance in large type",
                body: "The card pairs the warning label with the distance. Whether riders understand it after a brief glance still needs testing.",
              },
              {
                x: 36,
                y: 74,
                shot: 2,
                title: "Distance in large type",
                body: "At high risk the card adds one instruction: hold your line and stay visible.",
              },
              {
                x: 84,
                y: 90.5,
                shot: 0,
                title: "Controls stay put",
                body: "The sound button and End ride stay in the same place at every level.",
              },
              {
                x: 84,
                y: 90.5,
                shot: 1,
                title: "Controls stay put",
                body: "The sound button and End ride stay in the same place at every level.",
              },
              {
                x: 84,
                y: 90.5,
                shot: 2,
                title: "Controls stay put",
                body: "The sound button and End ride stay in the same place at every level.",
              },
            ],
            title: "Keep the layout consistent as the warning changes",
            emphasis: "warning",
            description:
              "All three levels use the same view: a road seen from above, with the rider at the top and the car coming up from behind. As the illustrated car closes in, it moves up the road and the road changes from green to yellow to red.\n\nA banner names the warning, and the card below gives the level and distance. The high-risk example adds “Hold your line and stay visible.” These screens show the interface states, not measured detection thresholds or evidence that the instruction changes rider behavior.\n\nI kept the road, card and End ride button in the same places so a change in warning level would not also rearrange the controls. The vehicle position, color, text and distance update within that layout. Sound from the light and haptics on the phone provide additional alert channels; I do not have evidence here of how reliably riders notice or understand them.",
            visual: {
              type: "sequence",
              heading: "Same road · changing warning",
              items: [
                item("Green", media.clear, "ride-green.mp4"),
                item("Yellow", media.yellow, "ride-yellow.mp4"),
                item("Red", media.red, "ride-red.mp4"),
              ],
            },
          },
        ],
      },
      {
        id: "delivery",
        label: "Outcome",
        stories: [
          {
            id: "whole-product",
            summary:
              "I presented the app design to the founder, then contributed to C# development with two engineering interns.",
            supportingPoints: [
              "My design work: pairing, riding, Gallery and Settings.",
              "Development: C# collaboration with two engineering interns.",
              "Result: app built; rider comprehension remains unverified.",
            ],
            title: "From app design to a shared build",
            description:
              "I delivered the screens and interactive prototype for pairing, riding, close passes, and settings. Gallery lists every pass the light saved on its own, with how close the car came and how fast it was going. I presented the design to the founder, then worked with two engineering interns to build the app in C#.",
            outcome:
              "The app was built from these designs. I don’t have rider testing results to show how well the warning screen worked during a ride.",
            next: "I’d test whether riders can identify the warning level after a brief glance. I’d also test whether riders read the car’s position on the road or rely on the distance number.",
            visual: {
              type: "sequence",
              heading: "Setup · Close passes · Settings",
              items: [
                item("Pair", media.found, "pair-nearby.mp4"),
                item("Finish setup", media.ready, "finish-setup.mp4"),
                item("Gallery", media.gallery, "gallery.mp4"),
                item("Settings", media.settings),
              ],
            },
          },
          {
            id: "validation-plan",
            title: "What I would test with riders next",
            summary:
              "A controlled comparison of the warning concepts would test the design rationale before drawing conclusions about use during a ride.",
            supportingPoints: [
              "Show each concept briefly and ask what it communicates.",
              "Record warning-level and vehicle-position interpretations.",
              "Check whether distance, labels or the road view guide the answer.",
            ],
            description:
              "I would compare the concepts in controlled sessions with cyclists, using brief screen exposures and consistent example scenarios. I would ask participants to explain the warning level and where the vehicle is, then record incorrect or uncertain interpretations as well as correct ones.\n\nThat would help test my assumption that combining position and warning level communicates the situation better than emphasizing a distance or risk number alone. It would not establish detection accuracy or safety during a real ride.\n\nConnection-loss behavior and the effectiveness of sound and haptics also need evaluation. No results from these proposed sessions are available.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "forma",
} satisfies Project;
