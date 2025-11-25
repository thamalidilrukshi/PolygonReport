# AI Wallet Guard - API Documentation

## Base URL
```
Development: http://localhost:5000/api
Production: https://ai-wallet-guard.com/api
```

## Authentication
MVP does not require authentication. All endpoints are publicly accessible with rate limiting.

## Rate Limiting
- **Limit:** 10 requests per IP per hour for analysis endpoints
- **Headers:**
  - `X-RateLimit-Limit`: Total requests allowed
  - `X-RateLimit-Remaining`: Requests remaining
  - `X-RateLimit-Reset`: Unix timestamp when limit resets

---

## Endpoints

### 1. Analyze Wallet

Initiates a comprehensive risk analysis for a Polygon wallet address.

**Endpoint:** `POST /api/analyze/wallet`

**Request Body:**
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb"
}
```

**Validation:**
- `address` must be a valid Ethereum address (42 characters, starts with `0x`)
- Address is case-insensitive

**Response (202 Accepted):**
```json
{
  "analysis_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "status": "PENDING",
  "message": "Analysis started. Poll /api/analysis/{id} for results."
}
```

**Response (200 OK) - If cached:**
```json
{
  "analysis_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "status": "COMPLETED",
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "summary": {
    "final_score": 0.7845,
    "risk_level": "HIGH_RISK",
    "top_reasons": [
      "Owner holds 72% of token supply",
      "Low liquidity ($1.2K USD)",
      "Contract deployed < 3 days ago"
    ],
    "recommendation": "Remove approvals and exit risky positions immediately",
    "token_count": 12,
    "high_risk_count": 3,
    "caution_count": 4,
    "safe_count": 5
  },
  "token_reports": [
    {
      "id": "a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d",
      "contract_address": "0x1234567890abcdef1234567890abcdef12345678",
      "token_name": "ScamToken",
      "token_symbol": "SCAM",
      "score": 0.8900,
      "risk_level": "HIGH_RISK",
      "llm_confidence": 0.9200,
      "heuristic_score": 0.8600,
      "reasons": [
        "Very new contract (< 3 days old)",
        "Owner holds 85% of supply",
        "Low liquidity ($1.2K USD)",
        "Unverified contract on PolygonScan"
      ],
      "recommended_actions": [
        "Remove token approval immediately",
        "Exit position if possible",
        "Report to community scam databases"
      ],
      "explain_short": "New token with concentrated ownership and minimal liquidity poses extreme rug-pull risk.",
      "heuristic_details": {
        "contract_age_days": 2,
        "owner_holding_percent": 85.3,
        "liquidity_usd": 1200,
        "holder_count": 47,
        "is_verified": false,
        "code_size": 3456,
        "has_mint_function": true
      }
    }
  ],
  "analysis_timestamp": "2025-11-25T09:12:00Z"
}
```

**Error Responses:**

```json
// 400 Bad Request - Invalid address
{
  "error": "Invalid wallet address format",
  "code": "INVALID_ADDRESS"
}

// 429 Too Many Requests - Rate limit exceeded
{
  "error": "Rate limit exceeded. Try again in 3600 seconds.",
  "code": "RATE_LIMIT_EXCEEDED",
  "retry_after": 3600
}

// 500 Internal Server Error - Analysis failed
{
  "error": "Failed to analyze wallet. Please try again.",
  "code": "ANALYSIS_FAILED"
}
```

---

### 2. Get Analysis by ID

Retrieves analysis results by UUID.

**Endpoint:** `GET /api/analysis/:id`

**URL Parameters:**
- `id` (string, required): Analysis UUID

**Response (200 OK):**
```json
{
  "analysis_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "status": "COMPLETED",
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "summary": { /* same as above */ },
  "token_reports": [ /* array of token reports */ ],
  "analysis_timestamp": "2025-11-25T09:12:00Z",
  "completed_at": "2025-11-25T09:12:14Z"
}
```

**Response (200 OK) - Still processing:**
```json
{
  "analysis_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "status": "IN_PROGRESS",
  "message": "Analysis in progress. Poll again in a few seconds."
}
```

**Error Responses:**

```json
// 404 Not Found - Analysis ID doesn't exist
{
  "error": "Analysis not found",
  "code": "NOT_FOUND"
}

// 500 Internal Server Error - Analysis failed
{
  "error": "Analysis failed with errors",
  "code": "ANALYSIS_FAILED",
  "details": "RPC connection timeout"
}
```

---

### 3. Get Token Info

Retrieves cached metadata and risk information for a specific contract.

**Endpoint:** `GET /api/token/:address`

**URL Parameters:**
- `address` (string, required): Token contract address

**Response (200 OK):**
```json
{
  "contract_address": "0x1234567890abcdef1234567890abcdef12345678",
  "metadata": {
    "name": "ScamToken",
    "symbol": "SCAM",
    "decimals": 18,
    "totalSupply": "1000000000000000000000000"
  },
  "is_verified": false,
  "first_seen": "2025-11-23T08:00:00Z",
  "last_checked": "2025-11-25T09:00:00Z",
  "historical_analyses": 23,
  "average_risk_score": 0.8234,
  "most_common_risk_level": "HIGH_RISK"
}
```

**Error Responses:**

```json
// 404 Not Found - Contract not analyzed yet
{
  "error": "Contract not found in database",
  "code": "CONTRACT_NOT_FOUND",
  "message": "This contract has not been analyzed yet. Analyze a wallet containing this token first."
}

// 400 Bad Request - Invalid address
{
  "error": "Invalid contract address format",
  "code": "INVALID_ADDRESS"
}
```

---

### 4. Get Analysis History

Retrieves all past analyses for a specific wallet.

**Endpoint:** `GET /api/history/:address`

**URL Parameters:**
- `address` (string, required): Wallet address

**Query Parameters:**
- `limit` (number, optional): Max results (default: 10, max: 100)
- `offset` (number, optional): Pagination offset (default: 0)

**Example Request:**
```
GET /api/history/0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb?limit=5&offset=0
```

**Response (200 OK):**
```json
{
  "address": "0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb",
  "total_analyses": 15,
  "analyses": [
    {
      "analysis_id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
      "final_score": 0.7845,
      "risk_level": "HIGH_RISK",
      "token_count": 12,
      "created_at": "2025-11-25T09:12:00Z",
      "status": "COMPLETED"
    },
    {
      "analysis_id": "a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d",
      "final_score": 0.4521,
      "risk_level": "CAUTION",
      "token_count": 8,
      "created_at": "2025-11-24T14:30:00Z",
      "status": "COMPLETED"
    }
  ],
  "pagination": {
    "limit": 5,
    "offset": 0,
    "has_more": true
  }
}
```

**Error Responses:**

```json
// 404 Not Found - No analyses for this wallet
{
  "error": "No analysis history found for this wallet",
  "code": "NO_HISTORY"
}
```

---

### 5. Health Check

Simple endpoint to verify API availability.

**Endpoint:** `GET /api/health`

**Response (200 OK):**
```json
{
  "status": "healthy",
  "timestamp": "2025-11-25T10:00:00Z",
  "services": {
    "database": "connected",
    "rpc": "connected",
    "ai": "available"
  },
  "version": "1.0.0"
}
```

**Response (503 Service Unavailable):**
```json
{
  "status": "unhealthy",
  "timestamp": "2025-11-25T10:00:00Z",
  "services": {
    "database": "connected",
    "rpc": "timeout",
    "ai": "available"
  },
  "errors": ["Polygon RPC connection timeout"]
}
```

---

## Data Models

### Risk Levels
```typescript
type RiskLevel = "SAFE" | "CAUTION" | "HIGH_RISK";
```

- **SAFE** (score 0.0 - 0.3): No immediate red flags detected
- **CAUTION** (score 0.31 - 0.6): Some concerning factors, proceed carefully
- **HIGH_RISK** (score 0.61 - 1.0): Multiple red flags, avoid interaction

### Analysis Status
```typescript
type AnalysisStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED" | "FAILED";
```

- **PENDING**: Analysis queued but not started
- **IN_PROGRESS**: Currently fetching on-chain data and running AI
- **COMPLETED**: Analysis finished successfully
- **FAILED**: Analysis encountered errors (RPC failure, etc.)

### Heuristic Details
```typescript
interface HeuristicDetails {
  contract_age_days: number;           // Days since contract deployment
  owner_holding_percent: number;       // % of supply held by top holder
  liquidity_usd: number;               // Total liquidity in USD
  holder_count: number;                // Unique token holders
  is_verified: boolean;                // PolygonScan verification status
  code_size: number;                   // Contract bytecode size in bytes
  has_mint_function: boolean;          // Can mint new tokens
  liquidity_age_days?: number;         // Days since liquidity pool created
  total_tx_count?: number;             // Total transactions
}
```

---

## Error Codes

| Code                  | HTTP Status | Description                           |
|-----------------------|-------------|---------------------------------------|
| `INVALID_ADDRESS`     | 400         | Wallet/contract address is malformed  |
| `RATE_LIMIT_EXCEEDED` | 429         | Too many requests from this IP        |
| `NOT_FOUND`           | 404         | Resource not found in database        |
| `ANALYSIS_FAILED`     | 500         | Analysis encountered errors           |
| `RPC_ERROR`           | 502         | Polygon RPC connection failed         |
| `AI_ERROR`            | 503         | OpenAI API unavailable                |
| `CONTRACT_NOT_FOUND`  | 404         | Contract not yet analyzed             |
| `NO_HISTORY`          | 404         | No past analyses for this wallet      |

---

## Best Practices

### Polling for Results
When you receive a `PENDING` or `IN_PROGRESS` status, poll the `/api/analysis/:id` endpoint:

```typescript
async function waitForAnalysis(analysisId: string): Promise<Analysis> {
  const maxAttempts = 30;
  const pollInterval = 1000; // 1 second
  
  for (let i = 0; i < maxAttempts; i++) {
    const response = await fetch(`/api/analysis/${analysisId}`);
    const data = await response.json();
    
    if (data.status === 'COMPLETED') {
      return data;
    }
    
    if (data.status === 'FAILED') {
      throw new Error('Analysis failed');
    }
    
    await new Promise(resolve => setTimeout(resolve, pollInterval));
  }
  
  throw new Error('Analysis timeout');
}
```

### Caching
- Analyses are cached for **24 hours** per wallet
- Contract metadata is cached for **7 days**
- Always check `analysis_timestamp` to determine data freshness

### Error Handling
```typescript
try {
  const response = await fetch('/api/analyze/wallet', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address: walletAddress })
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Analysis failed');
  }
  
  const data = await response.json();
  return data;
} catch (error) {
  console.error('API Error:', error);
  // Handle gracefully in UI
}
```

---

## Changelog

### v1.0.0 (2025-11-25)
- Initial release
- Wallet analysis endpoint
- Analysis retrieval
- Token info endpoint
- Health check

---

**Document Version:** 1.0  
**Last Updated:** November 25, 2025
