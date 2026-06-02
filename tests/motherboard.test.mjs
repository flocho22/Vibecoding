import test from "node:test";
import assert from "node:assert/strict";
import { Motherboard } from "../dist/motherboard/Motherboard.js";

function claim(id, agentId, feature) {
  return {
    id,
    agentId,
    tick: 1,
    subject: { type: "cell", position: { x: 2, y: 3 } },
    observedFeature: feature,
    observerPosition: { x: 2, y: 2 },
    status: "pending",
    corroboratedBy: [],
    createdAtTick: 1,
  };
}

test("Motherboard starts unknown with entropy equal to total cells", () => {
  const motherboard = new Motherboard(20, 20);
  assert.equal(motherboard.getVerifiedCellCount(), 0);
  assert.equal(motherboard.getEntropyScore(), 400);
  assert.equal(motherboard.getKnowledgeCell({ x: 2, y: 3 }).status, "unknown");
});

test("Motherboard marks a first claim as pending", () => {
  const motherboard = new Motherboard(20, 20);
  motherboard.submitClaims([claim("claim_1", "agent_1", "forest")], 1);
  assert.equal(motherboard.getKnowledgeCell({ x: 2, y: 3 }).status, "pending");
  assert.equal(motherboard.getPendingClaims().length, 1);
  assert.equal(motherboard.getEntropyScore(), 400);
});

test("Motherboard verifies a cell after two different agents report the same feature", () => {
  const motherboard = new Motherboard(20, 20);
  const first = claim("claim_1", "agent_1", "forest");
  const second = claim("claim_2", "agent_2", "forest");
  motherboard.submitClaims([first], 1);
  motherboard.submitClaims([second], 2);
  const knowledge = motherboard.getKnowledgeCell({ x: 2, y: 3 });
  assert.equal(knowledge.status, "verified");
  assert.equal(knowledge.verifiedFeature, "forest");
  assert.equal(motherboard.getVerifiedCellCount(), 1);
  assert.equal(motherboard.getEntropyScore(), 399);
  assert.equal(first.status, "accepted");
  assert.equal(second.status, "accepted");
});

test("Motherboard does not verify same-agent or conflicting feature claims", () => {
  const sameAgentBoard = new Motherboard(20, 20);
  sameAgentBoard.submitClaims([
    claim("claim_1", "agent_1", "forest"),
    claim("claim_2", "agent_1", "forest"),
  ], 1);
  assert.equal(sameAgentBoard.getVerifiedCellCount(), 0);

  const conflictBoard = new Motherboard(20, 20);
  conflictBoard.submitClaims([
    claim("claim_3", "agent_1", "forest"),
    claim("claim_4", "agent_2", "water"),
  ], 1);
  assert.equal(conflictBoard.getVerifiedCellCount(), 0);
});
