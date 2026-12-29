import type { ImageMedia, Project } from "../project.types";

// Native Figma exports, used at their intrinsic dimensions in the existing
// case study reel. These are design evidence, not screenshots of a live app.
const image = (file: string, alt: string, width = 430, height = 932): ImageMedia => ({
  kind: "image",
  src: `/images/projects/survue/story/case-study/${file}.png`,
  alt,
  width,
  height,
});

const media = {
  hardware: image(
    "survue-hardware",
    "Original Survue product photograph: camera-equipped rear light with illuminated red lamp and camera lens.",
    396,
    628,
  ),
  settings: {
    kind: "image",
    src: "/images/projects/survue/story/settings-v4.png",
    alt: "Original Settings interface design showing the connected device, alert, device and appearance groups. Values are examples, not a live device.",
    width: 430,
    height: 1000,
  } satisfies ImageMedia,
  originalHigh: image(
    "original-high",
    "Earlier high urgency design: red Car close behind warning, outlined vehicle on the rear road, 12 m reading, sound icon and End ride.",
  ),
  instrument: image(
    "concept-instrument",
    "Instrument concept: high risk wording and large distance dominate the left side, with the vehicle in a narrow rear view on the right.",
  ),
  rearField: image(
    "concept-rear-field",
    "Rear field concept: a large dark road with a red vehicle marker, a fixed rider marker and a distance next to the vehicle.",
  ),
  signal: image(
    "concept-signal",
    "Signal concept: a large red warning surface groups the words Vehicle close behind and sample distance above the rear road.",
  ),
  monitoring: image(
    "ride-monitoring",
    "Monitoring design: connected status, empty rear road, rider marked You, No vehicle detected, Mute phone and End ride.",
  ),
  approaching: image(
    "ride-approaching",
    "Approaching vehicle design: amber Car approaching message, approximate distance on the schematic road and Caution in the lower panel.",
  ),
  high: image(
    "ride-high-risk",
    "High urgency design: red Car close behind message, rider and vehicle on the rear road, High risk wording and approximately 12 m behind. The value is illustrative.",
  ),
  light: image(
    "ride-light",
    "Light appearance of the high urgency design, keeping the same hierarchy with dark text and strong red warning contrast.",
  ),
  largeText: image(
    "ride-large-text",
    "Larger text layout study for high urgency with low battery: expanded content, large warning, distance and full width controls.",
    375,
    1040,
  ),
  overlap: image(
    "ride-overlap",
    "Overlapping alert design: Survue battery low at the top, Car close behind and High risk still primary.",
  ),
  limited: image(
    "ride-limited",
    "Limited detection design: neutral road with no unreliable vehicle position and the message Vehicles may be missed.",
  ),
  lost: image(
    "ride-connection-lost",
    "Connection lost during warning: no live positions or distance, No live vehicle alerts, and a Reconnect control.",
  ),
  reconnecting: image(
    "ride-reconnecting",
    "Reconnecting design: no live vehicle alerts or positions while waiting for a connection.",
  ),
  preparation: image(
    "pair-prepare",
    "Prepare your Survue sheet showing the physical device, power and proximity instructions and a Find my Survue action.",
  ),
  confirmation: image(
    "pair-confirm",
    "Is this your Survue device confirmation sheet, with an example device name, Connect and Not my device.",
  ),
  connecting: image(
    "pair-connecting",
    "Connecting sheet with device image, indeterminate progress and Cancel connection.",
  ),
  originalPair: image(
    "pair-original-finish",
    "Earlier Finish setup concept with three completed checks for pairing, alerts and storage.",
  ),
  connected: image(
    "pair-connected",
    "Survue connected result sheet that confirms the connection without claiming other readiness checks.",
  ),
  unconfirmed: image(
    "pair-readiness-unknown",
    "Phone alerts not confirmed recovery sheet with an explicit warning, Check again and Back to setup.",
  ),
} as const;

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
  placeholderFields: ["deviceContractAndValidation"],
  homepageImage: {
    kind: "image",
    src: "/images/projects/survue/monolith-screen.jpg",
    alt: "Survue welcome screen beside a rear vehicle warning design.",
    width: 640,
    height: 922,
  },
  caseStudyUrl: "/work/survue",
  visualEmphasis: "standard",
  scenePlacement: "mid",
  accentBehavior: "project",
  shortDescription:
    "I designed Survue’s companion app for a camera-equipped cycling tail light and contributed to development in C#. The design challenge was helping riders understand what was happening behind them at a glance.",
  accentColor: "#F50B46",
  seo: {
    title: "Survue cycling safety app",
    description:
      "Designing for a brief glance: rear traffic warnings, device failure and trustworthy pairing in Survue’s cycling safety app.",
  },
  caseStudy: {
    storyPlayback: "manual",
    titleSignature: "approach",
    colors: { bg: "#150d0e", text: "#f4e2e3", highlight: "#ff3355", plate: "#22161a" },
    reel: { fullStory: "final-direction" },
    info: {
      about: {
        summary:
          "A companion app for a camera-equipped bike tail light. Designed around the seconds a cyclist can spare for a glance.",
        description:
          "Survue detects vehicles approaching from behind and is designed to warn the cyclist. The companion app brings rear traffic information, device setup, recorded clips and settings together. The hard part was choosing what matters while a rider is moving, and what the interface should say when its information is incomplete.",
        contribution:
          "As founding product designer, I led the app structure, flows, wireframes, interface and interactive prototypes. I presented the work to the founder, collaborated with two engineering interns and implemented Settings in C# and .NET MAUI. The app was built from my original designs. The riding and pairing studies below are prototype evidence.",
      },
      timeline: "September to December 2024",
      team: "Founder and two engineering interns",
      roleNote: "Led mobile product design and contributed to the C# implementation.",
      status: "App built from original designs",
      deliverables: {
        design: "Product flows, mobile interface, components and interactive prototypes.",
        code: "Settings implementation in C# and .NET MAUI.",
      },
      deliverablesLabel: "My work",
      responsibilities: [
        "Product design and interaction flows",
        "Visual system and prototyping",
        "Settings development in C# and .NET MAUI",
      ],
      tools: ["Figma", "C#", ".NET MAUI"],
      platform: "Mobile · iOS and Android",
      projectType: "Cycling safety app",
    },
    stages: [
      {
        id: "context",
        label: "The moment that matters",
        stories: [
          {
            id: "second-pair-of-eyes",
            anchorAliases: ["glance", "problem"],
            title: "Designing for the seconds that matter",
            summary:
              "A cyclist has little attention to spare. Survue’s interface must communicate the meaning of a warning before the rider has to study the screen.",
            description:
              "A handlebar-mounted phone is not a dashboard someone can read at length. The rider needs to understand whether the device detects a vehicle, whether the situation calls for attention and where the vehicle is in relation to them.\n\nI treated setup, recordings and settings as tasks outside the active ride. The riding interface can then concentrate on rear traffic, warning level and only the controls that belong in that moment.",
            supportingPoints: [
              "Prioritize rear traffic over ride statistics.",
              "The road shows relative position, not precise lanes.",
            ],
            decision: "Give the rear traffic warning the visual priority, not the ride statistics.",
            constraint:
              "The road is a schematic, not a map or an accuracy guarantee. The app supports the rider’s awareness; it does not replace checking the road.",
            visual: {
              type: "sequence",
              heading: "Survue hardware and riding prototype · not to scale",
              items: [item("Riding prototype", media.high), item("Camera tail light", media.hardware)],
            },
          },
        ],
      },
      {
        id: "challenge",
        label: "Designing under stress",
        stories: [
          {
            id: "distance-and-risk",
            title: "What should a warning say first?",
            summary:
              "Three concepts, one high urgency condition. I chose the integrated hierarchy, not a new visual identity.",
            supportingPoints: [
              "Instrument: easy to locate the number, less room for spatial context.",
              "Rear field: position is clear; the number is harder to locate.",
              "Signal: urgency stands out, but the large warning surface dominates.",
            ],
            description:
              "Instrument places the warning and range first. It has a stable numerical read, but the narrow road gives less spatial context. Rear field puts the road first, tying range to the vehicle; that asks the rider to look for a moving number. Signal brings the warning and range together in a large color surface. This makes urgency prominent, but the surface competes with the original road and can overwhelm repeated warnings.\n\nThe integrated hierarchy was the strongest foundation. Rather than carry over the full visual concept, I kept Survue’s recognizable road, cyclist artwork, outlined vehicle and compact warning pill. The concepts express design tradeoffs, not tested performance.",
            decision:
              "Choose the relationship between urgency and position. Keep the visual identity that already belongs to Survue.",
            considered: "A status-led instrument, a large spatial field, and an integrated signal.",
            tradeoff:
              "A schematic road asks the rider to interpret a picture. Stable warning words and a range reading give an alternative way to read the same state.",
            annotations: [
              {
                x: 25,
                y: 34,
                shot: 0,
                title: "Instrument · stable numbers",
                body: "Warning and distance have the strongest hierarchy. The narrow spatial view is the cost.",
              },
              {
                x: 64,
                y: 44,
                shot: 1,
                title: "Rear field · position first",
                body: "Position leads. The distance moves with the vehicle and may take more searching to read.",
              },
              {
                x: 42,
                y: 23,
                shot: 2,
                title: "Signal · integrated warning",
                body: "Words and distance share one strong warning field. The large color area is less restrained than the existing Survue interface.",
              },
            ],
            visual: {
              type: "sequence",
              heading: "Three concepts · same sample high urgency condition",
              items: [
                item("Instrument", media.instrument),
                item("Rear field", media.rearField),
                item("Signal", media.signal),
              ],
            },
          },
        ],
      },
      {
        id: "detection",
        label: "The riding experience",
        stories: [
          {
            id: "warning-comparison",
            title: "Make the warning clearer without changing Survue",
            summary:
              "I kept the original road, vehicle markers and warning pill. The changes make the signal easier to interpret.",
            supportingPoints: [
              "Explicit risk wording and an approximate distance supplement the road.",
              "Device status replaces unsupported recording and battery time estimates.",
              "Mute phone describes the proposed scope of the control.",
            ],
            description:
              "The earlier layout already had the right ingredients: a clear traffic view, warning pill and a consistent bottom panel. I kept those relationships. I removed the implied recording event and battery-hours estimate where the available app signal was not established.\n\nThe design uses an explicit risk label, a stable warning location, a rider label and approximate distance. Mute phone names the proposed scope of the control instead of leaving the speaker icon open to interpretation. The actual mute and recording behavior needs engineering confirmation.",
            annotations: [
              {
                x: 50,
                y: 8,
                shot: 1,
                title: "State what is known",
                body: "A connection status replaces the implied recording event. Estimated battery hours are not shown without verified telemetry.",
              },
              {
                x: 50,
                y: 14,
                shot: 1,
                title: "Urgency in words and icon",
                body: "The recognizable warning pill and risk wording do not rely on red alone.",
              },
              {
                x: 62,
                y: 32,
                shot: 1,
                title: "Anchor the rider",
                body: "You identifies the cyclist. The road and vehicle marker convey relative position, not precise lanes.",
              },
              {
                x: 31,
                y: 72,
                shot: 1,
                title: "Range is an estimate",
                body: "The approximate symbol avoids presenting the sample 12 m as an exact measured gap.",
              },
              {
                x: 83,
                y: 66,
                shot: 1,
                title: "Label the control",
                body: "Mute phone expresses the intended scope. Actual phone and hardware alert behavior must be confirmed.",
              },
            ],
            visual: {
              type: "comparison",
              before: media.originalHigh,
              after: media.high,
              beforeLabel: "Before",
              afterLabel: "Riding prototype",
            },
          },
          {
            id: "final-direction",
            title: "One road. Three warning states.",
            summary:
              "Monitoring, caution and high risk share the same road, lower panel and End ride position. The alert changes; the rider’s reading pattern does not.",
            supportingPoints: [
              "No vehicle detected is not a guarantee that the road is clear.",
              "Caution and high risk use wording and icons, not color alone.",
              "A stable layout keeps the same reading pattern as urgency changes.",
            ],
            description:
              "When no vehicle is detected, the connected status and quiet road communicate monitoring rather than safety. An approaching vehicle adds the amber warning and caution label. A higher urgency state increases the warning prominence and uses explicit high risk wording. The same position and typography relationships remain throughout.\n\nUse the screen viewer to explore these illustrated states at phone size. All distances and ride values are examples; the viewer is a design simulation, not live vehicle detection or a calibrated risk model.",
            annotations: [
              {
                x: 51,
                y: 69,
                shot: 0,
                title: "Monitoring, not all clear",
                body: "No vehicle detected is the current reported condition; it does not promise safety.",
              },
              {
                x: 51,
                y: 14,
                shot: 1,
                title: "Caution is explicit",
                body: "Car approaching, amber and Caution work together. The road and controls remain in place.",
              },
              {
                x: 55,
                y: 50,
                shot: 1,
                title: "Relative position",
                body: "The marker and approximate reading offer context without suggesting a calibrated lane or distance scale.",
              },
              {
                x: 48,
                y: 14,
                shot: 2,
                title: "High urgency",
                body: "A red surface and warning symbol support the words Car close behind; color is not the sole signal.",
              },
              {
                x: 30,
                y: 73,
                shot: 2,
                title: "A second way to read urgency",
                body: "The lower panel repeats the risk words and provides an approximate distance in a stable location.",
              },
              {
                x: 50,
                y: 91,
                shot: 2,
                title: "Controls stay put",
                body: "End ride retains its position. The phone mute behavior is a design proposal, not a verified hardware alarm control.",
              },
            ],
            visual: {
              type: "sequence",
              heading: "Illustrative riding states · not live sensor data",
              items: [
                item("Monitoring", media.monitoring),
                item("Approaching", media.approaching),
                item("High urgency", media.high),
              ],
            },
          },
          {
            id: "reading-conditions",
            title: "Keep the hierarchy as reading conditions change",
            summary:
              "Light appearance retains the warning structure. Larger text reflows vertically instead of shrinking the safety message.",
            supportingPoints: [
              "Daylight readability and native text scaling still need device testing.",
            ],
            description:
              "Daylight and larger text put pressure on the same hierarchy. The light design keeps the warning wording and contrast, with the road still secondary to the message. The enlarged text study expands vertically rather than clipping the warning or compressing the controls.\n\nThese are design studies, not proof of outdoor performance, native text scaling or screen reader behavior. Those checks require the real app on a device.",
            visual: {
              type: "sequence",
              heading: "Appearance and larger text studies",
              items: [item("Light appearance", media.light), item("Larger text", media.largeText)],
            },
          },
        ],
      },
      {
        id: "failure",
        label: "When technology fails",
        stories: [
          {
            id: "unreliable-signal",
            title: "An empty road is not the same as missing data",
            summary:
              "Traffic urgency and device health need separate places. When the phone cannot trust the signal, it must never show a stale vehicle position as live information.",
            supportingPoints: [
              "High risk takes priority over a simultaneous battery warning.",
              "Limited detection says vehicles may be missed.",
              "Lost connection removes live positions and exposes recovery.",
            ],
            description:
              "A low battery warning should not erase a valid high urgency vehicle warning; device status sits above the traffic message. Limited detection is different from quiet monitoring, so the design uses a neutral road and states that vehicles may be missed.\n\nIf the connection is lost during a warning, the phone should remove the stale vehicle marker and range, explain that live vehicle alerts are unavailable, and offer reconnect. Reconnecting must not look like monitoring has resumed. Fresh data must establish the next valid state. These proposed rules require confirmation against the app’s real connection and detection events.",
            decision:
              "Keep both warning meanings visible when data is valid. Remove data that is no longer trustworthy when its source is unavailable.",
            annotations: [
              {
                x: 51,
                y: 8,
                shot: 0,
                title: "Separate battery status",
                body: "Battery low stays visible while Car close behind and High risk retain priority.",
              },
              {
                x: 52,
                y: 14,
                shot: 1,
                title: "Name the limitation",
                body: "Detection limited is not the same as no vehicle detected. The card explains vehicles may be missed.",
              },
              {
                x: 50,
                y: 53,
                shot: 2,
                title: "Clear the stale vehicle",
                body: "Last vehicle location and range are removed. No live vehicle alerts are shown as available.",
              },
              {
                x: 84,
                y: 66,
                shot: 2,
                title: "Recovery has a place",
                body: "Reconnect replaces phone mute while the connection is unavailable.",
              },
              {
                x: 50,
                y: 71,
                shot: 3,
                title: "No premature recovery",
                body: "The reconnecting state continues to say No live vehicle alerts until fresh information is available.",
              },
            ],
            visual: {
              type: "sequence",
              heading: "Illustrative device and traffic states",
              items: [
                item("High risk + low battery", media.overlap),
                item("Limited detection", media.limited),
                item("Connection lost", media.lost),
                item("Reconnecting", media.reconnecting),
              ],
            },
          },
        ],
      },
      {
        id: "pairing",
        label: "Trust before the ride",
        stories: [
          {
            id: "around-the-ride",
            anchorAliases: ["structure", "complete-flow"],
            title: "Make the first connection understandable",
            summary:
              "A short preparation step makes discovery understandable without changing the familiar product imagery or bottom sheet.",
            supportingPoints: [
              "Explain Bluetooth before discovery.",
              "Let the rider reject the wrong device.",
              "Show an honest wait with cancellation, not invented progress.",
            ],
            description:
              "Pairing is the rider’s first interaction with a product whose alerts they may depend on. Preparation explains why Bluetooth access is needed and asks the rider to power the device and keep it nearby. Confirmation offers Not my device rather than forcing the rider to connect to the first result. Connecting communicates an indeterminate wait and offers cancellation instead of promising technical milestones.\n\nPermission denial, no device found, wrong selection, cancelled connection and connection failure need recoverable routes. The actual advertised device identity, Bluetooth permissions, timeout, retry and cancellation behavior must be confirmed with engineering.",
            annotations: [
              {
                x: 33,
                y: 81,
                shot: 0,
                title: "Explain before permission",
                body: "The preparation message explains the purpose of Bluetooth and what to do with the device before discovery.",
              },
              {
                x: 48,
                y: 94,
                shot: 1,
                title: "Allow a different device",
                body: "Not my device offers a clear alternative. The displayed device name is sample content.",
              },
              {
                x: 50,
                y: 93,
                shot: 2,
                title: "Make progress honest",
                body: "An indeterminate connecting status avoids claiming stages or percentage progress that the app may not report. Cancellation is explicit.",
              },
            ],
            visual: {
              type: "sequence",
              heading: "Prepare · Confirm · Connect",
              items: [
                item("Preparation", media.preparation),
                item("Confirmation", media.confirmation),
                item("Connecting", media.connecting),
              ],
            },
          },
          {
            id: "connection-readiness",
            title: "Connected does not necessarily mean ready",
            summary:
              "A Bluetooth connection alone does not establish alert readiness or recording storage. Confirm only what is known.",
            supportingPoints: [
              "Replace the assumed completed checklist with connection feedback.",
              "If alerts are unconfirmed, explain the limitation and offer recovery.",
            ],
            description:
              "An earlier finish screen marked pairing, alerts and storage as completed together. A Bluetooth connection is not evidence that every check has passed. The connection result confirms the phone is connected to Survue, while the readiness-unknown state explicitly tells the rider not to rely on app alerts.\n\nCheck again and Back to setup are proposed recovery paths. A readiness signal, storage and alert telemetry, permission handling and reconnect behavior need a verified app and firmware contract. These design states do not demonstrate an actual connection.",
            annotations: [
              {
                x: 51,
                y: 25,
                shot: 0,
                title: "An assumed checklist",
                body: "Three green checks suggest app alerts and recording storage are ready simply because pairing finished.",
              },
              {
                x: 47,
                y: 77,
                shot: 1,
                title: "Say exactly what succeeded",
                body: "Survue connected reports the connection alone, not battery, recording or alert readiness.",
              },
              {
                x: 48,
                y: 80,
                shot: 2,
                title: "State the uncertainty",
                body: "Phone alerts not confirmed explains why the rider should not rely on app alerts; recovery is visible.",
              },
            ],
            visual: {
              type: "sequence",
              heading: "Connection result and readiness",
              items: [
                item("Earlier checklist", media.originalPair),
                item("Connected", media.connected),
                item("Readiness unknown", media.unconfirmed),
              ],
            },
          },
        ],
      },
      {
        id: "delivery",
        label: "Delivery and validation",
        stories: [
          {
            id: "whole-product",
            anchorAliases: [
              "validation-plan",
              "takeaways",
              "design-for-a-glance",
              "not-colour-alone",
              "compare-concepts",
              "build-what-i-design",
              "differently",
            ],
            title: "From design decisions to the build",
            summary:
              "I designed the companion app and implemented the Settings screen in C# and .NET MAUI, collaborating with the founder and engineering interns.",
            supportingPoints: [
              "Original Settings design: device context, alerts, appearance and help grouped by purpose.",
              "The app was built from the original designs. This image is a Figma design, not a production screenshot.",
            ],
            visual: {
              type: "image",
              media: media.settings,
              fit: "contain",
            },
            description:
              "My work included app structure, flows, interface, prototyping and the Settings implementation. The original Settings Figma design shows the information architecture I worked on. The values and controls in the design do not verify firmware capabilities; the implementation source is not shown here.\n\nI do not have rider testing results. To validate the riding hierarchy, I would use a stationary setup with cyclists, show the different warning conditions briefly and ask what is happening and what information they understood. I would record recognition errors and uncertainty as well as correct responses. This would assess the interface, not prove collision avoidance.\n\nBefore relying on the failure and pairing designs, I would confirm the device event contract, stale-data rules, range accuracy, audio control scope, Bluetooth connection lifecycle and any readiness signal. I would also test daylight readability, native larger text, screen reader behavior and the physical device.",
            outcome:
              "App design and implementation collaboration; no measured safety or usability outcome is claimed.",
            next: "Validate warning recognition, daylight readability, accessibility and the real app and device event contract.",
          },
        ],
      },
    ],
  },
  nextProjectSlug: "forma",
} satisfies Project;
