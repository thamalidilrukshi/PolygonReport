# AI Wallet Guard - Product Requirements Document

## Executive Summary

**Product Name:** AI Wallet Guard  
**Version:** 1.0 (MVP)  
**Target Network:** Polygon Mainnet  
**Launch Date:** Q1 2025

## Purpose

AI Wallet Guard helps everyday crypto users protect themselves from scams by analyzing wallet activity and tokens on Polygon, combining deterministic on-chain heuristics with an LLM-powered safety classifier and human-friendly explanations.

## Problem Statement

Users cannot easily judge whether tokens or contracts interacting with their wallet are scams, rug-pulls, or otherwise risky. The current landscape lacks:
- **Accessible security tools** for non-technical users
- **Real-time risk assessment** before interacting with contracts
- **Clear, actionable explanations** of security concerns
- **Proactive protection** against emerging scam patterns

## Target Users / Personas

### 1. Retail Crypto Users
- **Demographics:** Ages 25-45, limited blockchain technical knowledge
- **Behavior:** Use MetaMask/WalletConnect, participate in DeFi occasionally
- **Pain Points:** Fear of scams, difficulty assessing token legitimacy
- **Goals:** Protect their funds, understand risks in simple language

### 2. Power Users & Traders
- **Demographics:** Active traders, multiple wallets, high transaction volume
- **Behavior:** Frequent DEX usage, new token exploration
- **Pain Points:** Time-consuming manual due diligence
- **Goals:** Quick risk summaries, avoid rug-pulls, maintain portfolio security

### 3. Security-Conscious DeFi Users
- **Demographics:** Developers, builders, early adopters
- **Behavior:** Vet contracts before interaction, security-first mindset
- **Pain Points:** Need technical analysis without deep dive
- **Goals:** Verify contract safety, identify suspicious patterns

## MVP Goals (Success Metrics)

### Primary Metrics
- **Accuracy:** >90% precision in HIGH_RISK classification (minimize false positives)
- **Speed:** Wallet analysis completed within 15 seconds
- **Adoption:** 1,000+ unique wallet analyses in first month
- **User Satisfaction:** >80% find explanations clear and actionable

### Secondary Metrics
- API uptime >99.5%
- Average user session >3 minutes
- Repeat analysis rate >30%

## MVP Features

### Core Features (Must-Have)

#### 1. Wallet Connection
- **Description:** Connect Polygon mainnet wallet via MetaMask/WalletConnect
- **Acceptance Criteria:**
  - One-click wallet connection with RainbowKit UI
  - Display connected address and network verification
  - Polygon mainnet only (block testnet connections with warning)
  - Automatic disconnect handling

#### 2. Wallet Analysis
- **Description:** Comprehensive risk assessment of wallet holdings and recent activity
- **Acceptance Criteria:**
  - Fetch all ERC-20 token balances
  - Retrieve last 100 transactions
  - Analyze each unique token contract
  - Generate overall wallet risk score (0-1 scale)
  - Complete analysis within 15 seconds

#### 3. Deterministic Heuristics Engine
- **Description:** On-chain data analysis using rule-based risk factors
- **Risk Factors:**
  - Contract creation date (flag if <7 days old)
  - Ownership concentration (flag if top holder >50%)
  - Liquidity amount (flag if <$5,000 USD)
  - Holder count (flag if <100 unique holders)
  - Contract verification status (verified on PolygonScan)
  - Code size and complexity
- **Output:** Normalized heuristic score H ∈ [0, 1]

#### 4. AI-Powered Risk Classification
- **Description:** GPT-5 LLM analyzes heuristic features and provides human-readable risk assessment
- **Prompt Design:**
  - Structured JSON input with all heuristic features
  - Few-shot examples for calibration
  - Strict JSON schema output enforcement
- **Output Schema:**
  ```json
  {
    "risk_level": "SAFE" | "CAUTION" | "HIGH_RISK",
    "confidence": 0.0-1.0,
    "reasons": ["string"],
    "recommended_actions": ["string"],
    "explain_short": "string"
  }
  ```

#### 5. Composite Risk Scoring
- **Algorithm:**
  ```
  llm_score = confidence * {1.0 if HIGH_RISK, 0.6 if CAUTION, 0.1 if SAFE}
  final_score = 0.5 * heuristic_score + 0.5 * llm_score
  ```
- **Risk Categories:**
  - **SAFE** (0.0 - 0.3): Green indicators, minimal warnings
  - **CAUTION** (0.31 - 0.6): Yellow indicators, proceed with care
  - **HIGH_RISK** (0.61 - 1.0): Red indicators, strong warnings

#### 6. Token-Level Dashboard
- **Description:** Visual display of flagged tokens with detailed risk breakdowns
- **Components:**
  - Grid layout of token cards
  - Risk badge on each card (color-coded)
  - Expandable details with heuristic metrics
  - Quick actions: View on PolygonScan, Share Report

#### 7. Analysis History
- **Description:** Store and retrieve past wallet analyses
- **Features:**
  - Chronological list of past scans
  - Re-run analysis on existing wallets
  - Compare risk scores over time
  - Filter by risk level

#### 8. Shareable Reports
- **Description:** Unique, read-only links for sharing security assessments
- **Features:**
  - UUID-based report URLs
  - No wallet connection required to view
  - Timestamp and network displayed
  - Social share buttons

#### 9. Data Persistence
- **Description:** PostgreSQL database for all analyses and reports
- **Schema:**
  - `wallets`: address, creation date
  - `analyses`: wallet_id, status, final_score, risk_level
  - `token_reports`: analysis_id, contract, scores, AI output
  - `contracts`: metadata cache, verification status

### Out of Scope for MVP

- ❌ Real-time transaction monitoring
- ❌ Transaction blocking or interception
- ❌ Automated trading or contract modifications
- ❌ Custodial funds or private key management
- ❌ Multi-chain support (only Polygon mainnet)
- ❌ Email/push notifications
- ❌ User accounts and authentication
- ❌ Mobile app (web-only)

## User Journeys

### Journey 1: First-Time User Security Check
1. User lands on homepage, reads about AI Wallet Guard
2. Clicks "Connect Wallet & Analyze"
3. MetaMask popup appears, user approves connection to Polygon mainnet
4. Dashboard loads showing wallet address
5. Analysis starts automatically (15s loading state)
6. Results appear: overall risk score + flagged tokens
7. User clicks on HIGH_RISK token to see detailed explanation
8. User follows recommended action: "Remove approval for this token"
9. User shares report link with friend

### Journey 2: Power User Quick Scan
1. User bookmarks app, returns daily
2. One-click wallet connection (previously authorized)
3. Views analysis history comparing today vs. yesterday
4. Spots new CAUTION token acquired in recent swap
5. Reads AI explanation: "Low liquidity ($2K), only 3 days old"
6. Decides to monitor but not sell yet
7. Re-runs analysis after 24 hours

### Journey 3: Viewing Shared Report
1. User receives report link from friend
2. Opens link (no wallet connection needed)
3. Views static report with risk scores and explanations
4. Decides to connect own wallet to run personal analysis
5. Becomes new user (Journey 1)

## Non-Functional Requirements

### Security
- **Private Key Safety:** NEVER request or store private keys
- **Read-Only Operations:** Only query blockchain data, never write transactions
- **API Key Protection:** All RPC and OpenAI keys server-side only
- **Input Validation:** Sanitize all wallet addresses and contract addresses
- **Rate Limiting:** Prevent abuse (10 analyses per IP per hour)

### Privacy
- **No PII Collection:** Don't collect names, emails, or identifying information
- **Anonymized AI Prompts:** Strip real addresses when sending to LLM (optional)
- **Public Blockchain Data Only:** Only analyze publicly available on-chain data

### Performance
- **Response Time:** <15 seconds for full wallet analysis
- **Concurrent Users:** Support 100 simultaneous analyses
- **Database Queries:** <500ms for analysis history retrieval
- **Frontend Load:** <2s initial page load

### Scalability
- **Horizontal Scaling:** Backend can scale across multiple instances
- **Caching:** Cache token metadata for 24 hours
- **Database:** Postgres supports millions of analyses
- **Cost Optimization:** Minimize OpenAI API calls via heuristic pre-filtering

### Reliability
- **Uptime:** 99.5% availability target
- **Error Handling:** Graceful degradation if AI unavailable (fall back to heuristics)
- **RPC Resilience:** Retry logic for blockchain RPC failures

## Success Criteria (Launch)

### Week 1
- [ ] 100 unique wallet analyses
- [ ] Zero security incidents
- [ ] <15s average analysis time
- [ ] >95% successful analyses (non-error)

### Month 1
- [ ] 1,000 unique wallet analyses
- [ ] 500+ shared report views
- [ ] 10+ community mentions or testimonials
- [ ] >90% precision on HIGH_RISK classifications (manual review of 50 samples)

### Quarter 1
- [ ] 10,000 analyses
- [ ] Featured in crypto security blog/newsletter
- [ ] <$500 monthly OpenAI costs
- [ ] Expand to v2 features based on user feedback

## Future Roadmap (v2+)

### Phase 2 Features
1. **Real-Time Monitoring:** WebSocket subscriptions for incoming transactions
2. **Advanced Contract Analysis:** Proxy detection, mint functions, ownership renouncement
3. **Notification System:** Email/WebPush alerts for high-risk tokens
4. **Token Watchlist:** Track specific contracts over time

### Phase 3 Features
1. **Multi-Chain Support:** Ethereum, BSC, Arbitrum
2. **Wallet Provider Integration:** MetaMask Snaps, in-wallet warnings
3. **Community Flagging:** User-submitted scam reports
4. **Browser Extension:** Instant warnings before signing transactions

### Phase 4 Features
1. **Mobile App:** iOS/Android native apps
2. **Advanced AI:** GPT-4 Vision for contract source code analysis
3. **ML Pattern Detection:** Train custom models on labeled scam data
4. **Observability:** Sentry, Prometheus metrics, comprehensive logging

## Open Questions / Decisions Needed

1. **Pricing Model:** Free for MVP? Introduce premium tier in v2?
2. **Community Features:** Allow users to submit scam reports?
3. **API Access:** Provide public API for developers?
4. **Partnerships:** Integrate with wallet providers (MetaMask, Rainbow)?

---

**Document Version:** 1.0  
**Last Updated:** November 25, 2025  
**Owner:** Engineering Team
