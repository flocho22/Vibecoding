import test from "node:test";
import assert from "node:assert/strict";
import { AgentFactory } from "../dist/agents/AgentFactory.js";
import { createClaimsFromObservation } from "../dist/cognition/Claim.js";
import { createMemoryFromClaims } from "../dist/cognition/Memory.js";
import { createObservation } from "../dist/cognition/Observation.js";
import { Grid } from "../dist/simulation/Grid.js";
import { SeededRandom } from "../dist/simulation/random.js";

function plainGrid() {
  return new Grid(20, 20, new SeededRandom(1), { plain: 1, forest: 0, water: 0, stone: 0 });
}

test("Observation includes visible cells and occupancy", () => {
  const grid = plainGrid();
  const agent = new AgentFactory().createAgent({ x: 5, y: 5 }, 50);
  grid.setAgent(agent.position, agent.id);
  const observation = createObservation(agent, grid, 1);
  assert.equal(observation.visibleCells.length, 9);
  assert.equal(observation.visibleCells.find((cell) => cell.position.x === 5 && cell.position.y === 5)?.agentId, agent.id);
});

test("Claims are created one per visible cell and start pending", () => {
  const grid = plainGrid();
  const agent = new AgentFactory().createAgent({ x: 0, y: 0 }, 50);
  grid.setAgent(agent.position, agent.id);
  const claims = createClaimsFromObservation(createObservation(agent, grid, 1));
  assert.equal(claims.length, 4);
  assert.equal(claims.every((claim) => claim.status === "pending"), true);
  assert.equal(claims[0].subject.type, "cell");
  assert.equal(claims[0].observedFeature, "plain");
});

test("Memory summarizes claims", () => {
  const grid = plainGrid();
  const agent = new AgentFactory().createAgent({ x: 5, y: 5 }, 50);
  const claims = createClaimsFromObservation(createObservation(agent, grid, 3));
  const memory = createMemoryFromClaims(agent.id, 3, claims);
  assert.equal(memory.agentId, agent.id);
  assert.equal(memory.tick, 3);
  assert.equal(memory.claimIds.length, 9);
  assert.match(memory.summary, /I observed 9 nearby cells/);
});
