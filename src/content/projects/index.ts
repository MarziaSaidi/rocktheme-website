export {
  getAllProjects,
  getFeaturedProjects,
  getNextProject,
  getPreviousProject,
  getProjectBySlug,
  getProjectRoute,
  getProjectStaticParams,
  requireProjectBySlug,
} from "./projectLoader";
export { projectRegistry } from "./projectRegistry";
export { getCaseStudyStages } from "./caseStudyAdapter";
export { getCaseStudyColors } from "./caseStudyColors";
export {
  BLOCK_LAYOUT,
  PROJECT_ACCENT_BEHAVIORS,
  PROJECT_BLOCK_TYPES,
  PROJECT_SCENE_PLACEMENTS,
  PROJECT_VISUAL_EMPHASIS,
} from "./project.types";
export type {
  BlockColumns,
  BlockMediaPosition,
  BlockTone,
  BlockWidth,
  CaseStudyBlock,
  CaseStudyInfo,
  CaseStudyStage,
  CaseStudyStory,
  CaseStudyColors,
  CaseStudyReel,
  FocusRegion,
  ImageMedia,
  Project,
  ProjectBlockType,
  ProjectMedia,
  ProjectAccentBehavior,
  ProjectScenePlacement,
  ProjectVisualEmphasis,
  StoryVisual,
  VideoMedia,
} from "./project.types";
