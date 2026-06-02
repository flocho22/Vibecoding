export function calculateEntropy(totalCells: number, verifiedCells: number): number {
  return Math.max(0, totalCells - verifiedCells);
}
