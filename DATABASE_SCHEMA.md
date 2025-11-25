# AI Wallet Guard - Database Schema Documentation

## Overview

AI Wallet Guard uses PostgreSQL with Drizzle ORM to persist wallet analyses, token risk reports, and contract metadata. The schema is designed for:
- **Fast queries:** Indexed on frequently accessed columns
- **Data integrity:** Foreign key relationships with cascade deletes
- **Scalability:** JSONB for flexible metadata storage
- **History tracking:** Immutable analysis records for trend analysis

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         WALLETS                             │
│─────────────────────────────────────────────────────────────│
│ id               UUID (PK)                                  │
│ address          TEXT (UNIQUE, NOT NULL)                    │
│ created_at       TIMESTAMP (DEFAULT NOW)                    │
│ last_analyzed_at TIMESTAMP (NULLABLE)                       │
└─────────────┬───────────────────────────────────────────────┘
              │
              │ 1:N relationship
              ▼
┌─────────────────────────────────────────────────────────────┐
│                        ANALYSES                             │
│─────────────────────────────────────────────────────────────│
│ id               UUID (PK)                                  │
│ wallet_id        UUID (FK → wallets.id, CASCADE DELETE)    │
│ status           TEXT (DEFAULT 'PENDING')                   │
│ final_score      NUMERIC(5,4) (NULLABLE)                   │
│ risk_level       TEXT (NULLABLE)                           │
│ summary          JSONB (NULLABLE)                          │
│ created_at       TIMESTAMP (DEFAULT NOW)                    │
│ completed_at     TIMESTAMP (NULLABLE)                       │
└─────────────┬───────────────────────────────────────────────┘
              │
              │ 1:N relationship
              ▼
┌─────────────────────────────────────────────────────────────┐
│                     TOKEN_REPORTS                           │
│─────────────────────────────────────────────────────────────│
│ id                  UUID (PK)                               │
│ analysis_id         UUID (FK → analyses.id, CASCADE DELETE)│
│ contract_address    TEXT (NOT NULL)                        │
│ score               NUMERIC(5,4) (NULLABLE)                │
│ risk_level          TEXT (NOT NULL)                        │
│ llm_confidence      NUMERIC(5,4) (NULLABLE)                │
│ heuristic_score     NUMERIC(5,4) (NULLABLE)                │
│ reasons             JSONB (NULLABLE)                       │
│ recommended_actions JSONB (NULLABLE)                       │
│ explain_short       TEXT (NULLABLE)                        │
│ heuristic_details   JSONB (NULLABLE)                       │
│ created_at          TIMESTAMP (DEFAULT NOW)                 │
└─────────────┬───────────────────────────────────────────────┘
              │
              │ N:1 relationship
              ▼
┌─────────────────────────────────────────────────────────────┐
│                       CONTRACTS                             │
│─────────────────────────────────────────────────────────────│
│ contract_address TEXT (PK)                                  │
│ metadata         JSONB (NULLABLE)                          │
│ is_verified      TEXT (NULLABLE)                           │
│ first_seen       TIMESTAMP (DEFAULT NOW)                    │
│ last_checked     TIMESTAMP (NULLABLE)                       │
└─────────────────────────────────────────────────────────────┘
```

## Table Definitions

### `wallets`

Stores unique wallet addresses that have been analyzed.

| Column           | Type      | Constraints              | Description                           |
|------------------|-----------|--------------------------|---------------------------------------|
| `id`             | UUID      | PRIMARY KEY, DEFAULT GEN | Unique identifier                     |
| `address`        | TEXT      | NOT NULL, UNIQUE         | Ethereum address (0x...)              |
| `created_at`     | TIMESTAMP | NOT NULL, DEFAULT NOW    | First time wallet was analyzed        |
| `last_analyzed_at` | TIMESTAMP | NULLABLE               | Most recent analysis timestamp        |

**Indexes:**
- `wallets_address_idx` on `address` (for fast lookups)

**Sample Data:**
```sql
INSERT INTO wallets (address) VALUES ('0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb');
```

---

### `analyses`

Stores historical analysis runs for each wallet.

| Column       | Type          | Constraints              | Description                              |
|--------------|---------------|--------------------------|------------------------------------------|
| `id`         | UUID          | PRIMARY KEY, DEFAULT GEN | Unique analysis identifier               |
| `wallet_id`  | UUID          | FK → wallets.id, CASCADE | References parent wallet                 |
| `status`     | TEXT          | NOT NULL, DEFAULT 'PENDING' | PENDING, IN_PROGRESS, COMPLETED, FAILED |
| `final_score` | NUMERIC(5,4) | NULLABLE                 | Overall risk score (0.0000 - 1.0000)    |
| `risk_level` | TEXT          | NULLABLE                 | SAFE, CAUTION, or HIGH_RISK             |
| `summary`    | JSONB         | NULLABLE                 | Aggregated summary (top reasons, etc.)   |
| `created_at` | TIMESTAMP     | NOT NULL, DEFAULT NOW    | Analysis start time                      |
| `completed_at` | TIMESTAMP   | NULLABLE                 | Analysis completion time                 |

**Indexes:**
- `analyses_wallet_id_idx` on `wallet_id`
- `analyses_status_idx` on `status` (for filtering pending analyses)

**Sample Data:**
```sql
INSERT INTO analyses (wallet_id, status, final_score, risk_level, summary)
VALUES (
  '123e4567-e89b-12d3-a456-426614174000',
  'COMPLETED',
  0.7845,
  'HIGH_RISK',
  '{"top_reasons": ["owner holds 72%", "low liquidity"], "recommendation": "Exit risky positions"}'::jsonb
);
```

---

### `token_reports`

Stores detailed risk analysis for each token found in a wallet.

| Column                | Type          | Constraints              | Description                              |
|-----------------------|---------------|--------------------------|------------------------------------------|
| `id`                  | UUID          | PRIMARY KEY, DEFAULT GEN | Unique report identifier                 |
| `analysis_id`         | UUID          | FK → analyses.id, CASCADE | Parent analysis                         |
| `contract_address`    | TEXT          | NOT NULL                 | Token contract address (0x...)           |
| `score`               | NUMERIC(5,4)  | NULLABLE                 | Final token risk score (0-1)             |
| `risk_level`          | TEXT          | NOT NULL                 | SAFE, CAUTION, or HIGH_RISK             |
| `llm_confidence`      | NUMERIC(5,4)  | NULLABLE                 | AI model confidence (0-1)                |
| `heuristic_score`     | NUMERIC(5,4)  | NULLABLE                 | Deterministic heuristic score (0-1)      |
| `reasons`             | JSONB         | NULLABLE                 | Array of risk reasons from AI            |
| `recommended_actions` | JSONB         | NULLABLE                 | Array of user action suggestions         |
| `explain_short`       | TEXT          | NULLABLE                 | One-sentence summary from AI             |
| `heuristic_details`   | JSONB         | NULLABLE                 | Raw heuristic features (age, liquidity)  |
| `created_at`          | TIMESTAMP     | NOT NULL, DEFAULT NOW    | Report generation time                   |

**Indexes:**
- `token_reports_analysis_id_idx` on `analysis_id`
- `token_reports_contract_idx` on `contract_address` (for contract lookups)

**Sample Data:**
```sql
INSERT INTO token_reports (
  analysis_id,
  contract_address,
  score,
  risk_level,
  llm_confidence,
  heuristic_score,
  reasons,
  recommended_actions,
  explain_short,
  heuristic_details
)
VALUES (
  '987fcdeb-51a2-43e7-9c8d-123456789abc',
  '0x1234567890abcdef1234567890abcdef12345678',
  0.8900,
  'HIGH_RISK',
  0.9200,
  0.8600,
  '["Very new contract (< 3 days old)", "Owner holds 85% of supply", "Low liquidity ($1.2K USD)"]'::jsonb,
  '["Remove token approval immediately", "Exit position if possible", "Report to community"]'::jsonb,
  'New token with concentrated ownership and minimal liquidity poses extreme rug-pull risk.',
  '{
    "contract_age_days": 2,
    "owner_holding_percent": 85.3,
    "liquidity_usd": 1200,
    "holder_count": 47,
    "is_verified": false,
    "code_size": 3456,
    "has_mint_function": true
  }'::jsonb
);
```

---

### `contracts`

Caches contract metadata to avoid redundant RPC calls.

| Column            | Type      | Constraints              | Description                           |
|-------------------|-----------|--------------------------|---------------------------------------|
| `contract_address` | TEXT     | PRIMARY KEY              | Token contract address                |
| `metadata`        | JSONB     | NULLABLE                 | Name, symbol, decimals, total supply  |
| `is_verified`     | TEXT      | NULLABLE                 | "true", "false", or "unknown"         |
| `first_seen`      | TIMESTAMP | NOT NULL, DEFAULT NOW    | First time contract was analyzed      |
| `last_checked`    | TIMESTAMP | NULLABLE                 | Most recent metadata refresh          |

**Indexes:**
- `contracts_address_idx` on `contract_address`

**Sample Data:**
```sql
INSERT INTO contracts (contract_address, metadata, is_verified, last_checked)
VALUES (
  '0x1234567890abcdef1234567890abcdef12345678',
  '{
    "name": "ScamToken",
    "symbol": "SCAM",
    "decimals": 18,
    "totalSupply": "1000000000000000000000000"
  }'::jsonb,
  'false',
  NOW()
);
```

---

## JSONB Field Schemas

### `analyses.summary` (JSONB)
```typescript
{
  top_reasons: string[];           // Top 3 risk factors across all tokens
  recommendation: string;          // Overall user action recommendation
  token_count: number;             // Number of tokens analyzed
  high_risk_count: number;         // Tokens flagged as HIGH_RISK
  caution_count: number;           // Tokens flagged as CAUTION
  safe_count: number;              // Tokens flagged as SAFE
}
```

### `token_reports.reasons` (JSONB)
```typescript
string[]  // Example: ["Owner holds 85%", "Contract <3 days old"]
```

### `token_reports.recommended_actions` (JSONB)
```typescript
string[]  // Example: ["Remove token approval", "Exit position"]
```

### `token_reports.heuristic_details` (JSONB)
```typescript
{
  contract_age_days: number;
  owner_holding_percent: number;
  liquidity_usd: number;
  holder_count: number;
  is_verified: boolean;
  code_size: number;
  has_mint_function: boolean;
  liquidity_age_days?: number;
  total_tx_count?: number;
}
```

### `contracts.metadata` (JSONB)
```typescript
{
  name: string;
  symbol: string;
  decimals: number;
  totalSupply?: string;  // BigNumber as string
  deployer?: string;     // Contract deployer address
  deployment_date?: string;  // ISO timestamp
}
```

## Common Queries

### Get latest analysis for a wallet
```sql
SELECT a.*
FROM analyses a
JOIN wallets w ON a.wallet_id = w.id
WHERE w.address = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb'
ORDER BY a.created_at DESC
LIMIT 1;
```

### Get all HIGH_RISK tokens in latest analysis
```sql
SELECT tr.*
FROM token_reports tr
JOIN analyses a ON tr.analysis_id = a.id
JOIN wallets w ON a.wallet_id = w.id
WHERE w.address = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb'
  AND tr.risk_level = 'HIGH_RISK'
ORDER BY tr.score DESC;
```

### Get analysis history for a wallet (last 30 days)
```sql
SELECT a.id, a.final_score, a.risk_level, a.created_at,
       COUNT(tr.id) as token_count
FROM analyses a
JOIN wallets w ON a.wallet_id = w.id
LEFT JOIN token_reports tr ON tr.analysis_id = a.id
WHERE w.address = '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb'
  AND a.created_at > NOW() - INTERVAL '30 days'
  AND a.status = 'COMPLETED'
GROUP BY a.id
ORDER BY a.created_at DESC;
```

### Get contract metadata with cache check
```sql
SELECT contract_address, metadata, is_verified,
       EXTRACT(EPOCH FROM (NOW() - last_checked)) / 3600 as hours_since_check
FROM contracts
WHERE contract_address = '0x1234567890abcdef1234567890abcdef12345678';

-- If hours_since_check > 168 (7 days), refresh metadata
```

## Database Migrations

Using Drizzle ORM, schema changes are managed via:

```bash
# Push schema changes to database
npm run db:push

# Force push (if conflicts occur)
npm run db:push --force
```

**Note:** Never manually write SQL migrations. Drizzle handles schema synchronization.

## Data Retention Policy

- **Analyses:** Keep indefinitely (valuable historical data)
- **Token Reports:** Keep indefinitely (trend analysis)
- **Contracts Metadata:** Refresh every 7 days
- **Wallets:** Keep indefinitely (user history)

## Backup & Recovery

- **Automated Backups:** Daily via Neon/managed provider
- **Point-in-Time Recovery:** Available (managed service feature)
- **Export:** Use `pg_dump` for manual backups

## Performance Considerations

### Indexing Strategy
- Index all foreign keys (`wallet_id`, `analysis_id`)
- Index frequently queried columns (`address`, `contract_address`, `status`)
- JSONB indexes can be added later if needed (e.g., `GIN` index on `summary`)

### Query Optimization
- Use `LIMIT` for paginated results
- Join only necessary tables
- Leverage PostgreSQL's JSONB operators (`->`, `->>`, `@>`) efficiently

### Scaling
- Current schema supports millions of analyses
- Consider partitioning `analyses` by date if >10M rows
- Read replicas for analytics queries (future)

---

**Document Version:** 1.0  
**Last Updated:** November 25, 2025
