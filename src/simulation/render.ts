import { FEATURE_SYMBOLS } from "../types/environment.js";
import type { Grid } from "./Grid.js";
import type { Motherboard } from "../motherboard/Motherboard.js";

export function renderGrid(grid: Grid): string {
  const rows: string[] = [];
  for (let y = 0; y < grid.getHeight(); y += 1) {
    const symbols: string[] = [];
    for (let x = 0; x < grid.getWidth(); x += 1) {
      const cell = grid.getCell({ x, y });
      symbols.push(cell.agentId ? "A" : FEATURE_SYMBOLS[cell.feature]);
    }
    rows.push(symbols.join(" "));
  }
  return rows.join("\n");
}

export function renderKnowledgeMap(motherboard: Motherboard, width: number, height: number): string {
  const rows: string[] = [];
  for (let y = 0; y < height; y += 1) {
    const symbols: string[] = [];
    for (let x = 0; x < width; x += 1) {
      const knowledge = motherboard.getKnowledgeCell({ x, y });
      symbols.push(knowledge.status === "verified" && knowledge.verifiedFeature ? FEATURE_SYMBOLS[knowledge.verifiedFeature] : "?");
    }
    rows.push(symbols.join(" "));
  }
  return rows.join("\n");
}
