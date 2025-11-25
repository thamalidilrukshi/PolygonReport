# AI Wallet Guard - Technical Architecture

## System Overview

AI Wallet Guard is a full-stack TypeScript application that combines blockchain data analysis, deterministic heuristics, and AI-powered risk classification to protect Polygon users from scam tokens and malicious contracts.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (React)                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐  │
│  │   Landing    │  │  Dashboard   │  │  Analysis History    │  │
│  │     Page     │  │  (Risk View) │  │   & Reports          │  │
│  └──────────────┘  └──────────────┘  └──────────────────────┘  │
│         │                  │                      │              │
│         └──────────────────┴──────────────────────┘              │
│                            │                                     │
│                   Wagmi + RainbowKit                            │
│                   (Wallet Connection)                            │
└────────────────────────────┬────────────────────────────────────┘
                             │ HTTPS/JSON
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      BACKEND (Express API)                       │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    API Routes Layer                         │  │
│  │  POST /api/analyze/wallet  │  GET /api/analysis/:id        │  │
│  │  GET /api/token/:address   │  GET /api/health              │  │
│  └───────────────┬───────────────────────────────┬─────────────┘  │
│                  │                               │                │
│  ┌───────────────▼──────────────┐  ┌────────────▼──────────────┐ │
│  │   Blockchain Data Fetcher    │  │   Database Storage Layer   │ │
│  │  - Transaction history       │  │   - Analyses persistence   │ │
│  │  - Token balances           │  │   - Report caching         │ │
│  │  - Contract metadata        │  │   - History tracking       │ │
│  └───────────┬──────────────────┘  └────────────────────────────┘ │
│              │                                                     │
│  ┌───────────▼──────────────────────────────────────────────────┐ │
│  │              Heuristics Engine                               │ │
│  │  - Ownership concentration  - Liquidity analysis             │ │
│  │  - Contract age            - Holder count                    │ │
│  │  - Verification status     - Code size check                 │ │
│  │  Output: Normalized score H ∈ [0, 1]                        │ │
│  └───────────┬──────────────────────────────────────────────────┘ │
│              │                                                     │
│  ┌───────────▼──────────────────────────────────────────────────┐ │
│  │              AI Risk Classifier (OpenAI GPT-5)               │ │
│  │  Input: Heuristic features as structured JSON               │ │
│  │  Output: {risk_level, confidence, reasons[], actions[]}     │ │
│  └───────────┬──────────────────────────────────────────────────┘ │
│              │                                                     │
│  ┌───────────▼──────────────────────────────────────────────────┐ │
│  │           Risk Score Fusion Algorithm                        │ │
│  │  final_score = α × H + (1-α) × LLM_score                    │ │
│  │  Categorize: SAFE | CAUTION | HIGH_RISK                     │ │
│  └──────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌─────────────┐    ┌──────────────────┐    ┌────────────────┐
│  Polygon    │    │   OpenAI API     │    │  PostgreSQL    │
│  Mainnet    │    │   (GPT-5)        │    │   Database     │
│  (RPC)      │    │                  │    │                │
└─────────────┘    └──────────────────┘    └────────────────┘
```

## Technology Stack

### Frontend
- **Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Wallet Integration:** Wagmi + RainbowKit (Polygon mainnet)
- **Styling:** Tailwind CSS + Shadcn UI components
- **State Management:** React Query (TanStack Query)
- **Routing:** Wouter
- **Blockchain Library:** ethers.js v6 + viem

### Backend
- **Runtime:** Node.js 20+ with TypeScript
- **Framework:** Express.js
- **Blockchain RPC:** ethers.js v6 JsonRpcProvider
- **AI/LLM:** OpenAI SDK (GPT-5 model)
- **Database:** PostgreSQL (Neon) with Drizzle ORM
- **Validation:** Zod schemas
- **Security:** Helmet, rate limiting

### Infrastructure
- **Database:** PostgreSQL (managed via Replit/Neon)
- **Frontend Deployment:** Vercel (future)
- **Backend Deployment:** Railway/Render (future)
- **Observability:** Planned (Sentry, logs)

## Data Flow

### 1. Wallet Analysis Flow

```
User connects wallet
    │
    ▼
Frontend sends POST /api/analyze/wallet { address }
    │
    ▼
Backend validates address format
    │
    ▼
Check database: Has this wallet been analyzed recently?
    │
    ├─ Yes → Return cached analysis (if < 24h old)
    │
    └─ No → Start new analysis:
        │
        ├─ Fetch wallet transactions (last 100)
        │
        ├─ Fetch ERC-20 token balances
        │
        ├─ For each unique token:
        │   │
        │   ├─ Fetch contract metadata (name, symbol, decimals)
        │   │
        │   ├─ Compute heuristic features:
        │   │   - Contract age
        │   │   - Owner holding %
        │   │   - Liquidity amount
        │   │   - Holder count
        │   │   - Verification status
        │   │
        │   ├─ Calculate heuristic score H
        │   │
        │   ├─ Send features to OpenAI GPT-5
        │   │   Input: JSON with all heuristic features
        │   │   Output: {risk_level, confidence, reasons[], actions[]}
        │   │
        │   └─ Compute final score:
        │       final = 0.5 × H + 0.5 × LLM_score
        │       risk_category = categorize(final)
        │
        ├─ Aggregate all token results
        │
        ├─ Store analysis + token_reports to database
        │
        └─ Return complete report to frontend
            │
            ▼
Frontend displays:
    - Overall wallet risk score
    - Grid of flagged tokens
    - Detailed risk explanations
    - Recommended actions
```

### 2. Database Schema Relationships

```
wallets (1) ──< (many) analyses
    │
    │ Each wallet can have multiple historical analyses
    │
analyses (1) ──< (many) token_reports
    │
    │ Each analysis contains reports for N tokens
    │
token_reports (many) >── (1) contracts
    │
    │ Multiple reports can reference same contract
    │
contracts: Cached contract metadata and verification status
```

## Key Components

### Frontend Components

#### Landing Page (`client/src/pages/landing.tsx`)
- Hero section with security visualization
- Feature showcase (4-column grid)
- How it works (3-step process)
- Security & trust signals
- CTA: "Connect Wallet & Analyze"

#### Dashboard (`client/src/pages/dashboard.tsx`)
- Wallet connection status
- Overall risk score display (circular progress)
- Token grid with risk badges
- Filter by risk level (SAFE/CAUTION/HIGH_RISK)
- Quick actions: Re-analyze, View History

#### Analysis History (`client/src/pages/history.tsx`)
- Chronological list of past analyses
- Risk score trends over time
- Filter and search functionality
- Re-run analysis for any past wallet

#### Token Detail View (`client/src/pages/token-detail.tsx`)
- Detailed heuristic metrics
- AI explanation with confidence score
- Recommended actions
- Link to PolygonScan
- Share report functionality

### Backend Modules

#### Blockchain Fetcher (`server/blockchain.ts`)
```typescript
class PolygonRPCClient {
  async getTransactions(address: string): Promise<Transaction[]>
  async getTokenBalances(address: string): Promise<TokenBalance[]>
  async getContractMetadata(address: string): Promise<ContractMetadata>
  async getContractBytecode(address: string): Promise<string>
}
```

#### Heuristics Engine (`server/heuristics.ts`)
```typescript
interface HeuristicFeatures {
  contractAge: number;           // Days since deployment
  ownerHoldingPercent: number;   // Top holder %
  liquidityUSD: number;          // Pool liquidity
  holderCount: number;           // Unique holders
  isVerified: boolean;           // PolygonScan verification
  codeSize: number;              // Bytecode size
  hasMintFunction: boolean;      // Can mint new tokens
}

function computeHeuristicScore(features: HeuristicFeatures): number {
  // Returns normalized score H ∈ [0, 1]
  // Higher score = higher risk
}
```

#### AI Classifier (`server/ai-classifier.ts`)
```typescript
interface AIClassificationResult {
  risk_level: "SAFE" | "CAUTION" | "HIGH_RISK";
  confidence: number;  // 0.0 - 1.0
  reasons: string[];
  recommended_actions: string[];
  explain_short: string;
}

async function classifyToken(
  features: HeuristicFeatures
): Promise<AIClassificationResult>
```

#### Risk Scoring (`server/risk-scorer.ts`)
```typescript
function computeFinalRiskScore(
  heuristicScore: number,
  aiResult: AIClassificationResult
): {
  finalScore: number;
  riskLevel: "SAFE" | "CAUTION" | "HIGH_RISK";
} {
  const alpha = 0.5;  // Weighting factor
  
  let llmScore: number;
  if (aiResult.risk_level === "HIGH_RISK") {
    llmScore = 1.0 * aiResult.confidence;
  } else if (aiResult.risk_level === "CAUTION") {
    llmScore = 0.6 * aiResult.confidence;
  } else {
    llmScore = 0.1 * aiResult.confidence;
  }
  
  const finalScore = alpha * heuristicScore + (1 - alpha) * llmScore;
  
  let riskLevel: "SAFE" | "CAUTION" | "HIGH_RISK";
  if (finalScore <= 0.3) riskLevel = "SAFE";
  else if (finalScore <= 0.6) riskLevel = "CAUTION";
  else riskLevel = "HIGH_RISK";
  
  return { finalScore, riskLevel };
}
```

## API Endpoints

### `POST /api/analyze/wallet`
**Request:**
```json
{
  "address": "0xAbc123..."
}
```

**Response (Async):**
```json
{
  "analysis_id": "uuid-here",
  "status": "PENDING"
}
```

### `GET /api/analysis/:id`
**Response:**
```json
{
  "analysis_id": "uuid",
  "address": "0xAbc123...",
  "summary": {
    "final_score": 0.78,
    "risk_level": "HIGH_RISK",
    "top_reasons": ["owner holds 72%", "liquidity low"],
    "recommendation": "Stop interacting with risky tokens"
  },
  "token_reports": [
    {
      "contract_address": "0xToken...",
      "risk_level": "HIGH_RISK",
      "confidence": 0.92,
      "reasons": ["Very new contract (<3 days)", "Owner holds 85%"],
      "recommended_actions": ["Remove token approval", "Exit position"]
    }
  ],
  "analysis_timestamp": "2025-11-25T09:12:00Z",
  "status": "COMPLETED"
}
```

### `GET /api/token/:address`
**Response:**
```json
{
  "contract_address": "0xToken...",
  "metadata": {
    "name": "ScamToken",
    "symbol": "SCAM",
    "decimals": 18
  },
  "risk_score": 0.85,
  "risk_level": "HIGH_RISK"
}
```

### `GET /api/health`
**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-11-25T10:00:00Z",
  "database": "connected",
  "rpc": "connected"
}
```

## Security Considerations

### Never Request Private Keys
- Only wallet connection via browser extension (MetaMask, etc.)
- Read-only blockchain queries
- No transaction signing on backend

### API Key Protection
- OpenAI API key: server-side only (environment variable)
- Polygon RPC URL: server-side only
- Never expose secrets in frontend bundle

### Input Validation
- All wallet addresses validated with ethers.isAddress()
- Zod schemas for all API request bodies
- Sanitize contract metadata (untrusted on-chain data)

### Rate Limiting
- 10 analyses per IP per hour
- LLM cost protection: pre-filter with heuristics
- Cache results for 24 hours per wallet

### Privacy
- No PII collection
- Optional: anonymize addresses in AI prompts
- Only public blockchain data analyzed

## Performance Optimization

### Caching Strategy
- **Contract Metadata:** 7 days (rarely changes)
- **Analysis Results:** 24 hours (re-run for fresh data)
- **Token Reports:** Permanent (historical record)

### Parallel Processing
- Analyze multiple tokens concurrently (Promise.all)
- Batch RPC calls with multicall (future enhancement)

### Database Indexing
- `wallets.address` (unique index)
- `analyses.wallet_id`, `analyses.status`
- `token_reports.analysis_id`, `token_reports.contract_address`

## Monitoring & Observability

### Metrics to Track
- Analyses per hour/day
- Average analysis duration
- OpenAI token usage & cost
- RPC error rates
- Database query performance

### Error Handling
- Graceful degradation: If AI fails, use heuristics only
- Retry logic for transient RPC failures
- User-friendly error messages (no stack traces)

### Logging
- Structured logs (JSON format)
- Log levels: ERROR, WARN, INFO, DEBUG
- Sensitive data filtering (no addresses in logs)

## Deployment Architecture

```
┌─────────────────┐
│   Vercel CDN    │ ← Frontend (React SPA)
└────────┬────────┘
         │ HTTPS
         ▼
┌─────────────────┐
│ Railway/Render  │ ← Backend (Express API)
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
┌───────┐ ┌────────┐
│ Neon  │ │Polygon │
│  DB   │ │  RPC   │
└───────┘ └────────┘
```

## Future Enhancements (v2+)

1. **WebSocket Monitoring:** Real-time transaction alerts
2. **Multicall Batching:** Reduce RPC calls by 10x
3. **The Graph Integration:** Historical liquidity data
4. **Proxy Detection:** Identify upgradeable contracts
5. **Job Queue (BullMQ):** Async analysis with Redis
6. **Multi-Chain:** Ethereum, BSC, Arbitrum support

---

**Document Version:** 1.0  
**Last Updated:** November 25, 2025
