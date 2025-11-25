import OpenAI from "openai";
import type { HeuristicFeatures } from "./heuristics";

export interface AIClassificationResult {
  risk_level: "SAFE" | "CAUTION" | "HIGH_RISK";
  confidence: number;
  reasons: string[];
  recommended_actions: string[];
  explain_short: string;
}

export class AIClassifier {
  private openai: OpenAI | null = null;

  constructor() {
    const apiKey = process.env.OPENAI_API_KEY;
    if (apiKey) {
      this.openai = new OpenAI({ apiKey });
    } else {
      console.warn("OPENAI_API_KEY not set. AI classification will fall back to heuristics only.");
    }
  }

  /**
   * Classify token risk using GPT-5 based on heuristic features
   */
  async classifyToken(
    features: HeuristicFeatures,
    contractAddress: string,
    tokenName?: string
  ): Promise<AIClassificationResult> {
    // If OpenAI is not configured, return heuristic-based classification
    if (!this.openai) {
      return this.fallbackClassification(features);
    }

    try {
      const prompt = this.buildPrompt(features, contractAddress, tokenName);

      const completion = await this.openai.chat.completions.create({
        model: "gpt-4o", // Using GPT-4o (latest model as of Nov 2025)
        messages: [
          {
            role: "system",
            content: "You are a blockchain security expert analyzing cryptocurrency tokens for scam risk on Polygon network. Provide clear, actionable security assessments based on on-chain heuristics."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        response_format: { type: "json_object" },
        temperature: 0.3, // Low temperature for consistent security assessments
      });

      const responseText = completion.choices[0]?.message?.content;
      if (!responseText) {
        throw new Error("Empty response from OpenAI");
      }

      const parsed = JSON.parse(responseText) as AIClassificationResult;

      // Validate response structure
      if (!parsed.risk_level || !parsed.confidence || !Array.isArray(parsed.reasons)) {
        throw new Error("Invalid response structure from OpenAI");
      }

      // Clamp confidence to [0, 1]
      parsed.confidence = Math.max(0, Math.min(1, parsed.confidence));

      return parsed;
    } catch (error) {
      console.error("Error calling OpenAI API:", error);
      // Fall back to heuristic-based classification
      return this.fallbackClassification(features);
    }
  }

  /**
   * Build prompt for GPT with structured JSON output
   */
  private buildPrompt(
    features: HeuristicFeatures,
    contractAddress: string,
    tokenName?: string
  ): string {
    return `Analyze this Polygon token for scam/rug-pull risk:

Token: ${tokenName || "Unknown"} (${contractAddress})

On-Chain Heuristics:
- Contract Age: ${features.contract_age_days.toFixed(1)} days
- Owner Holding: ${features.owner_holding_percent.toFixed(1)}% of supply
- Liquidity: $${features.liquidity_usd.toLocaleString()} USD
- Holder Count: ${features.holder_count.toLocaleString()}
- Contract Verified: ${features.is_verified ? "Yes" : "No"}
- Code Size: ${features.code_size.toLocaleString()} bytes
- Has Mint Function: ${features.has_mint_function ? "Yes" : "No"}
- Total Transactions: ${features.total_tx_count.toLocaleString()}

Respond in JSON format with:
{
  "risk_level": "SAFE" | "CAUTION" | "HIGH_RISK",
  "confidence": 0.0-1.0 (how confident are you in this assessment),
  "reasons": ["list", "of", "specific", "risk", "factors"],
  "recommended_actions": ["what", "user", "should", "do"],
  "explain_short": "1-2 sentence summary in plain English"
}

Risk Guidelines:
- HIGH_RISK: Contract <3 days old, owner >70%, liquidity <$5K, <100 holders, unverified, or has mint function with high owner holding
- CAUTION: Contract <30 days old, owner >50%, liquidity <$20K, <500 holders, unverified
- SAFE: Contract >30 days old, owner <50%, liquidity >$20K, >500 holders, verified

Focus on actionable insights for non-technical users.`;
  }

  /**
   * Fallback classification when OpenAI is unavailable
   * Uses rule-based logic on heuristics
   */
  private fallbackClassification(features: HeuristicFeatures): AIClassificationResult {
    let riskLevel: "SAFE" | "CAUTION" | "HIGH_RISK" = "SAFE";
    const reasons: string[] = [];
    const actions: string[] = [];
    let riskScore = 0;

    // Evaluate each risk factor
    if (features.contract_age_days < 3) {
      reasons.push(`Very new contract (only ${features.contract_age_days.toFixed(1)} days old)`);
      riskScore += 3;
    } else if (features.contract_age_days < 7) {
      reasons.push(`New contract (${features.contract_age_days.toFixed(0)} days old)`);
      riskScore += 2;
    }

    if (features.owner_holding_percent > 70) {
      reasons.push(`Owner holds ${features.owner_holding_percent.toFixed(1)}% of supply`);
      riskScore += 3;
    } else if (features.owner_holding_percent > 50) {
      reasons.push(`High owner concentration (${features.owner_holding_percent.toFixed(1)}%)`);
      riskScore += 2;
    }

    if (features.liquidity_usd < 5000) {
      reasons.push(`Very low liquidity ($${features.liquidity_usd.toLocaleString()})`);
      riskScore += 3;
    } else if (features.liquidity_usd < 20000) {
      reasons.push(`Low liquidity ($${features.liquidity_usd.toLocaleString()})`);
      riskScore += 1;
    }

    if (features.holder_count < 100) {
      reasons.push(`Very few holders (${features.holder_count})`);
      riskScore += 2;
    } else if (features.holder_count < 500) {
      reasons.push(`Limited holders (${features.holder_count})`);
      riskScore += 1;
    }

    if (!features.is_verified) {
      reasons.push("Contract not verified on PolygonScan");
      riskScore += 2;
    }

    if (features.has_mint_function && features.owner_holding_percent > 50) {
      reasons.push("Can mint new tokens with high owner control");
      riskScore += 2;
    }

    // Determine risk level based on score
    if (riskScore >= 7) {
      riskLevel = "HIGH_RISK";
      actions.push("Do not interact with this token");
      actions.push("Remove any existing approvals immediately");
      actions.push("Exit position if you hold this token");
    } else if (riskScore >= 3) {
      riskLevel = "CAUTION";
      actions.push("Proceed with extreme caution");
      actions.push("Only invest amounts you can afford to lose");
      actions.push("Monitor liquidity and holder count closely");
    } else {
      riskLevel = "SAFE";
      actions.push("Token appears relatively safe based on on-chain metrics");
      actions.push("Continue normal due diligence before interacting");
    }

    // Generate short explanation
    const explainShort = reasons.length > 0
      ? `${reasons.slice(0, 2).join(" and ")}${reasons.length > 2 ? ` and ${reasons.length - 2} more factors` : ""}.`
      : "No significant risk factors detected.";

    return {
      risk_level: riskLevel,
      confidence: 0.85, // Fixed confidence for rule-based fallback
      reasons,
      recommended_actions: actions,
      explain_short: explainShort
    };
  }
}

export const aiClassifier = new AIClassifier();
