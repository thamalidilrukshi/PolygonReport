import { ethers } from "ethers";

// Polygon RPC configuration - using public RPC as fallback if no API key provided
const POLYGON_RPC_URL = process.env.POLYGON_RPC_URL || "https://polygon-rpc.com";

export class PolygonRPCClient {
  private provider: ethers.JsonRpcProvider;

  constructor() {
    this.provider = new ethers.JsonRpcProvider(POLYGON_RPC_URL);
  }

  /**
   * Get recent transactions for an address
   */
  async getTransactions(address: string, limit: number = 100): Promise<any[]> {
    try {
      // For MVP, we'll use a simplified approach
      // In production, use Alchemy's token API or The Graph for better performance
      const currentBlock = await this.provider.getBlockNumber();
      const fromBlock = Math.max(0, currentBlock - 10000); // Last ~10k blocks

      // Get transaction count to verify wallet activity
      const txCount = await this.provider.getTransactionCount(address);

      return [{
        txCount,
        currentBlock,
        fromBlock
      }];
    } catch (error) {
      console.error("Error fetching transactions:", error);
      throw new Error("Failed to fetch wallet transactions");
    }
  }

  /**
   * Get ERC-20 token balances for an address
   * Note: For production, use Alchemy's getTokenBalances API for better performance
   */
  async getTokenBalances(address: string): Promise<any[]> {
    try {
      // For MVP, we'll return mock data structure
      // In production, integrate with Alchemy Token API:
      // const response = await alchemy.core.getTokenBalances(address);
      
      // Mock token addresses for demo (common Polygon tokens)
      const commonTokens = [
        "0x2791Bca1f2de4661ED88A30C99A7a9449Aa84174", // USDC
        "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", // USDT
        "0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063", // DAI
      ];

      const balances = [];
      for (const tokenAddress of commonTokens) {
        try {
          const balance = await this.getTokenBalance(address, tokenAddress);
          if (balance > 0) {
            const metadata = await this.getTokenMetadata(tokenAddress);
            balances.push({
              contractAddress: tokenAddress,
              balance: balance.toString(),
              ...metadata
            });
          }
        } catch (err) {
          // Skip tokens that fail to load
          continue;
        }
      }

      return balances;
    } catch (error) {
      console.error("Error fetching token balances:", error);
      return []; // Return empty array on error
    }
  }

  /**
   * Get balance for a specific ERC-20 token
   */
  private async getTokenBalance(walletAddress: string, tokenAddress: string): Promise<bigint> {
    const erc20ABI = [
      "function balanceOf(address owner) view returns (uint256)"
    ];
    
    try {
      const contract = new ethers.Contract(tokenAddress, erc20ABI, this.provider);
      const balance = await contract.balanceOf(walletAddress);
      return BigInt(balance.toString());
    } catch (error) {
      return 0n;
    }
  }

  /**
   * Get token metadata (name, symbol, decimals)
   */
  async getTokenMetadata(contractAddress: string): Promise<{
    name: string;
    symbol: string;
    decimals: number;
  }> {
    const erc20ABI = [
      "function name() view returns (string)",
      "function symbol() view returns (string)",
      "function decimals() view returns (uint8)"
    ];

    try {
      const contract = new ethers.Contract(contractAddress, erc20ABI, this.provider);
      
      const [name, symbol, decimals] = await Promise.all([
        contract.name().catch(() => "Unknown"),
        contract.symbol().catch(() => "UNK"),
        contract.decimals().catch(() => 18)
      ]);

      return { name, symbol, decimals: Number(decimals) };
    } catch (error) {
      console.error("Error fetching token metadata:", error);
      return { name: "Unknown", symbol: "UNK", decimals: 18 };
    }
  }

  /**
   * Get contract bytecode size
   */
  async getContractBytecode(contractAddress: string): Promise<string> {
    try {
      const code = await this.provider.getCode(contractAddress);
      return code;
    } catch (error) {
      console.error("Error fetching contract bytecode:", error);
      return "0x";
    }
  }

  /**
   * Get contract creation block (approximation)
   */
  async getContractCreationBlock(contractAddress: string): Promise<number> {
    try {
      // Binary search to find first block where contract exists
      // This is a simplified version - production should use block explorers API
      const currentBlock = await this.provider.getBlockNumber();
      
      // For MVP, estimate based on current block
      // In production, use PolygonScan API for accurate deployment date
      return currentBlock - 10000; // Mock: assume deployed 10k blocks ago
    } catch (error) {
      console.error("Error estimating contract creation:", error);
      return 0;
    }
  }

  /**
   * Get total supply of a token
   */
  async getTotalSupply(contractAddress: string): Promise<bigint> {
    const erc20ABI = ["function totalSupply() view returns (uint256)"];
    
    try {
      const contract = new ethers.Contract(contractAddress, erc20ABI, this.provider);
      const supply = await contract.totalSupply();
      return BigInt(supply.toString());
    } catch (error) {
      console.error("Error fetching total supply:", error);
      return 0n;
    }
  }

  /**
   * Check if contract is verified on PolygonScan
   * Note: This requires PolygonScan API key in production
   */
  async isContractVerified(contractAddress: string): Promise<boolean> {
    // For MVP, return random for demo purposes
    // In production, call PolygonScan API:
    // const apiKey = process.env.POLYGONSCAN_API_KEY;
    // const url = `https://api.polygonscan.com/api?module=contract&action=getabi&address=${contractAddress}&apikey=${apiKey}`;
    
    // Mock verification status
    return Math.random() > 0.3; // 70% verified for demo
  }
}

export const polygonClient = new PolygonRPCClient();
