import type { AgentId, Coordinate } from "../types/common.js";
import type { EnvironmentFeature } from "../types/environment.js";

export type Cell = {
  position: Coordinate;
  feature: EnvironmentFeature;
  agentId: AgentId | null;
};
