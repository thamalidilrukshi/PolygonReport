import { eq, desc } from "drizzle-orm";
import { db } from "./db";
import {
  wallets,
  analyses,
  tokenReports,
  contracts,
  type Wallet,
  type Analysis,
  type TokenReport,
  type Contract,
  type InsertWallet,
  type InsertAnalysis,
  type InsertTokenReport,
  type InsertContract
} from "@shared/schema";

export interface IStorage {
  // Wallet operations
  getWalletByAddress(address: string): Promise<Wallet | undefined>;
  createWallet(wallet: InsertWallet): Promise<Wallet>;
  updateWalletLastAnalyzed(address: string): Promise<void>;

  // Analysis operations
  getAnalysisById(id: string): Promise<Analysis | undefined>;
  createAnalysis(analysis: InsertAnalysis): Promise<Analysis>;
  updateAnalysisStatus(
    id: string,
    status: string,
    summary?: any,
    finalScore?: number,
    riskLevel?: string
  ): Promise<void>;
  getAnalysisHistory(walletAddress: string, limit?: number): Promise<Analysis[]>;

  // Token report operations
  createTokenReport(report: InsertTokenReport): Promise<TokenReport>;
  getTokenReportsByAnalysis(analysisId: string): Promise<TokenReport[]>;

  // Contract operations
  getContractByAddress(address: string): Promise<Contract | undefined>;
  createContract(contract: InsertContract): Promise<Contract>;
  updateContract(address: string, metadata: any, isVerified?: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // Wallet operations
  async getWalletByAddress(address: string): Promise<Wallet | undefined> {
    const result = await db.select().from(wallets).where(eq(wallets.address, address.toLowerCase())).limit(1);
    return result[0];
  }

  async createWallet(wallet: InsertWallet): Promise<Wallet> {
    const result = await db.insert(wallets).values({
      ...wallet,
      address: wallet.address.toLowerCase()
    }).returning();
    return result[0];
  }

  async updateWalletLastAnalyzed(address: string): Promise<void> {
    await db.update(wallets)
      .set({ lastAnalyzedAt: new Date() })
      .where(eq(wallets.address, address.toLowerCase()));
  }

  // Analysis operations
  async getAnalysisById(id: string): Promise<Analysis | undefined> {
    const result = await db.select().from(analyses).where(eq(analyses.id, id)).limit(1);
    return result[0];
  }

  async createAnalysis(analysis: InsertAnalysis): Promise<Analysis> {
    const result = await db.insert(analyses).values(analysis).returning();
    return result[0];
  }

  async updateAnalysisStatus(
    id: string,
    status: string,
    summary?: any,
    finalScore?: number,
    riskLevel?: string
  ): Promise<void> {
    const updateData: any = { status };
    
    if (status === "COMPLETED") {
      updateData.completedAt = new Date();
    }
    
    if (summary) updateData.summary = summary;
    if (finalScore !== undefined) updateData.finalScore = finalScore.toString();
    if (riskLevel) updateData.riskLevel = riskLevel;

    await db.update(analyses).set(updateData).where(eq(analyses.id, id));
  }

  async getAnalysisHistory(walletAddress: string, limit: number = 10): Promise<Analysis[]> {
    const wallet = await this.getWalletByAddress(walletAddress);
    if (!wallet) return [];

    const results = await db.select()
      .from(analyses)
      .where(eq(analyses.walletId, wallet.id))
      .orderBy(desc(analyses.createdAt))
      .limit(limit);

    return results;
  }

  // Token report operations
  async createTokenReport(report: InsertTokenReport): Promise<TokenReport> {
    const result = await db.insert(tokenReports).values(report).returning();
    return result[0];
  }

  async getTokenReportsByAnalysis(analysisId: string): Promise<TokenReport[]> {
    return await db.select()
      .from(tokenReports)
      .where(eq(tokenReports.analysisId, analysisId))
      .orderBy(desc(tokenReports.score));
  }

  // Contract operations
  async getContractByAddress(address: string): Promise<Contract | undefined> {
    const result = await db.select()
      .from(contracts)
      .where(eq(contracts.contractAddress, address.toLowerCase()))
      .limit(1);
    return result[0];
  }

  async createContract(contract: InsertContract): Promise<Contract> {
    const result = await db.insert(contracts).values({
      ...contract,
      contractAddress: contract.contractAddress.toLowerCase()
    }).returning();
    return result[0];
  }

  async updateContract(address: string, metadata: any, isVerified?: string): Promise<void> {
    const updateData: any = {
      metadata,
      lastChecked: new Date()
    };
    if (isVerified !== undefined) {
      updateData.isVerified = isVerified;
    }
    
    await db.update(contracts)
      .set(updateData)
      .where(eq(contracts.contractAddress, address.toLowerCase()));
  }
}

export const storage = new DatabaseStorage();
