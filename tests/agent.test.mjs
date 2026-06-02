import test from "node:test";
import assert from "node:assert/strict";
import { AgentFactory } from "../dist/agents/AgentFactory.js";
import { applyEnergyCost } from "../dist/agents/agentRules.js";

test("AgentFactory creates unique living agents with configured energy", () => {
  const factory = new AgentFactory();
  const first = factory.createAgent({ x: 1, y: 1 }, 50);
  const second = factory.createAgent({ x: 2, y: 2 }, 25);
  assert.equal(first.id, "agent_1");
  assert.equal(second.id, "agent_2");
  assert.equal(first.status, "alive");
  assert.equal(first.energy, 50);
  assert.deepEqual(first.memories, []);
  assert.deepEqual(first.claims, []);
});

test("Agent spends energy, ages, and dies at zero energy", () => {
  const agent = new AgentFactory().createAgent({ x: 1, y: 1 }, 2);
  applyEnergyCost(agent, 1);
  assert.equal(agent.age, 1);
  assert.equal(agent.energy, 1);
  assert.equal(agent.status, "alive");
  applyEnergyCost(agent, 1);
  assert.equal(agent.age, 2);
  assert.equal(agent.energy, 0);
  assert.equal(agent.status, "dead");
});
