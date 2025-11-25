import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, numeric, jsonb, uuid, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

export const wallets = pgTable("wallets", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  address: text("address").notNull().unique(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  lastAnalyzedAt: timestamp("last_analyzed_at"),
}, (table) => ({
  addressIdx: index("wallets_address_idx").on(table.address),
}));

export const analyses = pgTable("analyses", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  walletId: uuid("wallet_id").notNull().references(() => wallets.id, { onDelete: "cascade" }),
  status: text("status").notNull().default("PENDING"),
  finalScore: numeric("final_score", { precision: 5, scale: 4 }),
  riskLevel: text("risk_level"),
  summary: jsonb("summary"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
}, (table) => ({
  walletIdIdx: index("analyses_wallet_id_idx").on(table.walletId),
  statusIdx: index("analyses_status_idx").on(table.status),
}));

export const tokenReports = pgTable("token_reports", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  analysisId: uuid("analysis_id").notNull().references(() => analyses.id, { onDelete: "cascade" }),
  contractAddress: text("contract_address").notNull(),
  score: numeric("score", { precision: 5, scale: 4 }),
  riskLevel: text("risk_level").notNull(),
  llmConfidence: numeric("llm_confidence", { precision: 5, scale: 4 }),
  heuristicScore: numeric("heuristic_score", { precision: 5, scale: 4 }),
  reasons: jsonb("reasons"),
  recommendedActions: jsonb("recommended_actions"),
  explainShort: text("explain_short"),
  heuristicDetails: jsonb("heuristic_details"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  analysisIdIdx: index("token_reports_analysis_id_idx").on(table.analysisId),
  contractIdx: index("token_reports_contract_idx").on(table.contractAddress),
}));

export const contracts = pgTable("contracts", {
  contractAddress: text("contract_address").primaryKey(),
  metadata: jsonb("metadata"),
  isVerified: text("is_verified"),
  firstSeen: timestamp("first_seen").notNull().defaultNow(),
  lastChecked: timestamp("last_checked"),
}, (table) => ({
  addressIdx: index("contracts_address_idx").on(table.contractAddress),
}));

export const walletsRelations = relations(wallets, ({ many }) => ({
  analyses: many(analyses),
}));

export const analysesRelations = relations(analyses, ({ one, many }) => ({
  wallet: one(wallets, {
    fields: [analyses.walletId],
    references: [wallets.id],
  }),
  tokenReports: many(tokenReports),
}));

export const tokenReportsRelations = relations(tokenReports, ({ one }) => ({
  analysis: one(analyses, {
    fields: [tokenReports.analysisId],
    references: [analyses.id],
  }),
  contract: one(contracts, {
    fields: [tokenReports.contractAddress],
    references: [contracts.contractAddress],
  }),
}));

export const contractsRelations = relations(contracts, ({ many }) => ({
  tokenReports: many(tokenReports),
}));

export const insertWalletSchema = createInsertSchema(wallets).omit({
  id: true,
  createdAt: true,
  lastAnalyzedAt: true,
});

export const insertAnalysisSchema = createInsertSchema(analyses).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertTokenReportSchema = createInsertSchema(tokenReports).omit({
  id: true,
  createdAt: true,
});

export const insertContractSchema = createInsertSchema(contracts).omit({
  firstSeen: true,
  lastChecked: true,
});

export type InsertWallet = z.infer<typeof insertWalletSchema>;
export type Wallet = typeof wallets.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;
export type Analysis = typeof analyses.$inferSelect;
export type InsertTokenReport = z.infer<typeof insertTokenReportSchema>;
export type TokenReport = typeof tokenReports.$inferSelect;
export type InsertContract = z.infer<typeof insertContractSchema>;
export type Contract = typeof contracts.$inferSelect;
