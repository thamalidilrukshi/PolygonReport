# AI Wallet Guard - Design Guidelines

## Design Approach
**Security-First Trust Architecture** - Drawing inspiration from Stripe's clarity, Coinbase's trust signals, and Linear's precision. This is a utility-focused application where trust, clarity, and immediate comprehension of risk levels are paramount.

## Typography System
**Primary Font**: Inter (Google Fonts)
- Hero Headlines: font-bold text-5xl md:text-6xl lg:text-7xl
- Section Titles: font-semibold text-3xl md:text-4xl
- Card Headers: font-semibold text-xl md:text-2xl
- Body Text: font-normal text-base md:text-lg
- Data/Metrics: font-mono text-sm md:text-base (for addresses, scores)
- Risk Labels: font-bold text-sm uppercase tracking-wide

**Secondary Font**: JetBrains Mono (for wallet addresses, contract data, technical information)

## Layout System
**Spacing Primitives**: Use Tailwind units of 3, 4, 6, 8, 12, 16, 20, 24
- Consistent section padding: py-16 md:py-24 lg:py-32
- Card spacing: p-6 md:p-8
- Grid gaps: gap-6 md:gap-8
- Component margins: mb-8 md:mb-12

**Container Strategy**:
- Full-width hero: w-full with max-w-7xl inner container
- Dashboard content: max-w-6xl mx-auto
- Reading content: max-w-4xl mx-auto

## Component Library

### Navigation Header
- Sticky top navigation with backdrop blur
- Logo left, wallet connection button right (with Polygon network indicator)
- Trust indicators: "Audited by [X]" or "10,000+ Wallets Protected" badge
- Mobile hamburger menu with slide-out drawer

### Hero Section (Landing Page)
- Height: min-h-screen with centered content
- Large hero image showing abstract blockchain security visualization (shield + network nodes)
- Headline: "Protect Your Polygon Wallet from Scams"
- Subheadline explaining AI-powered protection
- Primary CTA: "Connect Wallet & Analyze" with blurred background
- Secondary CTA: "View Demo Report"
- Trust badges row below CTAs: "No Private Keys" + "Read-Only Analysis" + "Open Source"

### Risk Dashboard (Main Application)
**Layout**: Two-column desktop (sidebar + main), single-column mobile
- Left sidebar (w-80): Connected wallet info, navigation (Overview, Token Analysis, History, Settings)
- Main area: Analysis results with cards

**Wallet Connection Card**:
- Wallet address (truncated with copy button)
- Polygon network badge (green dot + "Polygon Mainnet")
- Last analyzed timestamp
- "Re-analyze" button

**Risk Score Display**:
- Large circular progress indicator (0-100 scale)
- Risk level badge (SAFE = green bg, CAUTION = yellow bg, HIGH_RISK = red bg)
- Color-matched border-l-4 accent on card

**Token Analysis Grid**:
- Grid layout: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Each token card shows:
  - Token symbol/name with icon placeholder
  - Risk score badge (top-right corner)
  - Heuristic metrics in compact list (Liquidity, Holder Count, Contract Age)
  - Expandable "View Details" section
  - Quick action buttons: "View on PolygonScan" + "Share Report"

### Analysis Details View
**Detailed Breakdown Card**:
- Tabbed interface: Overview | On-Chain Data | AI Analysis | Recommendations
- Timeline visualization showing contract creation → liquidity events → suspicious activities
- Metric cards in 3-column grid showing:
  - Owner Holding % (with visual bar)
  - Liquidity Amount (USD)
  - Holder Count
  - Contract Age (days)
  - Verified Status (checkmark/x icon)

**AI Explanation Section**:
- Distinct card with subtle blue/purple gradient border
- "AI Analysis" header with OpenAI badge
- Bullet-point reasons with icon prefixes (shield-check, alert-triangle, info)
- Confidence score (0-100%) with progress bar
- "Recommended Actions" callout box with yellow accent

### Features Section (Landing)
- 4-column grid on desktop, 2 on tablet, 1 on mobile
- Feature cards with:
  - Icon (shield, brain, clock, users)
  - Title: "Real-Time Analysis", "AI-Powered Detection", "Transaction Monitoring", "Community Protection"
  - Description
  - Subtle hover lift effect (transform: translateY(-4px))

### How It Works Section
- 3-step process visualization
- Numbered circle icons connected with dotted lines
- Steps: "Connect Wallet" → "Analyze Holdings" → "Review Risk Report"
- Each step has illustration placeholder + explanation

### Security & Trust Section
- 2-column layout: left text, right illustration/diagram
- Emphasized bullet points:
  - "Never requests private keys"
  - "Read-only blockchain analysis"
  - "Open-source verification"
  - "Privacy-first design"
- Link to security documentation

### Social Proof/Stats
- 4-column metric cards (total scans, tokens flagged, wallets protected, avg response time)
- Large numbers with animation on scroll
- Supporting descriptive text

### Footer
- 4-column grid: Product links, Resources, Community, Legal
- Newsletter signup: "Get Security Alerts" with email input
- Social links (Twitter, Discord, GitHub)
- Polygon logo + "Built on Polygon" badge
- "Made with ❤️ by [team]" tagline

## Risk Color System (Semantic)
- **SAFE**: Green accents (border-green-500, bg-green-50, text-green-700)
- **CAUTION**: Yellow/Amber accents (border-yellow-500, bg-yellow-50, text-yellow-700)
- **HIGH_RISK**: Red accents (border-red-500, bg-red-50, text-red-700)
- **Neutral/Info**: Blue accents (border-blue-500, bg-blue-50, text-blue-700)

## Icon Strategy
Use Heroicons (CDN) exclusively:
- Shield icons for security features
- ExclamationTriangle for warnings
- CheckCircle for verified/safe
- ChartBar for analytics
- Clock for timestamps
- DocumentText for reports
- ExternalLink for blockchain explorer links

## Images
**Hero Image**: Full-width abstract visualization showing interconnected blockchain nodes with security shield overlay. Professional 3D render or high-quality illustration style (similar to modern fintech/crypto branding). Gradient overlay (purple to blue) for text readability.

**Feature Section Graphics**: Icon-based, no photography needed

**Trust Section**: Diagram/flowchart showing wallet analysis pipeline (simple, clean infographic style)

**Dashboard**: No decorative images - purely functional data visualization

## Accessibility
- All risk indicators include text labels, not just colors
- Wallet addresses use monospace font with adequate character spacing
- Interactive elements have min-height: 44px (touch targets)
- Focus states with visible ring-2 ring-offset-2
- ARIA labels for all icon-only buttons
- Semantic HTML throughout (main, section, article, aside)

## Animations
Minimal, purposeful only:
- Fade-in on scroll for landing page sections (opacity + translateY)
- Pulse animation on risk score while analyzing
- Smooth expand/collapse for token detail cards
- Loading skeletons during analysis (shimmer effect)

## Responsive Breakpoints
- Mobile-first approach
- sm: 640px (tablets portrait)
- md: 768px (tablets landscape)  
- lg: 1024px (desktop)
- xl: 1280px (large desktop)