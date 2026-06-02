import { DEFAULT_SIMULATION_CONFIG, Simulation } from "./simulation/Simulation.js";
import { renderGrid, renderKnowledgeMap } from "./simulation/render.js";

const simulation = new Simulation(DEFAULT_SIMULATION_CONFIG);
const totalCells = DEFAULT_SIMULATION_CONFIG.width * DEFAULT_SIMULATION_CONFIG.height;

console.log("Motherboard Simulation");
console.log(`Grid: ${DEFAULT_SIMULATION_CONFIG.width}x${DEFAULT_SIMULATION_CONFIG.height}`);
console.log(`Agents: ${DEFAULT_SIMULATION_CONFIG.initialAgentCount}`);
console.log("Environmental features: plain, water, forest, stone");
console.log("Goal: verify the map and reduce entropy");
console.log("");
console.log("True grid at tick 0:");
console.log(renderGrid(simulation.getGrid()));
console.log("");

for (let i = 0; i < 20; i += 1) {
  const snapshot = simulation.step();
  console.log(`Tick ${snapshot.tick}`);
  console.log(`Living agents: ${snapshot.livingAgents}`);
  console.log(`Dead agents: ${snapshot.deadAgents}`);
  console.log(`Claims created this tick: ${snapshot.claimsCreatedThisTick}`);
  console.log(`Accepted claims this tick: ${snapshot.acceptedClaimsThisTick}`);
  console.log(`Total accepted claims: ${snapshot.acceptedClaims}`);
  console.log(`Verified cells: ${snapshot.verifiedCells} / ${totalCells}`);
  console.log(`Entropy: ${snapshot.entropyScore}`);
  console.log(`Average energy: ${snapshot.averageEnergy.toFixed(1)}`);
  console.log(renderGrid(simulation.getGrid()));
  console.log("");
}

console.log("Motherboard verified knowledge map:");
console.log(renderKnowledgeMap(simulation.getMotherboard(), DEFAULT_SIMULATION_CONFIG.width, DEFAULT_SIMULATION_CONFIG.height));
