import type { Claim } from "../cognition/Claim.js";
import { coordinateKey } from "../types/common.js";
import type { Coordinate } from "../types/common.js";
import type { EnvironmentFeature } from "../types/environment.js";
import { calculateEntropy } from "./entropy.js";
import type { FeatureEvidence, KnowledgeCell } from "./KnowledgeCell.js";

export class Motherboard {
  private readonly knowledge = new Map<string, KnowledgeCell>();
  private readonly claims = new Map<string, Claim>();
  private readonly pendingClaimIds = new Set<string>();
  private readonly acceptedClaimIds = new Set<string>();
  private readonly rejectedClaimIds = new Set<string>();

  constructor(private readonly width: number, private readonly height: number) {
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const position = { x, y };
        this.knowledge.set(coordinateKey(position), {
          position,
          status: "unknown",
          verifiedFeature: null,
          evidence: [],
        });
      }
    }
  }

  submitClaims(claims: Claim[], tick: number): Claim[] {
    const newlyAccepted: Claim[] = [];

    for (const claim of claims) {
      this.claims.set(claim.id, claim);
      this.pendingClaimIds.add(claim.id);

      const cell = this.getKnowledgeCell(claim.subject.position);
      const evidence = this.upsertEvidence(cell, claim.observedFeature);
      if (!evidence.observedBy.includes(claim.agentId)) {
        evidence.observedBy.push(claim.agentId);
      }
      if (!evidence.claimIds.includes(claim.id)) {
        evidence.claimIds.push(claim.id);
      }

      if (cell.status === "unknown") {
        cell.status = "pending";
      }

      if (cell.status !== "verified" && evidence.observedBy.length >= 2) {
        cell.status = "verified";
        cell.verifiedFeature = evidence.feature;
        cell.verifiedAtTick = tick;
        for (const claimId of evidence.claimIds) {
          const accepted = this.claims.get(claimId);
          if (accepted && accepted.status !== "accepted") {
            accepted.status = "accepted";
            accepted.acceptedAtTick = tick;
            accepted.corroboratedBy = evidence.observedBy.filter((agentId) => agentId !== accepted.agentId);
            this.pendingClaimIds.delete(claimId);
            this.acceptedClaimIds.add(claimId);
            newlyAccepted.push(accepted);
          }
        }
      } else if (cell.status === "verified" && cell.verifiedFeature === claim.observedFeature) {
        claim.status = "accepted";
        claim.acceptedAtTick = tick;
        claim.corroboratedBy = evidence.observedBy.filter((agentId) => agentId !== claim.agentId);
        this.pendingClaimIds.delete(claim.id);
        this.acceptedClaimIds.add(claim.id);
        newlyAccepted.push(claim);
      }
    }

    return newlyAccepted;
  }

  getKnowledgeCell(position: Coordinate): KnowledgeCell {
    const cell = this.knowledge.get(coordinateKey(position));
    if (!cell) {
      throw new Error(`No knowledge cell exists at ${coordinateKey(position)}`);
    }
    return cell;
  }

  getVerifiedCellCount(): number {
    return Array.from(this.knowledge.values()).filter((cell) => cell.status === "verified").length;
  }

  getEntropyScore(): number {
    return calculateEntropy(this.width * this.height, this.getVerifiedCellCount());
  }

  getPendingClaims(): Claim[] {
    return Array.from(this.pendingClaimIds).map((id) => this.claims.get(id)).filter((claim): claim is Claim => Boolean(claim));
  }

  getAcceptedClaims(): Claim[] {
    return Array.from(this.acceptedClaimIds).map((id) => this.claims.get(id)).filter((claim): claim is Claim => Boolean(claim));
  }

  getRejectedClaims(): Claim[] {
    return Array.from(this.rejectedClaimIds).map((id) => this.claims.get(id)).filter((claim): claim is Claim => Boolean(claim));
  }

  getKnowledgeCells(): KnowledgeCell[] {
    return Array.from(this.knowledge.values());
  }

  private upsertEvidence(cell: KnowledgeCell, feature: EnvironmentFeature): FeatureEvidence {
    let evidence = cell.evidence.find((entry) => entry.feature === feature);
    if (!evidence) {
      evidence = { feature, observedBy: [], claimIds: [] };
      cell.evidence.push(evidence);
    }
    return evidence;
  }
}
