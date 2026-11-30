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
    "I designed and helped build an app that shows cyclists when a car is approaching from behind.",
  accentColor: "#F50B46",
  seo: {
    title: "Survue cycling safety app",
    description:
      "A product story covering Survue's user flow, early wireframes, detection iterations, and finished mobile experience.",
  },
  caseStudy: {
    storyPlayback: "manual",
    titleSignature: "approach",
    // Dark screens with a signal red: a dark warm page, red highlight.
    colors: { bg: "#150d0e", text: "#f4e2e3", highlight: "#ff3355", plate: "#22161a" },
    reel: { fullStory: "final-direction" },
    info: {
      timeline: "September to December 2024",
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
            summary: "A companion app for a bike light that detects approaching cars.",
            supportingPoints: [
              "Connect the light before a ride.",
              "See approaching cars during the ride.",
              "Look back at close passes it saved.",
            ],
            title: "Helping cyclists see what’s behind them",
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
            summary: "A rider needs to understand the warning with a brief glance.",
            supportingPoints: [
              "Make approaching traffic the focus.",
              "Keep setup and recordings easy to find.",
              "Work within the existing brand and typeface.",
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
            summary: "Give setup, riding, and recordings their own places.",
            supportingPoints: [
              "Pair the light before riding.",
              "Keep the road view clear while riding.",
              "Save close passes without the rider asking.",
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
            summary: "Distance and risk numbers alone didn’t show where the car was.",
            supportingPoints: [
              "Distance showed proximity.",
              "A risk number emphasized the warning.",
              "The road view added vehicle position.",
            ],
            title: "A number didn’t show enough",
            description:
              "My first concept showed the car’s distance from the cyclist. It showed how close the car was, but the rider still had to decide whether it was a threat.\n\nThe second concept used a large risk number. That made the warning more prominent, but didn’t show where the car was.\n\nI moved to a simple road view showing the car behind the cyclist. This let me show its position alongside the warning level.",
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
            summary: "Keep the road and layout fixed while the car and color change.",
            supportingPoints: [
              "Switch between the three states to compare.",
              "Sound and haptics back up the color.",
              "Rider testing is still needed.",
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
                body: "At 12 m the car is right behind the rider, the road turns red, and the light starts saving the pass.",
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
                body: "The card names the level and gives the distance, readable at a glance.",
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
              "All three levels use the same view: a road seen from above, with the rider at the top and the car coming up from behind. As the car closes in, it moves up the road and the road changes from green to yellow to red.\n\nA banner at the top names the warning, and the card below gives the level and the distance in large type. At high risk it adds one instruction, “Hold your line and stay visible,” and the tail camera starts saving the pass.\n\nThe road, card, and End ride button stay in the same places at every level, so only the color, the distance, and the car’s position change. The light also warns with sound, and the phone with haptics, so the rider doesn’t have to look down. That layout still needs testing with riders.",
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
            summary: "I designed the app and helped two engineering interns build it in C#.",
            supportingPoints: [
              "Delivered pairing, riding, gallery, and settings.",
              "The app was built from these designs.",
              "No rider-testing results are available.",
            ],
            title: "I designed the app and helped build it",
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
        ],
      },
    ],
  },
  nextProjectSlug: "forma",
} satisfies Project;
