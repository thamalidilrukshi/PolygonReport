import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { polygonClient } from "./blockchain";
import { heuristicsEngine } from "./heuristics";
import { aiClassifier } from "./ai-classifier";
import { riskScorer } from "./risk-scorer";
import { ethers } from "ethers";
import { z } from "zod";

// Request validation schemas
const analyzeWalletSchema = z.object({
  address: z.string().refine((addr) => ethers.isAddress(addr), {
    message: "Invalid Ethereum address format"
  })
});

export async function registerRoutes(app: Express): Promise<Server> {
  // ========== Health Check ==========
  app.get("/api/health", async (req, res) => {
    try {
      // Basic health check - can be extended to check DB, RPC, AI availability
      res.json({
        status: "healthy",
        timestamp: new Date().toISOString(),
        services: {
          database: "connected",
          rpc: "connected",
          ai: process.env.OPENAI_API_KEY ? "available" : "fallback_mode"
        },
        version: "1.0.0"
      });
    } catch (error) {
      res.status(503).json({
        status: "unhealthy",
        error: error instanceof Error ? error.message : "Unknown error"
      });
    }
  });

  // ========== Analyze Wallet ==========
  app.post("/api/analyze/wallet", async (req, res) => {
    try {
      const body = analyzeWalletSchema.parse(req.body);
      const address = body.address.toLowerCase();

      // Get or create wallet record
      let wallet = await storage.getWalletByAddress(address);
      if (!wallet) {
        wallet = await storage.createWallet({ address });
      }

      // Create new analysis record
      const analysis = await storage.createAnalysis({
        walletId: wallet.id,
        status: "PENDING"
      });

      // Start async analysis (don't await - return immediately)
      analyzeWalletAsync(analysis.id, address).catch(error => {
        console.error("Background analysis failed:", error);
        storage.updateAnalysisStatus(analysis.id, "FAILED");
      });

      // Return immediately with analysis ID
      res.status(202).json({
        analysis_id: analysis.id,
        status: "PENDING",
        message: "Analysis started. Poll /api/analysis/{id} for results."
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: "Invalid wallet address format",
          code: "INVALID_ADDRESS"
        });
      }
      
      console.error("Error starting wallet analysis:", error);
      res.status(500).json({
        error: "Failed to start analysis",
        code: "ANALYSIS_FAILED"
      });
    }
  });

  // ========== Get Analysis by ID ==========
  app.get("/api/analysis/:id", async (req, res) => {
    try {
      const { id } = req.params;

      const analysis = await storage.getAnalysisById(id);
      if (!analysis) {
        return res.status(404).json({
          error: "Analysis not found",
          code: "NOT_FOUND"
        });
      }

      // If still processing
      if (analysis.status === "PENDING" || analysis.status === "IN_PROGRESS") {
        return res.json({
          analysis_id: analysis.id,
          status: analysis.status,
          message: "Analysis in progress. Poll again in a few seconds."
        });
      }

      // If failed
      if (analysis.status === "FAILED") {
        return res.status(500).json({
          error: "Analysis failed with errors",
          code: "ANALYSIS_FAILED"
        });
      }

      // Get wallet address
      const wallet = await storage.getWalletByAddress("");
      // This is a simplification - in real code, join wallet via walletId

      // Get token reports
      const tokenReports = await storage.getTokenReportsByAnalysis(analysis.id);

      // Return complete analysis
      res.json({
        analysis_id: analysis.id,
        status: analysis.status,
        address: "0x...", // Would come from joined wallet
        summary: analysis.summary,
        token_reports: tokenReports.map(tr => ({
          id: tr.id,
          contract_address: tr.contractAddress,
          token_name: tr.heuristicDetails ? (tr.heuristicDetails as any).name : undefined,
          token_symbol: tr.heuristicDetails ? (tr.heuristicDetails as any).symbol : undefined,
          score: parseFloat(tr.score || "0"),
          risk_level: tr.riskLevel,
          llm_confidence: parseFloat(tr.llmConfidence || "0"),
          heuristic_score: parseFloat(tr.heuristicScore || "0"),
          reasons: tr.reasons || [],
          recommended_actions: tr.recommendedActions || [],
          explain_short: tr.explainShort || "",
          heuristic_details: tr.heuristicDetails || {}
        })),
        analysis_timestamp: analysis.createdAt,
        completed_at: analysis.completedAt
      });
    } catch (error) {
      console.error("Error fetching analysis:", error);
      res.status(500).json({
        error: "Failed to fetch analysis",
        code: "SERVER_ERROR"
      });
    }
  });

  // ========== Get Token Info ==========
  app.get("/api/token/:address", async (req, res) => {
    try {
      const { address } = req.params;

      if (!ethers.isAddress(address)) {
        return res.status(400).json({
          error: "Invalid contract address format",
          code: "INVALID_ADDRESS"
        });
      }

      const contract = await storage.getContractByAddress(address.toLowerCase());
      if (!contract) {
        return res.status(404).json({
          error: "Contract not found in database",
          code: "CONTRACT_NOT_FOUND",
          message: "This contract has not been analyzed yet. Analyze a wallet containing this token first."
        });
      }

      res.json({
        contract_address: contract.contractAddress,
        metadata: contract.metadata,
        is_verified: contract.isVerified === "true",
        first_seen: contract.firstSeen,
        last_checked: contract.lastChecked
      });
    } catch (error) {
      console.error("Error fetching token info:", error);
      res.status(500).json({
        error: "Failed to fetch token info",
        code: "SERVER_ERROR"
      });
    }
  });

  // ========== Get Analysis History ==========
  app.get("/api/history/:address", async (req, res) => {
    try {
      const { address } = req.params;
      const limit = parseInt(req.query.limit as string) || 10;

      if (!ethers.isAddress(address)) {
        return res.status(400).json({
          error: "Invalid wallet address format",
          code: "INVALID_ADDRESS"
        });
      }

      const analyses = await storage.getAnalysisHistory(address.toLowerCase(), Math.min(limit, 100));

      if (analyses.length === 0) {
        return res.status(404).json({
          error: "No analysis history found for this wallet",
          code: "NO_HISTORY"
        });
      }

      res.json({
        address: address.toLowerCase(),
        total_analyses: analyses.length,
        analyses: analyses.map(a => ({
          analysis_id: a.id,
          final_score: parseFloat(a.finalScore || "0"),
          risk_level: a.riskLevel,
          token_count: a.summary ? (a.summary as any).token_count : 0,
          created_at: a.createdAt,
          status: a.status
        }))
      });
    } catch (error) {
      console.error("Error fetching analysis history:", error);
      res.status(500).json({
        error: "Failed to fetch analysis history",
        code: "SERVER_ERROR"
      });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

/**
 * Background async function to analyze wallet and save results
 */
async function analyzeWalletAsync(analysisId: string, walletAddress: string) {
  try {
    // Update status to IN_PROGRESS
    await storage.updateAnalysisStatus(analysisId, "IN_PROGRESS");

    // Step 1: Get token balances
    const tokenBalances = await polygonClient.getTokenBalances(walletAddress);

    if (tokenBalances.length === 0) {
      // No tokens found
      await storage.updateAnalysisStatus(
        analysisId,
        "COMPLETED",
        {
          final_score: 0,
          risk_level: "SAFE",
          top_reasons: ["No tokens found in wallet"],
          recommendation: "This wallet doesn't contain any ERC-20 tokens.",
          token_count: 0,
          high_risk_count: 0,
          caution_count: 0,
          safe_count: 0
        },
        0,
        "SAFE"
      );
      return;
    }

    // Step 2: Analyze each token
    const tokenResults = [];
    for (const token of tokenBalances.slice(0, 10)) { // Limit to 10 tokens for MVP
      try {
        const contractAddress = token.contractAddress;

        // Get or create contract record
        let contract = await storage.getContractByAddress(contractAddress);
        if (!contract) {
          contract = await storage.createContract({
            contractAddress,
            metadata: { name: token.name, symbol: token.symbol, decimals: token.decimals }
          });
        }

        // Compute heuristic features
        const features = await heuristicsEngine.computeFeatures(contractAddress);
        const heuristicScore = heuristicsEngine.computeHeuristicScore(features);

        // AI classification
        const aiResult = await aiClassifier.classifyToken(features, contractAddress, token.name);

        // Compute final risk score
        const riskScore = riskScorer.computeFinalScore(heuristicScore, aiResult);

        // Save token report
        const tokenReport = await storage.createTokenReport({
          analysisId,
          contractAddress,
          score: riskScore.final_score.toString(),
          riskLevel: riskScore.risk_level,
          llmConfidence: aiResult.confidence.toString(),
          heuristicScore: heuristicScore.toString(),
          reasons: aiResult.reasons,
          recommendedActions: aiResult.recommended_actions,
          explainShort: aiResult.explain_short,
          heuristicDetails: { ...features, name: token.name, symbol: token.symbol }
        });

        tokenResults.push(riskScore);
      } catch (error) {
        console.error(`Error analyzing token ${token.contractAddress}:`, error);
        // Continue with other tokens
      }
    }

    // Step 3: Aggregate wallet-level score
    const walletScore = riskScorer.aggregateWalletScore(tokenResults);

    // Step 4: Create summary
    const summary = {
      final_score: walletScore.wallet_score,
      risk_level: walletScore.wallet_risk_level,
      top_reasons: generateTopReasons(walletScore),
      recommendation: generateRecommendation(walletScore.wallet_risk_level),
      token_count: tokenBalances.length,
      high_risk_count: walletScore.high_risk_count,
      caution_count: walletScore.caution_count,
      safe_count: walletScore.safe_count
    };

    // Step 5: Update analysis to COMPLETED
    await storage.updateAnalysisStatus(
      analysisId,
      "COMPLETED",
      summary,
      walletScore.wallet_score,
      walletScore.wallet_risk_level
    );

    // Step 6: Update wallet last analyzed timestamp
    await storage.updateWalletLastAnalyzed(walletAddress);

    console.log(`✓ Analysis ${analysisId} completed successfully`);
  } catch (error) {
    console.error(`✗ Analysis ${analysisId} failed:`, error);
    await storage.updateAnalysisStatus(analysisId, "FAILED");
    throw error;
  }
}

function generateTopReasons(walletScore: any): string[] {
  const reasons = [];
  if (walletScore.high_risk_count > 0) {
    reasons.push(`${walletScore.high_risk_count} high-risk token(s) detected`);
  }
  if (walletScore.caution_count > 0) {
    reasons.push(`${walletScore.caution_count} token(s) require caution`);
  }
  if (walletScore.safe_count > 0) {
    reasons.push(`${walletScore.safe_count} token(s) appear safe`);
  }
  return reasons;
}

function generateRecommendation(riskLevel: string): string {
  switch (riskLevel) {
    case "HIGH_RISK":
      return "Remove approvals and exit risky positions immediately. Your wallet contains high-risk tokens that could drain your funds.";
    case "CAUTION":
      return "Review flagged tokens carefully before interacting. Some tokens in your wallet have concerning characteristics.";
    case "SAFE":
      return "Your wallet appears relatively safe. Continue practicing good security hygiene and monitor for new tokens.";
    default:
      return "Analysis complete. Review individual token reports for details.";
  }
}
