# 🛡️ AI Wallet Guard

**Protect Your Polygon Wallet from Scams with AI-Powered Security Analysis**

AI Wallet Guard helps crypto users detect scam tokens, rug-pulls, and suspicious contracts on Polygon mainnet by combining on-chain heuristics with GPT-5-powered risk classification. Get instant, human-readable security assessments before it's too late.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Polygon](https://img.shields.io/badge/Network-Polygon-8247E5)](https://polygon.technology/)

---

## 🚀 Features

### Core Security Analysis
- **🔗 Wallet Connection:** Connect via MetaMask/WalletConnect on Polygon mainnet
- **📊 Token Risk Scanning:** Analyze all ERC-20 tokens in your wallet
- **🤖 AI-Powered Detection:** GPT-5 classifies risk levels with human explanations
- **📈 Heuristic Analysis:** Deterministic checks for ownership, liquidity, contract age
- **🎯 Risk Scoring:** Composite algorithm combining heuristics + AI confidence
- **📜 Analysis History:** Track wallet security over time
- **🔗 Shareable Reports:** Unique URLs for sharing security assessments

### Risk Categories
- **🟢 SAFE** (Score 0.0-0.3): No immediate red flags detected
- **🟡 CAUTION** (Score 0.31-0.6): Proceed with care, some concerns present
- **🔴 HIGH RISK** (Score 0.61-1.0): Multiple red flags, avoid interaction

---

## 📋 Table of Contents

- [Quick Start](#-quick-start)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Usage](#-usage)
- [Architecture](#-architecture)
- [API Documentation](#-api-documentation)
- [Development](#-development)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [Security](#-security)
- [Roadmap](#-roadmap)
- [License](#-license)

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** 20+ and npm
- **PostgreSQL** database (or use managed Neon/Supabase)
- **OpenAI API Key** ([Get one here](https://platform.openai.com/api-keys))
- **Polygon RPC URL** (Alchemy/QuickNode/Infura recommended)

### 1-Minute Setup

```bash
# Clone the repository
git clone https://github.com/yourusername/ai-wallet-guard.git
cd ai-wallet-guard

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys (see Environment Variables section)

# Push database schema
npm run db:push

# Start development server
npm run dev
```

Visit `http://localhost:5000` and connect your Polygon wallet!

---

## 🛠️ Installation

### Step 1: Install Dependencies

```bash
npm install
```

This installs:
- **Frontend:** React, Vite, Tailwind CSS, Wagmi, RainbowKit
- **Backend:** Express, ethers.js, OpenAI SDK, Drizzle ORM
- **Database:** PostgreSQL client (@neondatabase/serverless)

### Step 2: Database Setup

Ensure PostgreSQL is running, then push the schema:

```bash
npm run db:push
```

This creates tables: `wallets`, `analyses`, `token_reports`, `contracts`

### Step 3: Configure Environment

Create `.env` file in project root:

```env
# Database (Neon/Supabase/Local PostgreSQL)
DATABASE_URL=postgresql://user:password@host:5432/ai_wallet_guard

# OpenAI API Key (required for AI analysis)
OPENAI_API_KEY=sk-proj-...

# Polygon RPC URL (optional - falls back to public RPC)
POLYGON_RPC_URL=https://polygon-mainnet.g.alchemy.com/v2/YOUR_API_KEY

# Server Configuration
PORT=5000
NODE_ENV=development
```

---

## 🔑 Environment Variables

| Variable           | Required | Description                                    | Example                                              |
|--------------------|----------|------------------------------------------------|------------------------------------------------------|
| `DATABASE_URL`     | ✅ Yes   | PostgreSQL connection string                   | `postgresql://user:pass@localhost:5432/db`           |
| `OPENAI_API_KEY`   | ✅ Yes   | OpenAI API key for GPT-5                       | `sk-proj-abc123...`                                  |
| `POLYGON_RPC_URL`  | ⚠️ Optional | Alchemy/QuickNode RPC (recommended)          | `https://polygon-mainnet.g.alchemy.com/v2/API_KEY`   |
| `PORT`             | ❌ No    | Backend server port (default: 5000)            | `5000`                                               |
| `NODE_ENV`         | ❌ No    | Environment mode                               | `development` or `production`                        |

### Getting API Keys

1. **OpenAI API Key:**
   - Sign up at [platform.openai.com](https://platform.openai.com)
   - Navigate to API Keys → Create new secret key
   - **Cost:** ~$0.01-0.05 per wallet analysis (GPT-5 pricing)

2. **Polygon RPC (Recommended):**
   - **Alchemy:** [alchemy.com](https://www.alchemy.com/) (300M compute units/month free)
   - **QuickNode:** [quicknode.com](https://www.quicknode.com/) (free tier available)
   - **Infura:** [infura.io](https://www.infura.io/) (100K requests/day free)

3. **Database:**
   - **Neon:** [neon.tech](https://neon.tech/) (PostgreSQL, free tier)
   - **Supabase:** [supabase.com](https://supabase.com/) (PostgreSQL + auth, free tier)
   - **Local PostgreSQL:** Install via Docker or native package

---

## 🎯 Usage

### Web Interface

1. **Connect Wallet:**
   - Click "Connect Wallet" button
   - Approve MetaMask/WalletConnect popup
   - Ensure you're on **Polygon Mainnet** (chain ID: 137)

2. **Analyze Wallet:**
   - Analysis starts automatically upon connection
   - Wait 10-15 seconds for results
   - View overall risk score and flagged tokens

3. **Review Token Details:**
   - Click on any token card to expand details
   - Read AI-generated risk explanations
   - Follow recommended actions (remove approvals, exit positions)

4. **Share Report:**
   - Click "Share Report" button
   - Copy unique URL (e.g., `https://ai-wallet-guard.com/report/abc-123`)
   - Share with friends (no wallet connection needed to view)

### API Usage

```typescript
// Analyze a wallet
const response = await fetch('/api/analyze/wallet', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    address: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb'
  })
});

const { analysis_id, status } = await response.json();

// Poll for results
const result = await fetch(`/api/analysis/${analysis_id}`);
const analysis = await result.json();

console.log(analysis.summary.risk_level); // "HIGH_RISK", "CAUTION", or "SAFE"
```

See [API_DOCS.md](./API_DOCS.md) for complete API reference.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Frontend (React + Vite)                  │
│  Wallet Connection → Dashboard → Token Analysis → History  │
└───────────────────────────┬─────────────────────────────────┘
                            │ HTTPS
┌───────────────────────────▼─────────────────────────────────┐
│                    Backend (Express API)                    │
│  ┌──────────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Blockchain       │  │ Heuristics   │  │ AI Classifier│  │
│  │ Data Fetcher     │→ │ Engine       │→ │ (GPT-5)      │  │
│  └──────────────────┘  └──────────────┘  └──────────────┘  │
│           │                    │                  │          │
│           └────────────────────┴──────────────────┘          │
│                              ▼                               │
│                    Risk Score Fusion Algorithm              │
│                    (Heuristic + AI → Final Score)           │
└────────────────────────┬────────────────────────────────────┘
                         │
         ┌───────────────┼───────────────┐
         ▼               ▼               ▼
    [Polygon]      [OpenAI API]    [PostgreSQL]
    Mainnet RPC     GPT-5 Model      Database
```

**Key Components:**
- **Blockchain Fetcher:** Queries Polygon for transactions, balances, contract metadata
- **Heuristics Engine:** Computes risk features (ownership %, liquidity, age)
- **AI Classifier:** Sends features to GPT-5, receives risk level + explanations
- **Risk Scorer:** Combines heuristic score (0-1) + AI confidence → final score

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed technical overview.

---

## 📚 API Documentation

Full API reference available in [API_DOCS.md](./API_DOCS.md)

**Quick Reference:**

| Endpoint                   | Method | Description                        |
|----------------------------|--------|------------------------------------|
| `/api/analyze/wallet`      | POST   | Start wallet analysis              |
| `/api/analysis/:id`        | GET    | Get analysis results by ID         |
| `/api/token/:address`      | GET    | Get token metadata and risk info   |
| `/api/history/:address`    | GET    | Get analysis history for wallet    |
| `/api/health`              | GET    | Health check endpoint              |

---

## 💻 Development

### Project Structure

```
ai-wallet-guard/
├── client/                # Frontend (React + Vite)
│   ├── src/
│   │   ├── pages/         # Route components (Landing, Dashboard, etc.)
│   │   ├── components/    # Reusable UI components
│   │   ├── lib/           # Utilities (queryClient, wagmi config)
│   │   └── App.tsx        # Main app with routing
│   └── index.html         # Entry point
├── server/                # Backend (Express API)
│   ├── routes.ts          # API route handlers
│   ├── storage.ts         # Database access layer (Drizzle ORM)
│   └── app.ts             # Express server setup
├── shared/                # Shared TypeScript types
│   └── schema.ts          # Drizzle database schema + Zod validators
├── PRD.md                 # Product Requirements Document
├── ARCHITECTURE.md        # Technical architecture guide
├── DATABASE_SCHEMA.md     # Database design documentation
├── API_DOCS.md            # API endpoint reference
└── README.md              # This file
```

### Development Commands

```bash
# Start development server (frontend + backend)
npm run dev

# Push database schema changes
npm run db:push

# Force push schema (if conflicts)
npm run db:push --force

# Build for production
npm run build

# Preview production build
npm run preview
```

### Adding New Features

1. **Update Schema:** Modify `shared/schema.ts` with new tables/fields
2. **Push to Database:** Run `npm run db:push`
3. **Backend Logic:** Add API routes in `server/routes.ts`
4. **Frontend UI:** Create components in `client/src/pages/`
5. **Test:** Verify end-to-end flow

---

## 🚢 Deployment

### Frontend (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variables in Vercel dashboard
VITE_API_URL=https://your-backend.railway.app
```

### Backend (Railway/Render)

**Railway:**
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway up

# Set environment variables via Railway dashboard
```

**Render:**
1. Connect GitHub repository
2. Set build command: `npm install`
3. Set start command: `npm run start`
4. Add environment variables (DATABASE_URL, OPENAI_API_KEY, etc.)

### Database (Neon/Supabase)

1. Create database in Neon/Supabase dashboard
2. Copy connection string
3. Set `DATABASE_URL` in backend environment
4. Run `npm run db:push` to create tables

---

## 🤝 Contributing

We welcome contributions! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

**Quick Contribution Steps:**
1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 🔒 Security

### Security Principles
- **Never request private keys** - Only wallet connection via browser extension
- **Read-only blockchain queries** - No transaction signing on backend
- **API key protection** - OpenAI/RPC keys server-side only
- **Input validation** - All addresses sanitized with ethers.isAddress()
- **Rate limiting** - Prevent abuse (10 analyses/IP/hour)

### Reporting Vulnerabilities

Please report security issues to: security@ai-wallet-guard.com

**Do not** open public GitHub issues for security vulnerabilities.

---

## 🗺️ Roadmap

### v1.0 (MVP) ✅ Current
- [x] Polygon mainnet wallet connection
- [x] Token risk analysis with AI
- [x] Deterministic heuristics engine
- [x] Analysis history
- [x] Shareable reports

### v2.0 (Q1 2026)
- [ ] Real-time wallet monitoring (WebSocket)
- [ ] Email/WebPush notifications
- [ ] Advanced contract analysis (proxy detection, mint functions)
- [ ] Token watchlist feature
- [ ] Multi-wallet portfolio analysis

### v3.0 (Q2 2026)
- [ ] Multi-chain support (Ethereum, BSC, Arbitrum)
- [ ] Browser extension
- [ ] MetaMask Snaps integration
- [ ] Community scam reporting
- [ ] Advanced AI (GPT-4 Vision for source code analysis)

See [ROADMAP.md](./ROADMAP.md) for detailed feature timeline.

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

- **Polygon** for low-cost, fast blockchain infrastructure
- **OpenAI** for GPT-5 AI capabilities
- **Alchemy** for reliable blockchain RPC services
- **Wagmi** and **RainbowKit** for excellent wallet connection UX
- **Drizzle ORM** for type-safe database queries

---

## 📞 Contact

- **Website:** https://ai-wallet-guard.com
- **Twitter:** [@AIWalletGuard](https://twitter.com/AIWalletGuard)
- **Discord:** [Join our community](https://discord.gg/ai-wallet-guard)
- **Email:** support@ai-wallet-guard.com

---

**Built with ❤️ for the Polygon community**
