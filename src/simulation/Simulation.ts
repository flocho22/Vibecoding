import { AgentFactory } from "../agents/AgentFactory.js";
import type { Agent } from "../agents/Agent.js";
import { applyEnergyCost } from "../agents/agentRules.js";
import { createClaimsFromObservation, resetClaimIds } from "../cognition/Claim.js";
import type { Claim } from "../cognition/Claim.js";
import { createMemoryFromClaims, resetMemoryIds } from "../cognition/Memory.js";
import { createObservation, resetObservationIds } from "../cognition/Observation.js";
import { Motherboard } from "../motherboard/Motherboard.js";
import type { Coordinate } from "../types/common.js";
import { coordinateKey } from "../types/common.js";
import { Grid } from "./Grid.js";
import { chooseMove, resolveMovementConflicts } from "./movement.js";
import { SeededRandom } from "./random.js";

export type SimulationConfig = {
  width: number;
  height: number;
  initialAgentCount: number;
  initialAgentEnergy: number;
  energyCostPerTick: number;
  memoryLimit: number;
  seed?: number;
};

export type SimulationSnapshot = {
  tick: number;
  width: number;
  height: number;
  livingAgents: number;
  deadAgents: number;
  claimsCreatedThisTick: number;
  totalClaims: number;
  pendingClaims: number;
  acceptedClaims: number;
  acceptedClaimsThisTick: number;
  verifiedCells: number;
  entropyScore: number;
  averageEnergy: number;
};

export const DEFAULT_SIMULATION_CONFIG: SimulationConfig = {
  width: 20,
  height: 20,
  initialAgentCount: 20,
  initialAgentEnergy: 50,
  energyCostPerTick: 1,
  memoryLimit: 10,
  seed: 1,
};

export class Simulation {
  private tick = 0;
  private readonly grid: Grid;
  private readonly agents = new Map<string, Agent>();
  private readonly motherboard: Motherboard;
  private readonly random: SeededRandom;
  private claimsCreatedThisTick = 0;
  private acceptedClaimsThisTick = 0;

  constructor(private readonly config: SimulationConfig = DEFAULT_SIMULATION_CONFIG) {
    resetObservationIds();
    resetClaimIds();
    resetMemoryIds();

    this.random = new SeededRandom(config.seed ?? 1);
    this.grid = new Grid(config.width, config.height, this.random);
    this.motherboard = new Motherboard(config.width, config.height);
    this.spawnInitialAgents();
  }

  step(): SimulationSnapshot {
    this.tick += 1;
    this.claimsCreatedThisTick = 0;
    this.acceptedClaimsThisTick = 0;

    const livingAgents = this.getLivingAgents();
    const claimsForTick: Claim[] = [];

    for (const agent of livingAgents) {
      const observation = createObservation(agent, this.grid, this.tick);
      const claims = createClaimsFromObservation(observation);
      claimsForTick.push(...claims);
      agent.claims.push(...claims);
      agent.memories.push(createMemoryFromClaims(agent.id, this.tick, claims));
      if (agent.memories.length > this.config.memoryLimit) {
        agent.memories = agent.memories.slice(-this.config.memoryLimit);
      }
    }

    this.claimsCreatedThisTick = claimsForTick.length;
    const accepted = this.motherboard.submitClaims(claimsForTick, this.tick);
    this.acceptedClaimsThisTick = accepted.length;

    this.moveLivingAgents();
    this.ageAndSpendEnergy();

    return this.getSnapshot();
  }

  run(ticks: number): SimulationSnapshot {
    let snapshot = this.getSnapshot();
    for (let i = 0; i < ticks; i += 1) {
      snapshot = this.step();
    }
    return snapshot;
  }

  getSnapshot(): SimulationSnapshot {
    const agents = Array.from(this.agents.values());
    const livingAgents = agents.filter((agent) => agent.status === "alive");
    const averageEnergy = livingAgents.length > 0
      ? livingAgents.reduce((sum, agent) => sum + agent.energy, 0) / livingAgents.length
      : 0;

    return {
      tick: this.tick,
      width: this.config.width,
      height: this.config.height,
      livingAgents: livingAgents.length,
      deadAgents: agents.length - livingAgents.length,
      claimsCreatedThisTick: this.claimsCreatedThisTick,
      totalClaims: agents.reduce((sum, agent) => sum + agent.claims.length, 0),
      pendingClaims: this.motherboard.getPendingClaims().length,
      acceptedClaims: this.motherboard.getAcceptedClaims().length,
      acceptedClaimsThisTick: this.acceptedClaimsThisTick,
      verifiedCells: this.motherboard.getVerifiedCellCount(),
      entropyScore: this.motherboard.getEntropyScore(),
      averageEnergy,
    };
  }

  getGrid(): Grid {
    return this.grid;
  }

  getMotherboard(): Motherboard {
    return this.motherboard;
  }

  getAgents(): Agent[] {
    return Array.from(this.agents.values());
  }

  private spawnInitialAgents(): void {
    const totalCells = this.config.width * this.config.height;
    if (this.config.initialAgentCount > totalCells) {
      throw new Error("Cannot spawn more agents than cells");
    }

    const factory = new AgentFactory();
    const availablePositions: Coordinate[] = this.grid.getCells().map((cell) => cell.position);

    for (let i = 0; i < this.config.initialAgentCount; i += 1) {
      const index = this.random.nextInt(availablePositions.length);
      const [position] = availablePositions.splice(index, 1);
      if (!position) {
        throw new Error("No available position for agent");
      }
      const agent = factory.createAgent(position, this.config.initialAgentEnergy);
      this.agents.set(agent.id, agent);
      this.grid.setAgent(position, agent.id);
    }
  }

  private getLivingAgents(): Agent[] {
    return Array.from(this.agents.values()).filter((agent) => agent.status === "alive");
  }

  private moveLivingAgents(): void {
    const decisions = this.getLivingAgents().map((agent) => chooseMove(agent, this.grid, this.motherboard));
    const resolvedDecisions = resolveMovementConflicts(decisions);

    for (const decision of resolvedDecisions) {
      if (coordinateKey(decision.from) !== coordinateKey(decision.to)) {
        this.grid.setAgent(decision.from, null);
      }
    }

    for (const decision of resolvedDecisions) {
      const agent = this.agents.get(decision.agentId);
      if (!agent || agent.status === "dead") {
        continue;
      }
      agent.position = { ...decision.to };
      this.grid.setAgent(decision.to, agent.id);
    }
  }

  private ageAndSpendEnergy(): void {
    for (const agent of this.getLivingAgents()) {
      applyEnergyCost(agent, this.config.energyCostPerTick);
      if (agent.status === "dead") {
        this.grid.setAgent(agent.position, null);
      }
    }
  }
}
