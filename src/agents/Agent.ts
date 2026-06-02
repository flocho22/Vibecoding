import type { Claim } from "../cognition/Claim.js";
import type { Memory } from "../cognition/Memory.js";
import type { AgentId, AgentStatus, Coordinate } from "../types/common.js";

export type Agent = {
  id: AgentId;
  position: Coordinate;
  status: AgentStatus;
  age: number;
  energy: number;
  memories: Memory[];
  claims: Claim[];
};
