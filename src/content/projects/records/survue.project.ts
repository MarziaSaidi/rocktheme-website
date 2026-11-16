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
    "user-flow.png",
    "Full Survue user flow through pairing, recording, detection, gallery, settings, and exit.",
    1536,
    1024,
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
    "I designed the app for Survue's camera tail light, so riders can read the traffic behind them at a glance.",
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
      roleNote: "Designed the app and built it with two engineering interns.",
      status: "App built from my design",
      deliverables: {
        design:
          "App structure, flows, UI and prototype, and the app's code in C# with two engineering interns.",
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
            title: "Make the traffic behind a cyclist easy to read",
            description:
              "Survue is a bike tail light with a camera that watches the road behind the rider. It spots cars, predicts where they are going, and warns the rider through a speaker on the light and an app on a phone mounted to the handlebars.\n\nI designed that app, from its structure and flows to the final screens and an interactive prototype, and built it in C# with two other engineering interns.",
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
            title: "A rider can only look down for a moment",
            description:
              "The light already works out each car's speed, position and path. The app's job is to turn that into something a rider can read in a glance, without taking their eyes off the road for long.\n\nThe rest of the app has to stay out of the way: pairing the light before a ride, and reviewing recordings after it.",
            constraint:
              "The phone sits on the handlebars. The light has its own speaker. The founder set the brand palette and Helvetica Neue.",
            visual: { type: "image", media: media.flow, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "structure",
        label: "Structure",
        stories: [
          {
            id: "complete-flow",
            title: "Split the app into before, during and after the ride",
            description:
              "I mapped every screen before styling any of them. Pairing happens before the ride. Detection is the only screen used while riding. Gallery holds recordings for after the ride, including the clips the light saves on its own when a car passes too close.\n\nSetup and review stay out of Detection. The riding screen keeps only what a rider needs mid-ride: mute the alarm, start a recording or check the battery, without leaving the road view.",
            decision:
              "Organize the app around what the rider is doing, not around everything the device can do.",
            tradeoff:
              "Mid-ride controls take space from the road view, so they sit in one panel below it.",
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
          {
            id: "before-during-after",
            title: "One screen for each part of the ride",
            description:
              "Before the ride, pairing shows each step: searching, device found, then ready. During the ride, Detection shows the road behind. After the ride, Gallery separates the light's automatic clips from the rider's own recordings.",
            visual: {
              type: "sequence",
              heading: "Before · During · After",
              items: [
                item("Ready", media.ready),
                item("Riding", media.clear),
                item("Automatic clips", media.automatic),
              ],
            },
          },
        ],
      },
      {
        id: "detection",
        label: "Detection",
        stories: [
          {
            id: "distance-and-risk",
            title: "Distance and risk each left a question unanswered",
            description:
              "My first two ideas showed a single value. Distance told the rider how close a car was, but left them to judge the danger. A large risk number showed the danger, but hid where the car was.",
            considered:
              "Distance alone, then a numeric risk level. Each answered one question and dropped the other.",
            visual: {
              type: "comparison",
              before: media.distance,
              after: media.risk,
              beforeLabel: "Distance concept",
              afterLabel: "Risk number concept",
            },
          },
          {
            id: "final-direction",
            title: "Change the warning. Keep the structure.",
            emphasis: "warning.",
            description:
              "The next concept put the car on a simple road behind the cyclist. That became the final direction.\n\nThe road stays the same in every state. Only the car's position and the colour change, from green to yellow to red, so the rider never has to relearn the screen.",
            decision: "Use one road view for every warning level.",
            tradeoff:
              "Colour carries the urgency, so it can't be the only cue. The light's speaker sounds when a car becomes a hazard.",
            visual: {
              type: "sequence",
              heading: "Same road · changing warning",
              items: [
                item("Concept", media.position),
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
            title: "What I delivered",
            description:
              "A full set of screens and an interactive prototype covering pairing, the ride, recordings and settings. I presented the design to the founder, and the app was built from it by me and two other engineering interns.",
            outcome: "The app was built from this design.",
            next: "Test whether riders can name the warning level from a one-second glance. On the red screen, fix the label, which still reads Level Risk 1. Show the car's speed, which the light already measures.",
            visual: { type: "image", media: media.settings, fit: "contain", zoomable: true },
          },
        ],
      },
    ],
  },
  nextProjectSlug: "quill-and-pigeon",
} satisfies Project;
