import { formaProject } from "./records/forma.project";
import { getCampusProject } from "./records/get-campus.project";
import { newStartMobileProject } from "./records/new-start-mobile.project";
import { playgroundProject } from "./records/playground.project";
import { qalinProject } from "./records/qalin.project";
import { relayProject } from "./records/relay.project";
import { supportIqProject } from "./records/supportiq.project";
import { survueProject } from "./records/survue.project";
import { wildwoodProject } from "./records/wildwood.project";
import type { Project } from "./project.types";

/**
 * The registry is the single import boundary for project records.
 * Display order is always derived from each record's `order` field.
 */
export const projectRegistry = [
  formaProject,
  qalinProject,
  relayProject,
  supportIqProject,
  getCampusProject,
  newStartMobileProject,
  wildwoodProject,
  survueProject,
  playgroundProject,
] satisfies readonly Project[];
