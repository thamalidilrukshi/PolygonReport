import { polygonClient } from "./blockchain";

export interface HeuristicFeatures {
  contract_age_days: number;
  owner_holding_percent: number;
  liquidity_usd: number;
  holder_count: number;
  is_verified: boolean;
  code_size: number;
  has_mint_function: boolean;
  total_tx_count: number;
}

export class HeuristicsEngine {
  /**
   * Compute all heuristic features for a token contract
   */
  async computeFeatures(contractAddress: string): Promise<HeuristicFeatures> {
    try {
      // Fetch on-chain data in parallel
      const [
        bytecode,
        metadata,
        isVerified,
        creationBlock,
        totalSupply
      ] = await Promise.all([
        polygonClient.getContractBytecode(contractAddress),
        polygonClient.getTokenMetadata(contractAddress),
        polygonClient.isContractVerified(contractAddress),
        polygonClient.getContractCreationBlock(contractAddress),
        polygonClient.getTotalSupply(contractAddress)
      ]);

      const currentBlock = await polygonClient["provider"].getBlockNumber();
      const blocksSinceCreation = currentBlock - creationBlock;
      
      // Approximate: 2 second block time on Polygon
      const contract_age_days = (blocksSinceCreation * 2) / (60 * 60 * 24);

      // Code size in bytes
      const code_size = (bytecode.length - 2) / 2; // Remove 0x and convert hex to bytes

      // Check for mint function in bytecode (simplified detection)
      const has_mint_function = this.detectMintFunction(bytecode);

      // For MVP, use mock data for complex metrics
      // In production, fetch real data from The Graph or Dex APIs
      const owner_holding_percent = Math.random() * 100; // Mock
      const liquidity_usd = Math.random() * 100000; // Mock
      const holder_count = Math.floor(Math.random() * 10000); // Mock
      const total_tx_count = Math.floor(Math.random() * 50000); // Mock

      return {
        contract_age_days: Math.max(0, contract_age_days),
        owner_holding_percent,
        liquidity_usd,
        holder_count,
        is_verified: isVerified,
        code_size,
        has_mint_function,
        total_tx_count
      };
    } catch (error) {
      console.error("Error computing heuristic features:", error);
      // Return safe defaults on error
      return {
        contract_age_days: 365, // Assume old if unknown
        owner_holding_percent: 0,
        liquidity_usd: 100000,
        holder_count: 1000,
        is_verified: false,
        code_size: 0,
        has_mint_function: false,
        total_tx_count: 0
      };
    }
  }

  /**
   * Compute normalized heuristic risk score (0 = safe, 1 = risky)
   */
  computeHeuristicScore(features: HeuristicFeatures): number {
    let riskScore = 0;
    let weight = 0;

    // Contract age (newer = riskier)
    if (features.contract_age_days < 7) {
      riskScore += 0.3;
      weight += 1;
    } else if (features.contract_age_days < 30) {
      riskScore += 0.15;
      weight += 1;
    } else {
      weight += 1; // No risk added
    }

    // Owner concentration (higher = riskier)
    if (features.owner_holding_percent > 70) {
      riskScore += 0.25;
      weight += 1;
    } else if (features.owner_holding_percent > 50) {
      riskScore += 0.15;
      weight += 1;
    } else {
      weight += 1;
    }

    // Liquidity (lower = riskier)
    if (features.liquidity_usd < 5000) {
      riskScore += 0.2;
      weight += 1;
    } else if (features.liquidity_usd < 20000) {
      riskScore += 0.1;
      weight += 1;
    } else {
      weight += 1;
    }

    // Holder count (fewer = riskier)
    if (features.holder_count < 100) {
      riskScore += 0.15;
      weight += 1;
    } else if (features.holder_count < 500) {
      riskScore += 0.08;
      weight += 1;
    } else {
      weight += 1;
    }

    // Verification status (unverified = riskier)
    if (!features.is_verified) {
      riskScore += 0.1;
      weight += 1;
    } else {
      weight += 1;
    }

    // Mint function (present = riskier)
    if (features.has_mint_function) {
      riskScore += 0.1;
      weight += 1;
    } else {
      weight += 1;
    }

    // Normalize to [0, 1]
    const normalizedScore = weight > 0 ? riskScore / weight : 0;
    return Math.min(1, Math.max(0, normalizedScore));
  }

  /**
   * Detect if bytecode contains mint function signature
   * Simplified detection - checks for common mint function selectors
   */
  private detectMintFunction(bytecode: string): boolean {
    if (!bytecode || bytecode === "0x") return false;

    // Common mint function selectors:
    // mint(address,uint256): 0x40c10f19
    // mint(uint256): 0xa0712d68
    const mintSelectors = ["40c10f19", "a0712d68"];

    const bytecodeStr = bytecode.toLowerCase();
    return mintSelectors.some(selector => bytecodeStr.includes(selector));
  }
}

export const heuristicsEngine = new HeuristicsEngine();
