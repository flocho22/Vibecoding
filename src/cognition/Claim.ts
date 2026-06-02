import type { AgentId, ClaimStatus, Coordinate } from "../types/common.js";
import { coordinateKey } from "../types/common.js";
import type { EnvironmentFeature } from "../types/environment.js";
import type { Observation } from "./Observation.js";

let claimSequence = 0;

export type Claim = {
  id: string;
  agentId: AgentId;
  tick: number;
  subject: {
    type: "cell";
    position: Coordinate;
  };
  observedFeature: EnvironmentFeature;
  observerPosition: Coordinate;
  status: ClaimStatus;
  corroboratedBy: AgentId[];
  createdAtTick: number;
  acceptedAtTick?: number;
};

export function resetClaimIds(): void {
  claimSequence = 0;
}

export function createClaimsFromObservation(observation: Observation): Claim[] {
  return observation.visibleCells.map((cell) => {
    claimSequence += 1;
    return {
      id: `claim_${claimSequence}`,
      agentId: observation.agentId,
      tick: observation.tick,
      subject: {
        type: "cell",
        position: { ...cell.position },
      },
      observedFeature: cell.feature,
      observerPosition: { ...observation.observerPosition },
      status: "pending",
      corroboratedBy: [],
      createdAtTick: observation.tick,
    };
  });
}

export function claimEvidenceKey(claim: Claim): string {
  return `${coordinateKey(claim.subject.position)}:${claim.observedFeature}`;
}
