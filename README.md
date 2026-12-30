# AurumPulse — Dollar, Gold & Coin Price Analysis PWA

A modern bilingual (**English / Persian RTL**) Progressive Web App for analyzing **US Dollar FX**, **Spot Gold & Bullion**, and **Crypto Coins**.

Built with **Next.js 16 (App Router + TypeScript)**, **Tailwind CSS v4**, **shadcn/ui**, and **Recharts**.

## Features

- **Bilingual (EN / FA):** Instant language switcher with `Vazirmatn` font, automatic `dir="rtl"` / `dir="ltr"` layout switching, and `localStorage` persistence.
- **Four Analytical Views:**
  - **Overview (`/`):** KPI cards with sparklines & 24h range bars, interactive price chart, Market Sentiment gauge, 30D correlations, instant converter, and Technical Signals Matrix.
  - **Dollar & FX (`/dollar`):** US Dollar Index (`DXY`), major pairs (`EUR/USD`, `GBP/USD`, `USD/JPY`, `USD/CHF`, `USD/CAD`), macro drivers, and FX converter.
  - **Gold & Bullion (`/gold`):** Spot Gold (`XAU/USD`), 24K gram parity, Silver (`XAG/USD`), sovereign gold coin benchmarks with premiums, and karat/weight melt value calculator.
  - **Coins & Crypto (`/coins`):** `BTC`, `ETH`, `SOL`, `BNB`, `XRP`, and gold-backed `PAXG` with search, sector filters, market cap stats, and synced charting.
- **Technical Indicators:** SMA, EMA, Bollinger Bands, RSI (14) oscillator panel, support/resistance levels, and Buy/Neutral/Sell signals.
- **PWA Support:** Web app manifest, app icons, install prompt, and offline-capable service worker (`public/sw.js`).
- **Dark & Light Themes:** Refined obsidian dark terminal default with light theme toggle.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

For production:

```bash
npm run build
npm start
```
