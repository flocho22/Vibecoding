import type { AgentId, CellKnowledgeStatus, Coordinate } from "../types/common.js";
import type { EnvironmentFeature } from "../types/environment.js";

export type FeatureEvidence = {
  feature: EnvironmentFeature;
  observedBy: AgentId[];
  claimIds: string[];
};

export type KnowledgeCell = {
  position: Coordinate;
  status: CellKnowledgeStatus;
  verifiedFeature: EnvironmentFeature | null;
  evidence: FeatureEvidence[];
  verifiedAtTick?: number;
};
