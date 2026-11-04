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

const foundationAsset = (name: string, alt: string, width: number, height: number): ImageMedia => ({
  kind: "image",
  src: `/images/projects/survue/foundations/${name}.png`,
  alt,
  width,
  height,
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
    "I designed the app for a rear-facing bike device, so riders can read traffic behind them at a glance.",
  accentColor: "#F50B46",
  seo: {
    title: "Survue cycling safety app",
    description:
      "A product story covering Survue's user flow, early wireframes, detection iterations, and finished mobile experience.",
  },
  caseStudy: {
    storyPlayback: "manual",
    titleSignature: "approach",
    coverFlanks: [media.home, media.gallery],
    info: {
      timeline: "September–December 2024",
      status: "App built from my design",
      deliverables: {
        design: "App structure, flows, UI, prototype",
        code: "Settings section, in C#",
      },
      responsibilities: [
        "Product design",
        "App structure and interaction flows",
        "C# settings: theme, sound, user warnings, and Help",
        "Prototyping",
        "Visual foundations and components",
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
            eyebrow: "Founding product designer",
            title: "Make approaching traffic easier to interpret.",
            description:
              "Survue pairs a rear-facing device with a phone app that warns cyclists about traffic behind them. A rider can't study a screen while moving, so every warning has to read at a glance. As founding product designer, I shaped the app's structure, flows, components and prototype. My bet: if the road view stays fixed and only the car's position and colour change, riders read the danger faster than from a distance or a number.",
            decision: "Keep the road view familiar while the warning state changes.",
            supportingPoints: [
              "Before the ride → discover and pair the device",
              "During the ride → monitor vehicle position and warnings",
              "After the ride → review recordings in Gallery",
            ],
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
        id: "structure",
        label: "Structure",
        stories: [
          {
            id: "complete-flow",
            eyebrow: "Decision / separate setup, ride, and review",
            title: "Split the app into before, during and after the ride.",
            description:
              "I mapped the experience from device setup through live detection to recordings. Pairing belongs before the ride; vehicle awareness is the main riding view; Gallery is a separate destination for reviewing captures. This structure keeps setup and review tasks out of the main detection screen.",
            decision:
              "Organize around the rider's task rather than putting every device capability on one screen.",
            constraint:
              "A visible connection state and a warning display serve different purposes. The interface needs to distinguish device readiness from traffic conditions.",
            visual: { type: "image", media: media.flow, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "wireframes",
        label: "Wireframes",
        stories: [
          {
            id: "whole-system",
            eyebrow: "Original wireframes",
            title: "Map every screen before styling any of them.",
            description:
              "The original wireframes cover Welcome, Pair, Home, Detection, and Settings. They show the app's entry points and task structure before the final visual treatment. Detection and Gallery are separate destinations in the Home navigation.",
            visual: {
              type: "sequence",
              heading: "Original design artifacts",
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
            id: "setup-detail",
            eyebrow: "Decision / explicit device setup",
            title: "Separate discovery from the choice to connect.",
            description:
              "Welcome introduces device discovery. The Pair screen then offers Connect and Not My Device actions. Separating those steps makes the device choice explicit instead of treating discovery as confirmation.",
            decision: "Give the rider a way to reject the discovered device before connecting.",
            visual: {
              type: "sequence",
              heading: "Welcome → Pair",
              items: [item("Welcome", media.wireWelcome), item("Pair", media.wirePair)],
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
            eyebrow: "Exploration / information versus interpretation",
            title: "Distance and risk each left a question unanswered.",
            description:
              "I tried two first ideas: distance behind the rider, and a big numeric risk level. Distance shows how close a car is but leaves the rider to judge the danger. A risk number shows the danger but hides where the car is.",
            decision:
              "Combine a spatial reference with warning state instead of asking one number to explain both.",
            visual: {
              type: "comparison",
              before: media.distance,
              after: media.risk,
              beforeLabel: "Distance concept",
              afterLabel: "Numeric risk concept",
            },
          },
          {
            id: "position-warning",
            eyebrow: "Decision / a stable spatial reference",
            title: "Bring the vehicle back into the road view.",
            description:
              "The next concept places the vehicle in a simplified road behind the cyclist. That gives the warning a spatial reference instead of presenting an isolated value. It became the basis for the final detection direction.",
            decision: "Use the same road model across warning states.",
            visual: { type: "image", media: media.position, fit: "contain", zoomable: true },
          },
          {
            id: "final-direction",
            eyebrow: "Final direction / changing urgency",
            title: "Change the warning. Keep the structure.",
            emphasis: "warning.",
            description:
              "The final screens keep the same road across green, yellow and red. Only the car's position and the warning colour change, so the rider never has to relearn the screen.",
            decision:
              "Preserve the spatial layout as urgency changes, rather than replacing the riding view with a different warning screen.",
            visual: {
              type: "sequence",
              heading: "Same road view · Changing warning state",
              items: [
                item("Green state", media.clear),
                item("Yellow state", media.yellow),
                item("Red state", media.red),
              ],
            },
          },
        ],
      },
      {
        id: "foundations",
        label: "Interface system",
        stories: [
          {
            id: "color",
            eyebrow: "Interface system / founder-defined palette",
            title: "Apply the brand palette to interface roles.",
            description:
              "The founder defined the colors and typography. I applied those foundations to the app's surfaces, controls, and vehicle-awareness states. Black and off-white anchor the themes; green represents safe passage, mustard yellow marks level-one risk, and red marks the red warning state.",
            decision:
              "Use the founder-directed red for onboarding actions while keeping its warning meaning explicit in the road view.",
            visual: {
              type: "palette",
              colors: [
                { label: "Dark background", value: "#000000" },
                { label: "Dark options card", value: "#212020" },
                { label: "Light background", value: "#F2F2F2" },
                { label: "Light options card", value: "#FFFFFF" },
                { label: "Safe passage", value: "#0FA958" },
                { label: "Level-one risk", value: "#EAC234" },
                { label: "Warning + onboarding", value: "#E4002B" },
              ],
            },
          },
          {
            id: "typography",
            eyebrow: "Typography / founder-defined family",
            title: "Build hierarchy within Helvetica Neue.",
            description:
              "Helvetica Neue was the founder's chosen typeface. I used it across navigation, controls, and status messaging. The examples show how the same family supports a screen title, an action, and a warning without introducing another typeface.",
            caption: "Helvetica Neue across screen titles, actions, and status messages.",
            visual: {
              type: "typography",
              family: "Helvetica Neue",
              examples: [
                { label: "Screen title", text: "Automatic Recordings" },
                { label: "Primary action", text: "Discover Survue" },
                { label: "Status message", text: "A vehicle is approaching from behind" },
              ],
            },
          },
          {
            id: "components",
            eyebrow: "Components / actions and settings",
            title: "Give actions and preferences distinct forms.",
            description:
              "The filled red onboarding button and outlined Not My Device action establish primary and secondary choices. Settings rows use the same rounded surface in collapsed and expanded states. The expanded Theme row reveals its control while retaining the parent label.",
            decision:
              "Keep the settings row recognizable when it expands, and distinguish the main onboarding action from its alternative.",
            visual: {
              type: "assets",
              layout: "components",
              items: [
                item(
                  "Primary onboarding action",
                  foundationAsset(
                    "primary-button",
                    "Red Discover Survue button with forward arrow.",
                    370,
                    50,
                  ),
                ),
                item(
                  "Secondary device action",
                  foundationAsset("ghost-button", "Outlined Not My Device button.", 370, 50),
                ),
                item(
                  "Theme / collapsed",
                  foundationAsset("theme-collapsed", "Collapsed Theme settings row.", 400, 80),
                ),
                item(
                  "Theme / expanded",
                  foundationAsset(
                    "theme-expanded",
                    "Expanded Theme row revealing Dark Mode and its toggle.",
                    400,
                    160,
                  ),
                ),
                item(
                  "Toggle / on",
                  foundationAsset(
                    "toggle",
                    "Red toggle switch with white thumb on the right.",
                    64,
                    32,
                  ),
                ),
              ],
            },
          },
          {
            id: "icons",
            eyebrow: "Iconography / navigation and status",
            title: "Pair recognizable symbols with clear labels.",
            description:
              "I selected icons through the Iconify Figma plugin for navigation and common actions, alongside ride and device-status symbols. Icons are paired with labels in navigation and settings to make their meaning clear.",
            caption: "Navigation, media controls, and ride-status symbols used throughout Survue.",
            visual: {
              type: "assets",
              layout: "icons",
              items: [
                item("Detection", foundationAsset("road", "Road navigation icon.", 36, 36)),
                item("Settings", foundationAsset("settings", "Settings gear icon.", 36, 36)),
                item("Gallery", foundationAsset("gallery", "Gallery icon.", 36, 36)),
                item("Record", foundationAsset("record", "Record camera icon.", 36, 36)),
                item("Play", foundationAsset("play", "Circular play icon.", 32, 32)),
                item("Download", foundationAsset("download", "Download arrow icon.", 20, 20)),
                item("Delete", foundationAsset("delete", "Delete bin icon.", 20, 20)),
                item("Theme", foundationAsset("theme-icon", "Blue theme icon.", 24, 24)),
                item("Sound", foundationAsset("sound", "Red sound icon.", 24, 24)),
                item("Help", foundationAsset("help", "Green help icon.", 24, 24)),
                item("Warning", foundationAsset("warning", "Yellow warning triangle.", 24, 24)),
                item(
                  "Red warning",
                  foundationAsset("warning-red", "Red warning triangle.", 24, 24),
                ),
                item("Battery", foundationAsset("battery", "Green battery status symbol.", 32, 29)),
                item("Cyclist", foundationAsset("cyclist", "White cyclist symbol.", 38, 44)),
                item("Vehicle", foundationAsset("vehicle", "Red overhead vehicle symbol.", 58, 95)),
              ],
            },
          },
          {
            id: "spacing",
            eyebrow: "Spacing / mobile guideline",
            title: "Use a small scale to separate related tasks.",
            description:
              "A 4-point spacing scale organizes the mobile interface. Smaller steps keep labels and controls related; larger steps separate groups and screen sections.",
            caption:
              "4, 8, 12, 16, 24, and 32 px: from closely related elements to distinct sections.",
            visual: {
              type: "spacing",
              steps: [
                { value: 4, label: "Tightly related text" },
                { value: 8, label: "Icon and label" },
                { value: 12, label: "Related controls" },
                { value: 16, label: "Screen gutter and component padding" },
                { value: 24, label: "Between groups" },
                { value: 32, label: "Between sections" },
              ],
            },
          },
        ],
      },
      {
        id: "final",
        label: "Final screens",
        stories: [
          {
            id: "pairing",
            eyebrow: "Device setup / final interface",
            title: "Make device readiness an explicit state.",
            description:
              "The final setup screens distinguish discovery, device found, and ready. Each screen represents a different point in the connection flow, rather than asking the rider to infer readiness from a single confirmation message.",
            visual: {
              type: "sequence",
              heading: "Discover → Found → Ready",
              items: [
                item("Discover", media.welcome),
                item("Device found", media.found),
                item("Ready", media.ready),
              ],
            },
          },
          {
            id: "gallery",
            eyebrow: "Decision / review after the ride",
            title: "Keep saved recordings separate from live awareness.",
            description:
              "Gallery separates automatic captures from personal recordings. The automatic-recordings view provides a list of saved clips for later review. Keeping these tasks in Gallery preserves Detection as the destination for vehicle awareness.",
            decision: "Separate reviewing a recording from monitoring the road view.",
            visual: {
              type: "sequence",
              heading: "Gallery → Automatic recordings",
              items: [item("Gallery", media.gallery), item("Automatic clips", media.automatic)],
            },
          },
          {
            id: "settings",
            eyebrow: "Preferences / final interface",
            title: "Settings, designed and built in C#.",
            description:
              "I designed Settings and built it in C#: theme, sound, user warnings and Help. Keeping these controls here leaves the road view free of anything but the road.",
            visual: { type: "image", media: media.settings, fit: "contain", zoomable: true },
          },
        ],
      },
      {
        id: "delivery",
        label: "Outcome",
        stories: [
          {
            id: "whole-product",
            eyebrow: "Outcome / what was built",
            title: "What I delivered.",
            description:
              "A full screen set and an interaction prototype covering pairing, the ride, recordings and settings, plus the settings section in C#. I presented the design to the founder, and the app was built from it.",
            outcome:
              "The app was built from this design. The founder and the team tested it and were happy with the direction.",
            constraint:
              "Next, I'd test whether riders can name the warning level from a one-second glance, and add cues that don't rely on colour alone.",
            supportingVideo: { media: prototype, label: "Watch the interaction prototype" },
            visual: {
              type: "sequence",
              heading: "The Survue interface",
              layout: "mosaic",
              items: [
                item("Home", media.home),
                item("Device found", media.found),
                item("Ready", media.ready),
                item("Green", media.clear),
                item("Yellow", media.yellow),
                item("Red", media.red),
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
