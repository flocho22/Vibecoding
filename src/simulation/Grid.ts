import type { AgentId, Coordinate } from "../types/common.js";
import { compareCoordinates, coordinateKey } from "../types/common.js";
import type { EnvironmentFeature } from "../types/environment.js";
import type { Cell } from "./Cell.js";
import { SeededRandom } from "./random.js";

type FeatureDistribution = Partial<Record<EnvironmentFeature, number>>;

const DEFAULT_DISTRIBUTION: Record<EnvironmentFeature, number> = {
  plain: 0.7,
  forest: 0.15,
  water: 0.1,
  stone: 0.05,
};

export class Grid {
  private readonly cells: Map<string, Cell> = new Map();

  constructor(
    private readonly width: number,
    private readonly height: number,
    random: SeededRandom = new SeededRandom(1),
    distribution: FeatureDistribution = DEFAULT_DISTRIBUTION,
  ) {
    if (width <= 0 || height <= 0) {
      throw new Error("Grid dimensions must be positive");
    }

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const position = { x, y };
        this.cells.set(coordinateKey(position), {
          position,
          feature: this.pickFeature(random, distribution),
          agentId: null,
        });
      }
    }
  }

  getWidth(): number {
    return this.width;
  }

  getHeight(): number {
    return this.height;
  }

  getCells(): Cell[] {
    return Array.from(this.cells.values()).sort((a, b) => compareCoordinates(a.position, b.position));
  }

  isInBounds(position: Coordinate): boolean {
    return position.x >= 0 && position.x < this.width && position.y >= 0 && position.y < this.height;
  }

  getCell(position: Coordinate): Cell {
    if (!this.isInBounds(position)) {
      throw new Error(`Position out of bounds: ${coordinateKey(position)}`);
    }
    const cell = this.cells.get(coordinateKey(position));
    if (!cell) {
      throw new Error(`Missing cell at ${coordinateKey(position)}`);
    }
    return cell;
  }

  getNeighbors(position: Coordinate): Cell[] {
    return this.getVisibleCells(position).filter(
      (cell) => cell.position.x !== position.x || cell.position.y !== position.y,
    );
  }

  getVisibleCells(position: Coordinate): Cell[] {
    const visible: Cell[] = [];
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const candidate = { x: position.x + dx, y: position.y + dy };
        if (this.isInBounds(candidate)) {
          visible.push(this.getCell(candidate));
        }
      }
    }
    return visible.sort((a, b) => compareCoordinates(a.position, b.position));
  }

  setAgent(position: Coordinate, agentId: AgentId | null): void {
    this.getCell(position).agentId = agentId;
  }

  isOccupied(position: Coordinate): boolean {
    return this.getCell(position).agentId !== null;
  }

  private pickFeature(random: SeededRandom, distribution: FeatureDistribution): EnvironmentFeature {
    const weights: Record<EnvironmentFeature, number> = {
      ...DEFAULT_DISTRIBUTION,
      ...distribution,
    };
    const roll = random.next();
    let cumulative = 0;
    for (const feature of ["plain", "forest", "water", "stone"] as EnvironmentFeature[]) {
      cumulative += weights[feature];
      if (roll <= cumulative) {
        return feature;
      }
    }
    return "plain";
  }
}
