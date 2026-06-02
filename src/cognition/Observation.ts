import type { Agent } from "../agents/Agent.js";
import type { AgentId, Coordinate } from "../types/common.js";
import type { EnvironmentFeature } from "../types/environment.js";
import type { Grid } from "../simulation/Grid.js";

let observationSequence = 0;

export type ObservedCell = {
  position: Coordinate;
  feature: EnvironmentFeature;
  agentId: AgentId | null;
};

export type Observation = {
  id: string;
  agentId: AgentId;
  tick: number;
  observerPosition: Coordinate;
  visibleCells: ObservedCell[];
};

export function resetObservationIds(): void {
  observationSequence = 0;
}

export function createObservation(agent: Agent, grid: Grid, tick: number): Observation {
  observationSequence += 1;
  return {
    id: `observation_${observationSequence}`,
    agentId: agent.id,
    tick,
    observerPosition: { ...agent.position },
    visibleCells: grid.getVisibleCells(agent.position).map((cell) => ({
      position: { ...cell.position },
      feature: cell.feature,
      agentId: cell.agentId,
    })),
  };
}
