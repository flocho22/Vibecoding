import type { AgentId } from "../types/common.js";
import type { EnvironmentFeature } from "../types/environment.js";
import type { Claim } from "./Claim.js";

let memorySequence = 0;

export type Memory = {
  id: string;
  agentId: AgentId;
  tick: number;
  claimIds: string[];
  summary: string;
};

export function resetMemoryIds(): void {
  memorySequence = 0;
}

export function createMemoryFromClaims(agentId: AgentId, tick: number, claims: Claim[]): Memory {
  memorySequence += 1;
  const featureCounts = claims.reduce<Record<EnvironmentFeature, number>>(
    (counts, claim) => {
      counts[claim.observedFeature] += 1;
      return counts;
    },
    { plain: 0, water: 0, forest: 0, stone: 0 },
  );

  const summary = `At tick ${tick}, I observed ${claims.length} nearby cells (${featureCounts.plain} plain, ${featureCounts.water} water, ${featureCounts.forest} forest, ${featureCounts.stone} stone).`;

  return {
    id: `memory_${memorySequence}`,
    agentId,
    tick,
    claimIds: claims.map((claim) => claim.id),
    summary,
  };
}
