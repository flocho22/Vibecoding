import type { Agent } from "./Agent.js";

export function applyEnergyCost(agent: Agent, energyCost: number): void {
  if (agent.status === "dead") {
    return;
  }

  agent.age += 1;
  agent.energy -= energyCost;
  if (agent.energy <= 0) {
    agent.energy = 0;
    agent.status = "dead";
  }
}
