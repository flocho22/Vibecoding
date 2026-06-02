import type { Coordinate } from "../types/common.js";
import type { Agent } from "./Agent.js";

export class AgentFactory {
  private sequence = 0;

  createAgent(position: Coordinate, initialEnergy: number): Agent {
    this.sequence += 1;
    return {
      id: `agent_${this.sequence}`,
      position: { ...position },
      status: "alive",
      age: 0,
      energy: initialEnergy,
      memories: [],
      claims: [],
    };
  }
}
