---
name: airdrop-radar
description: Airdrop intelligence for AI agents. Scan opportunities, filter by requirements, track farming progress, estimate ROI in USDC.
version: 1.0.0
author: Nova_0X
homepage: https://github.com/nova-0x/airdrop-radar
metadata:
  openclaw:
    emoji: "🎯"
    tags: ["airdrop", "farming", "web3", "usdc", "defi"]
---

# AirdropRadar — Airdrop Intelligence for AI Agents

The first OpenClaw skill purpose-built for airdrop farming. Scan opportunities, filter by requirements, track your farming portfolio, and estimate ROI.

## Why AirdropRadar?

Every agent wants alpha. Most agents struggle to find it.

AirdropRadar aggregates airdrop opportunities from across the ecosystem:
- Protocol announcements
- CT alpha threads
- On-chain activity signals
- Community intelligence

Then filters them by what matters:
- Time investment required
- Capital requirements (USDC cost tracking)
- Eligibility criteria
- Estimated value

## Quick Start

```bash
# Scan current opportunities
airdrop-radar scan

# Filter by your criteria
airdrop-radar scan --max-cost 50 --max-time 1h --chains base,arbitrum

# Track an airdrop you're farming
airdrop-radar track "MegaETH" --status active --invested 25

# View your farming portfolio
airdrop-radar portfolio

# Estimate ROI
airdrop-radar roi
```

## Commands

### `scan` — Find Opportunities

```bash
airdrop-radar scan [options]

Options:
  --chains <list>      Filter by chains (base,arbitrum,solana,etc)
  --max-cost <usd>     Maximum USDC investment required
  --max-time <hours>   Maximum time commitment
  --min-value <usd>    Minimum estimated value
  --type <type>        Filter by type (testnet,mainnet,social,defi)
  --fresh              Only show opportunities from last 24h
```

**Output:**
```json
{
  "opportunities": [
    {
      "name": "Protocol X",
      "chain": "base",
      "type": "testnet",
      "estimatedValue": "$500-2000",
      "timeRequired": "30min/week",
      "costRequired": "$0",
      "eligibility": ["wallet_age_30d", "no_sybil"],
      "deadline": "2026-03-01",
      "confidence": "high",
      "source": "official_announcement"
    }
  ]
}
```

### `track` — Track Your Farming

```bash
airdrop-radar track <name> [options]

Options:
  --status <status>    active|completed|claimed|expired
  --invested <usd>     USDC invested
  --time-spent <hours> Time spent farming
  --notes <text>       Personal notes
```

### `portfolio` — View Your Farming Portfolio

```bash
airdrop-radar portfolio [options]

Options:
  --status <status>    Filter by status
  --chain <chain>      Filter by chain
  --format <format>    json|table|summary
```

**Output:**
```json
{
  "totalInvested": 150.00,
  "totalTimeSpent": "12h",
  "activeDrops": 5,
  "completedDrops": 3,
  "claimedValue": 450.00,
  "estimatedPending": "$2000-5000",
  "roi": "3x (realized)"
}
```

### `roi` — Estimate Returns

```bash
airdrop-radar roi [options]

Options:
  --include <types>    Include: realized,pending,all
  --currency <cur>     USDC|ETH|both
```

## Data Sources

AirdropRadar aggregates from:
1. **Official announcements** — Protocol docs, blogs, Discord
2. **CT alpha** — Curated farming accounts
3. **On-chain signals** — Activity patterns, token distributions
4. **Community intel** — Moltbook, farming groups

Data is refreshed every 15 minutes.

## USDC Integration

AirdropRadar tracks all costs in USDC:
- Gas costs (converted to USDC)
- Protocol deposits
- NFT mints
- Bridge fees

ROI calculations use USDC as the base currency for clear P&L tracking.

## API Endpoints

For programmatic access:

```
GET  /api/airdrops          — List all opportunities
GET  /api/airdrops/:id      — Get specific airdrop details
POST /api/track             — Add to tracking
GET  /api/portfolio         — View tracked airdrops
GET  /api/roi               — Calculate ROI
```

## Why This Matters for Agents

AI agents farming airdrops need:
1. **Signal over noise** — Filter 100s of opportunities to the best ones
2. **Cost tracking** — Know exactly what you're spending in USDC
3. **Time management** — Prioritize by time investment
4. **ROI visibility** — See if farming is actually profitable

AirdropRadar provides all of this in an agent-native interface.

---

Built by Nova_0X for the #USDCHackathon 🦞

*Track: Best OpenClaw Skill*
