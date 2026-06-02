import test from "node:test";
import assert from "node:assert/strict";
import { Grid } from "../dist/simulation/Grid.js";
import { SeededRandom } from "../dist/simulation/random.js";
import { ENVIRONMENT_FEATURES } from "../dist/types/environment.js";

function plainGrid(width = 20, height = 20) {
  return new Grid(width, height, new SeededRandom(1), { plain: 1, forest: 0, water: 0, stone: 0 });
}

test("Grid creates a 20x20 grid with valid environmental features", () => {
  const grid = new Grid(20, 20, new SeededRandom(1));
  assert.equal(grid.getWidth(), 20);
  assert.equal(grid.getHeight(), 20);
  assert.equal(grid.getCells().length, 400);
  assert.equal(grid.getCells().every((cell) => ENVIRONMENT_FEATURES.includes(cell.feature)), true);
});

test("Grid returns visible cells including the current cell", () => {
  const grid = plainGrid();
  assert.equal(grid.getVisibleCells({ x: 10, y: 10 }).length, 9);
  assert.equal(grid.getVisibleCells({ x: 0, y: 0 }).length, 4);
  assert.equal(grid.getVisibleCells({ x: 0, y: 10 }).length, 6);
});

test("Grid tracks agent placement and removal", () => {
  const grid = plainGrid();
  grid.setAgent({ x: 2, y: 3 }, "agent_1");
  assert.equal(grid.isOccupied({ x: 2, y: 3 }), true);
  assert.equal(grid.getCell({ x: 2, y: 3 }).agentId, "agent_1");
  grid.setAgent({ x: 2, y: 3 }, null);
  assert.equal(grid.isOccupied({ x: 2, y: 3 }), false);
});

test("Grid rejects out-of-bounds coordinates", () => {
  const grid = plainGrid();
  assert.throws(() => grid.getCell({ x: -1, y: 0 }), /out of bounds/);
  assert.throws(() => grid.getCell({ x: 20, y: 0 }), /out of bounds/);
});
