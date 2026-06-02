# Motherboard Simulation

Motherboard is a TypeScript grid simulation MVP inspired by Conway's Game of Life and collective map-making systems.

Agents move through a 20x20 world, observe nearby environmental features, create cell-level claims, and submit those claims to a central Motherboard. A claim is accepted only when a second agent independently reports the same feature for the same cell. Accepted claims verify cells in the Motherboard's knowledge map and reduce environmental entropy.

## Sprint One Scope

- 20x20 grid world
- Four environmental features: `plain`, `water`, `forest`, `stone`
- Rule-based agents with movement and energy
- Local observations covering the current cell plus adjacent cells
- Cell-level claims derived from observations
- Agent memories derived from claim batches
- Motherboard knowledge map with pending and verified cells
- Entropy score based on unverified cells remaining
- Terminal demo and automated tests

## Commands

```bash
npm run dev
npm test
npm run typecheck
```

## Simulation Goal

The agents' sprint-one goal is to reduce the entropy of their environment by moving, observing, making claims, and verifying those claims with other agents to build a reliable shared map of the grid.
