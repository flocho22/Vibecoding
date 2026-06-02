export type Coordinate = {
  x: number;
  y: number;
};

export type AgentId = string;
export type AgentStatus = "alive" | "dead";
export type ClaimStatus = "pending" | "accepted" | "rejected";
export type CellKnowledgeStatus = "unknown" | "pending" | "verified";

export function coordinateKey(position: Coordinate): string {
  return `${position.x},${position.y}`;
}

export function sameCoordinate(a: Coordinate, b: Coordinate): boolean {
  return a.x === b.x && a.y === b.y;
}

export function compareCoordinates(a: Coordinate, b: Coordinate): number {
  return a.y - b.y || a.x - b.x;
}
