import type { AIClassificationResult } from "./ai-classifier";

export interface RiskScore {
  final_score: number;
  risk_level: "SAFE" | "CAUTION" | "HIGH_RISK";
  heuristic_score: number;
  llm_score: number;
}

export class RiskScorer {
  /**
   * Compute final risk score by fusing heuristic and AI scores
   * 
   * Algorithm:
   * 1. Convert AI risk_level to numeric score weighted by confidence
   * 2. Combine heuristic_score (0-1) and llm_score (0-1) with alpha weighting
   * 3. Categorize final score into SAFE/CAUTION/HIGH_RISK
   */
  computeFinalScore(
    heuristicScore: number,
    aiResult: AIClassificationResult
  ): RiskScore {
    // Alpha parameter: weight between heuristics and AI
    // 0.5 = equal weight to both approaches
    const alpha = 0.5;

    // Convert AI risk level to numeric score
    let llmScore: number;
    if (aiResult.risk_level === "HIGH_RISK") {
      llmScore = 1.0 * aiResult.confidence;
    } else if (aiResult.risk_level === "CAUTION") {
      llmScore = 0.6 * aiResult.confidence;
    } else { // SAFE
      llmScore = 0.1 * aiResult.confidence;
    }

    // Fuse scores
    const finalScore = alpha * heuristicScore + (1 - alpha) * llmScore;

    // Categorize final score
    let riskLevel: "SAFE" | "CAUTION" | "HIGH_RISK";
    if (finalScore <= 0.3) {
      riskLevel = "SAFE";
    } else if (finalScore <= 0.6) {
      riskLevel = "CAUTION";
    } else {
      riskLevel = "HIGH_RISK";
    }

    return {
      final_score: Math.min(1, Math.max(0, finalScore)),
      risk_level: riskLevel,
      heuristic_score: heuristicScore,
      llm_score: llmScore
    };
  }

  /**
   * Aggregate multiple token scores into wallet-level summary
   */
  aggregateWalletScore(tokenScores: RiskScore[]): {
    wallet_score: number;
    wallet_risk_level: "SAFE" | "CAUTION" | "HIGH_RISK";
    high_risk_count: number;
    caution_count: number;
    safe_count: number;
  } {
    if (tokenScores.length === 0) {
      return {
        wallet_score: 0,
        wallet_risk_level: "SAFE",
        high_risk_count: 0,
        caution_count: 0,
        safe_count: 0
      };
    }

    // Count tokens by risk level
    const high_risk_count = tokenScores.filter(s => s.risk_level === "HIGH_RISK").length;
    const caution_count = tokenScores.filter(s => s.risk_level === "CAUTION").length;
    const safe_count = tokenScores.filter(s => s.risk_level === "SAFE").length;

    // Wallet score is weighted average with higher weight on risky tokens
    let weightedSum = 0;
    let totalWeight = 0;

    for (const score of tokenScores) {
      let weight = 1;
      if (score.risk_level === "HIGH_RISK") {
        weight = 3; // High risk tokens have 3x weight
      } else if (score.risk_level === "CAUTION") {
        weight = 2; // Caution tokens have 2x weight
      }

      weightedSum += score.final_score * weight;
      totalWeight += weight;
    }

    const wallet_score = totalWeight > 0 ? weightedSum / totalWeight : 0;

    // Wallet risk level
    let wallet_risk_level: "SAFE" | "CAUTION" | "HIGH_RISK";
    if (high_risk_count > 0 || wallet_score > 0.6) {
      wallet_risk_level = "HIGH_RISK";
    } else if (caution_count > 0 || wallet_score > 0.3) {
      wallet_risk_level = "CAUTION";
    } else {
      wallet_risk_level = "SAFE";
    }

    return {
      wallet_score: Math.min(1, Math.max(0, wallet_score)),
      wallet_risk_level,
      high_risk_count,
      caution_count,
      safe_count
    };
  }
}

export const riskScorer = new RiskScorer();
