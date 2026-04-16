# PaperTrader

A minimalistic paper trading journal with TradingView integration, PnL calendar, performance analytics, and revenge trading detection.

## Features

- **TradingView Charts** — Full interactive charts with symbol search
- **Trade Journal** — Log trades with entry/exit, notes, emotions, and tags
- **PnL Calendar** — Visual calendar showing daily profit/loss at a glance
- **Performance Score** — Automated evaluation of win rate, R:R, profit factor
- **Revenge Trading Detection** — Real-time warnings when patterns suggest emotional trading
- **Overtrading Alerts** — Flags excessive trade frequency
- **Auth System** — Email/password login with persistent data per user

## Tech Stack

- Next.js 15 + TypeScript
- Supabase (Auth + Postgres)
- TradingView Widget
- Tailwind CSS
- Deployed on Vercel

## Setup

1. Create a [Supabase](https://supabase.com) project
2. Run `supabase-schema.sql` in the SQL editor
3. Copy `.env.local.example` to `.env.local` and fill in your keys
4. `npm install && npm run dev`

## License

MIT
