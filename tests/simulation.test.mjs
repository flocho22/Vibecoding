import test from "node:test";
import assert from "node:assert/strict";
import { Simulation } from "../dist/simulation/Simulation.js";

test("Simulation initializes with configured dimensions and agents", () => {
  const simulation = new Simulation({
    width: 20,
    height: 20,
    initialAgentCount: 10,
    initialAgentEnergy: 5,
    energyCostPerTick: 1,
    memoryLimit: 10,
    seed: 1,
  });
  const snapshot = simulation.getSnapshot();
  assert.equal(snapshot.width, 20);
  assert.equal(snapshot.height, 20);
  assert.equal(snapshot.livingAgents, 10);
  assert.equal(snapshot.entropyScore, 400);
});

test("Simulation steps through observing, claiming, verification, movement, and energy", () => {
  const simulation = new Simulation({
    width: 20,
    height: 20,
    initialAgentCount: 20,
    initialAgentEnergy: 5,
    energyCostPerTick: 1,
    memoryLimit: 10,
    seed: 1,
  });
  const beforePositions = simulation.getAgents().map((agent) => `${agent.position.x},${agent.position.y}`);
  const snapshot = simulation.step();
  const afterPositions = simulation.getAgents().map((agent) => `${agent.position.x},${agent.position.y}`);

  assert.equal(snapshot.tick, 1);
  assert.equal(snapshot.claimsCreatedThisTick > 0, true);
  assert.equal(snapshot.acceptedClaims > 0, true);
  assert.equal(snapshot.verifiedCells > 0, true);
  assert.equal(snapshot.entropyScore < 400, true);
  assert.equal(snapshot.averageEnergy, 4);
  assert.notDeepEqual(afterPositions, beforePositions);
  assert.equal(simulation.getAgents().every((agent) => agent.memories.length === 1), true);
});

test("Simulation is repeatable with the same seed", () => {
  const config = {
    width: 20,
    height: 20,
    initialAgentCount: 20,
    initialAgentEnergy: 5,
    energyCostPerTick: 1,
    memoryLimit: 10,
    seed: 42,
  };
  const first = new Simulation(config);
  const second = new Simulation(config);
  assert.deepEqual(first.run(3), second.run(3));
});

test("Simulation kills agents when energy reaches zero", () => {
  const simulation = new Simulation({
    width: 20,
    height: 20,
    initialAgentCount: 5,
    initialAgentEnergy: 1,
    energyCostPerTick: 1,
    memoryLimit: 10,
    seed: 1,
  });
  const snapshot = simulation.step();
  assert.equal(snapshot.livingAgents, 0);
  assert.equal(snapshot.deadAgents, 5);
});
