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
    "pairing-found.png",
    "Finished pairing screen confirming that the Survue device was found.",
  ),
  ready: image("pairing-ready.png", "Finished pairing screen confirming that Survue is ready."),
  clear: image("detection-clear.png", "Finished clear detection state with green road guides."),
  yellow: image(
    "detection-level-one.png",
    "Finished yellow detection state with a vehicle in the road view.",
  ),
  red: image(
    "detection-level-two.png",
    "Finished red detection state with a vehicle in the road view.",
  ),
  gallery: image("gallery.png", "Finished Gallery separating automatic and personal recordings."),
  automatic: image(
    "automatic-recordings.png",
    "Finished Automatic Recordings list of saved clips.",
    430,
    1097,
  ),
  settings: image(
    "settings-theme.png",
    "Finished Settings with Theme expanded and Sound and User Warnings visible.",
  ),
  home: image(
    "welcome-dark.png",
    "Finished Survue home with cycling imagery and Gallery, Detection, and Settings navigation.",
  ),
  contextPoster: image(
    "context-video-poster.jpg",
    "Still from the Survue interaction prototype showing the app in use.",
    720,
    1456,
  ),
} as const;

const prototype: VideoMedia = {
  kind: "video",
  src: "/media/projects/survue/interaction-prototype.mp4",
  title: "Survue interaction prototype showing the ride and changing detection states",
  poster: media.contextPoster,
};

const item = (label: string, screen: ImageMedia) => ({ label, media: screen });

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
    // The app's own signal red, sampled from its screens.
    world: {
      base: "#090606",
      glow: "#e4002b",
      glowSoft: "#5a0614",
      accent: "#ff6f82",
      plate: "#140c0d",
    },
    coverFlanks: [media.home, media.gallery],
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
            title: "Helping cyclists see what’s behind them",
            description:
              "Survue is a bike tail light with a camera that detects approaching cars. It tracks their position and movement, then warns the rider through a speaker and a phone app.\n\nI designed the app, including connecting the device, viewing approaching cars, reviewing recordings, and changing settings. I also helped build it in C# with two engineering interns.",
            visual: {
              type: "video",
              media: prototype,
              fit: "contain",
              playback: "controls",
              label: "Prototype",
              crop: { top: 4, right: 12, bottom: 3, left: 13 },
              corner: [14, 6.5],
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
            title: "Separate setup, riding, and recordings",
            description:
              "I started by mapping the screens and how people would move between them.\n\nBefore a ride, riders connect the light to their phone. During the ride, they use the Detection screen to see approaching cars. Afterward, they can open Gallery to review recordings.\n\nPairing shows the connection progress, from searching for a device to confirming it’s ready. Gallery separates clips saved automatically by the light from recordings started by the rider.",
            decision:
              "I kept setup and recording lists off the riding screen. The controls available while riding were limited to muting the alarm, starting a recording, and checking the battery. I placed them below the road view so they wouldn’t cover it.",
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
            title: "Keep the layout consistent as the warning changes",
            emphasis: "warning",
            description:
              "In the final design, the road stays in the same place while the car’s position and warning color change.\n\nGreen, yellow, and red show the warning levels. The light also sounds an alarm when a car becomes a hazard, so the warning doesn’t depend on the rider seeing the color.\n\nKeeping the layout consistent was intended to make changes easier to notice. That still needed to be tested with riders.",
            visual: {
              type: "sequence",
              heading: "Same road · changing warning",
              items: [
                item("Green", media.clear),
                item("Yellow", media.yellow),
                item("Red", media.red),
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
            title: "I designed the app and helped build it",
            description:
              "I delivered the screens and interactive prototype for pairing, detection, recordings, and settings. I presented the design to the founder, then worked with two engineering interns to build the app in C#.",
            outcome:
              "The app was built from these designs. I don’t have rider testing results to show how well the warning screen worked during a ride.",
            next: "I’d test whether riders can identify the warning level after a brief glance. I’d also correct the red screen’s “Level Risk 1” label and test whether showing car speed helps riders understand the warning.",
            visual: {
              type: "sequence",
              heading: "Pairing · Recordings · Settings",
              items: [
                item("Device found", media.found),
                item("Ready", media.ready),
                item("Gallery", media.gallery),
                item("Settings", media.settings),
              ],
            },
          },
        ],
      },
    ],
  },
  nextProjectSlug: "quill-and-pigeon",
} satisfies Project;
