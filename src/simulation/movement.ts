import type { Agent } from "../agents/Agent.js";
import type { Motherboard } from "../motherboard/Motherboard.js";
import type { Coordinate } from "../types/common.js";
import { compareCoordinates, coordinateKey } from "../types/common.js";
import type { Grid } from "./Grid.js";

export type MoveDecision = {
  agentId: string;
  from: Coordinate;
  to: Coordinate;
  score: number;
};

function scorePosition(position: Coordinate, grid: Grid, motherboard: Motherboard): number {
  return grid
    .getVisibleCells(position)
    .filter((cell) => motherboard.getKnowledgeCell(cell.position).status !== "verified").length;
}

export function chooseMove(agent: Agent, grid: Grid, motherboard: Motherboard): MoveDecision {
  if (agent.status === "dead") {
    return { agentId: agent.id, from: { ...agent.position }, to: { ...agent.position }, score: -1 };
  }

  const candidates = [agent.position, ...grid.getNeighbors(agent.position).map((cell) => cell.position)]
    .filter((position) => coordinateKey(position) === coordinateKey(agent.position) || !grid.isOccupied(position))
    .map((position) => ({ position, score: scorePosition(position, grid, motherboard) }))
    .sort((a, b) => b.score - a.score || compareCoordinates(a.position, b.position));

  const best = candidates[0] ?? { position: agent.position, score: scorePosition(agent.position, grid, motherboard) };
  return {
    agentId: agent.id,
    from: { ...agent.position },
    to: { ...best.position },
    score: best.score,
  };
}

export function resolveMovementConflicts(decisions: MoveDecision[]): MoveDecision[] {
  const byDestination = new Map<string, MoveDecision[]>();

  for (const decision of decisions) {
    const key = coordinateKey(decision.to);
    const existing = byDestination.get(key) ?? [];
    existing.push(decision);
    byDestination.set(key, existing);
  }

  const finalDecisions = new Map<string, MoveDecision>();

  for (const group of byDestination.values()) {
    const ordered = group.sort((a, b) => a.agentId.localeCompare(b.agentId));
    const winner = ordered[0];
    if (winner) {
      finalDecisions.set(winner.agentId, winner);
    }
    for (const loser of ordered.slice(1)) {
      finalDecisions.set(loser.agentId, { ...loser, to: { ...loser.from } });
    }
  }

  let changed = true;
  while (changed) {
    changed = false;
    const decisionsByOriginalPosition = new Map(
      Array.from(finalDecisions.values()).map((decision) => [coordinateKey(decision.from), decision]),
    );

    for (const decision of finalDecisions.values()) {
      if (coordinateKey(decision.from) === coordinateKey(decision.to)) {
        continue;
      }

      const occupantDecision = decisionsByOriginalPosition.get(coordinateKey(decision.to));
      if (occupantDecision && coordinateKey(occupantDecision.from) === coordinateKey(occupantDecision.to)) {
        finalDecisions.set(decision.agentId, { ...decision, to: { ...decision.from } });
        changed = true;
      }
    }
  }

  return Array.from(finalDecisions.values()).sort((a, b) => a.agentId.localeCompare(b.agentId));
}
