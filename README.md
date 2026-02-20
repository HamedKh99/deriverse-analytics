# Deriverse Analytics

**Trading Journal & Performance Dashboard for Deriverse on Solana**

A comprehensive analytics platform that provides traders with deep insights into their perpetual trading performance — PnL tracking, win rate analysis, fee breakdowns, drawdown visualization, and trade journaling with annotations.

---

## Features

### Dashboard (Overview Tab)
- **8 KPI Cards** — Total PnL, Win Rate, Profit Factor, Total Trades, Volume, Fees, Max Drawdown, Avg Duration
- **Equity Curve Chart** — Cumulative PnL over time with green/red gradient based on overall performance
- **Drawdown Overlay** — Visual drawdown curve layered beneath the equity curve
- **Daily PnL Bar Chart** — Green/red bars showing daily profit and loss

### Performance Analysis Tab
- **Long/Short Ratio** — Visual ratio bar with directional PnL and win rate breakdown
- **Win/Loss Breakdown** — Average win/loss amounts, best/worst trade, profit factor
- **Order Type Performance** — Market vs. Limit order comparison (PnL, win rate, avg duration)
- **Time-of-Day Heatmap** — 24-hour UTC grid showing which hours are most profitable
- **Trading Session Performance** — Asian, European, and US session PnL comparison

### Fees Analysis Tab
- **Fee Breakdown by Symbol** — Per-symbol fee bars with percentage allocation
- **Cumulative Fee Chart** — Fees paid over time as an area chart

### Trade Journal
- **Full Data Table** — 14 columns with sorting, global search, and pagination (10/25/50/100 per page)
- **Mobile Card View** — Responsive cards for mobile breakpoints
- **Trade Detail Sheet** — Click any trade to view full details and write journal notes
- **Trade Annotations** — Save notes per trade (session-scoped storage)

### Hybrid Data Engine
- **Demo Mode (Default)** — 500+ algorithmically generated trades with realistic statistical distributions
- **Live Mode** — Connect a Solana wallet to fetch real on-chain data via Deriverse SDK
- **Seamless Toggle** — Switch between modes with isolated TanStack Query caches

### Global Features
- **Dark/Light/System Theme** — Full theme support with next-themes
- **Responsive Design** — Fully responsive from 375px mobile to 2xl desktop
- **Global Filters** — Date range (7d/30d/All), Symbol, and Side filters across all views
- **Loading Skeletons** — Shimmer states for all loading transitions
- **Error Boundaries** — Graceful error recovery with retry actions
- **Toast Notifications** — Feedback for mode switches, note saves, and errors

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16.1 (App Router, Turbopack, React Compiler) |
| Language | TypeScript (strict mode) |
| State Management | Zustand |
| Data Fetching | TanStack Query v5 |
| Styling | Tailwind CSS v4 + shadcn/ui |
| Visualization | Recharts |
| Data Grid | TanStack Table v8 |
| Web3 | @solana/wallet-adapter-react + @deriverse/kit |
| Deployment | Vercel |

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                 ZUSTAND STORE                    │
│  isDemoMode · filters · notes                   │
└──────────┬──────────────────────────────────────┘
           │
           ▼
┌─────────────────────┐
│ useTrades() — useQuery                          │
│ queryKey: ['trades', { mode, wallet }]          │
│ queryFn: demo → generator | live → /api/deriverse │
└────────┬────────────┘
         │ Trade[]
         ▼
┌─────────────────────┐
│ useFilteredTrades() — applies date/symbol/side  │
└────────┬────────────┘
         │
    ┌────┴────┐
    ▼         ▼
useAnalytics()   UI Components
(7 builders)     (Charts, Table, Cards)
```

### Key Design Decisions

- **Query Key Isolation**: Demo and Live caches are fully separated via query key namespacing. Toggling modes is a cache key swap — no state mutation required.
- **Session-Scoped Mock Data**: Generated once per session, held in TanStack Query cache with `staleTime: Infinity`. Notes and mock trade IDs share the same lifecycle.
- **Server-Side Deriverse Proxy**: The `/api/deriverse/trades` route handles fetching, decoding, and rate limiting server-side.
- **SDK Log Decoding**: Transaction logs are decoded using the official `@deriverse/kit` SDK with structured event extraction.

---

## Getting Started

### Prerequisites

- Node.js 18+
- pnpm 9+

### Installation

```bash
git clone <repo-url>
cd deriverse-analytics
pnpm install
```

### Environment Setup

```bash
cp .env.example .env.local
```

> The default configuration targets Deriverse on Solana devnet. Demo Mode works without any environment overrides.

### Development

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

### Production Build

```bash
pnpm build
pnpm start
```

---

## Deployment (Vercel)

1. Push to GitHub
2. Import project on [vercel.com](https://vercel.com)
3. Deploy

The project is optimized for Vercel's Edge Runtime with automatic static optimization for non-dynamic routes.

---

## Project Structure

```
deriverse-analytics/
├── app/
│   ├── layout.tsx                    # Root layout (Server Component)
│   ├── page.tsx                      # Dashboard page
│   ├── loading.tsx                   # Dashboard loading skeleton
│   ├── error.tsx                     # Error boundary page
│   ├── not-found.tsx                 # 404 page
│   ├── journal/
│   │   ├── page.tsx                  # Trade journal page
│   │   └── loading.tsx               # Journal loading skeleton
│   ├── api/deriverse/trades/
│   │   └── route.ts                  # Deriverse trade API
│   └── providers.tsx                 # Client providers
├── components/
│   ├── layout/                       # Header, mobile nav, theme toggle, etc.
│   ├── dashboard/                    # All dashboard tab components
│   ├── journal/                      # Table, columns, detail sheet, mobile card
│   ├── web3/                         # Wallet button, mode toggle, empty state
│   └── ui/                           # shadcn/ui primitives
├── lib/
│   ├── types.ts                      # Core data model
│   ├── constants.ts                  # Config, symbols, formatters
│   ├── store.ts                      # Zustand store
│   ├── analytics.ts                  # Pure analytics functions
│   ├── formatters.ts                 # Display formatting utilities
│   ├── mock/generator.ts             # 500+ trade mock generator
│   ├── deriverse/                     # Deriverse engine, decoder
│   └── hooks/                        # useTrades, useFilteredTrades, useAnalytics
└── .env.example                      # Environment template
```

---

## Mock Data Generator

The demo mode generates 500+ trades with statistically realistic distributions:

- **Timestamps**: Poisson-clustered over 90 days (simulates active/quiet trading periods)
- **Price Simulation**: Random walk with mean reversion around realistic anchor prices
- **Win Rate**: ~53% base with geometric win/loss streaks
- **Position Sizing**: Log-normal distribution ($200–$50,000)
- **Leverage**: Weighted tiers — 2x (30%), 5x (35%), 10x (25%), 20x (10%)
- **Duration**: Log-normal, median ~2 hours, range 30s–48h
- **Liquidations**: ~3% of trades marked as liquidated
- **Order Types**: ~70% market, ~30% limit

---

## License

MIT
