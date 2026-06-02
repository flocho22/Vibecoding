import test from "node:test";
import assert from "node:assert/strict";
import { AgentFactory } from "../dist/agents/AgentFactory.js";
import { Motherboard } from "../dist/motherboard/Motherboard.js";
import { Grid } from "../dist/simulation/Grid.js";
import { chooseMove, resolveMovementConflicts } from "../dist/simulation/movement.js";
import { SeededRandom } from "../dist/simulation/random.js";

function plainGrid(width = 5, height = 5) {
  return new Grid(width, height, new SeededRandom(1), { plain: 1, forest: 0, water: 0, stone: 0 });
}

function verifiedClaim(id, agentId, x, y) {
  return {
    id,
    agentId,
    tick: 1,
    subject: { type: "cell", position: { x, y } },
    observedFeature: "plain",
    observerPosition: { x, y },
    status: "pending",
    corroboratedBy: [],
    createdAtTick: 1,
  };
}

test("Movement chooses a move that reveals unverified cells", () => {
  const grid = plainGrid();
  const motherboard = new Motherboard(5, 5);
  const agent = new AgentFactory().createAgent({ x: 2, y: 2 }, 50);
  grid.setAgent(agent.position, agent.id);

  motherboard.submitClaims([
    verifiedClaim("claim_1", "agent_1", 0, 0), verifiedClaim("claim_2", "agent_2", 0, 0),
    verifiedClaim("claim_3", "agent_1", 1, 0), verifiedClaim("claim_4", "agent_2", 1, 0),
    verifiedClaim("claim_5", "agent_1", 2, 0), verifiedClaim("claim_6", "agent_2", 2, 0),
    verifiedClaim("claim_7", "agent_1", 0, 1), verifiedClaim("claim_8", "agent_2", 0, 1),
    verifiedClaim("claim_9", "agent_1", 1, 1), verifiedClaim("claim_10", "agent_2", 1, 1),
    verifiedClaim("claim_11", "agent_1", 2, 1), verifiedClaim("claim_12", "agent_2", 2, 1),
  ], 1);

  const decision = chooseMove(agent, grid, motherboard);
  assert.notDeepEqual(decision.to, { x: 1, y: 1 });
  assert.equal(grid.isInBounds(decision.to), true);
});

test("Movement resolves destination conflicts by lowest agent id", () => {
  const decisions = resolveMovementConflicts([
    { agentId: "agent_2", from: { x: 1, y: 0 }, to: { x: 1, y: 1 }, score: 9 },
    { agentId: "agent_1", from: { x: 0, y: 1 }, to: { x: 1, y: 1 }, score: 9 },
  ]);

  assert.deepEqual(decisions.find((decision) => decision.agentId === "agent_1")?.to, { x: 1, y: 1 });
  assert.deepEqual(decisions.find((decision) => decision.agentId === "agent_2")?.to, { x: 1, y: 0 });
});
