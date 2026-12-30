export type AssetCategory = "dollar" | "gold" | "coin";

export type Timeframe = "1D" | "1W" | "1M" | "3M" | "1Y";

export type TechnicalSignal =
  | "Strong Buy"
  | "Buy"
  | "Neutral"
  | "Sell"
  | "Strong Sell";

export interface PricePoint {
  date: string;
  price: number;
  volume?: number;
  sma20?: number;
  ema50?: number;
  bbUpper?: number;
  bbLower?: number;
  rsi?: number;
}

export interface MarketAsset {
  id: string;
  symbol: string;
  name: string;
  category: AssetCategory;
  subCategory: string;
  price: number;
  change24h: number;
  change7d: number;
  high24h: number;
  low24h: number;
  unit: string;
  prefix?: string;
  decimals: number;
  marketCap?: number;
  volume24h?: number;
  rsi14: number;
  macdSignal: "Bullish" | "Bearish" | "Neutral";
  signal: TechnicalSignal;
  support: number;
  resistance: number;
  volatility: number; // annualized %
  description: string;
  sparkline: number[];
  history: Record<Timeframe, PricePoint[]>;
  isLive?: boolean;
}

export interface MarketSnapshot {
  assets: MarketAsset[];
  sentiment: {
    score: number; // 0-100
    label: "Extreme Fear" | "Fear" | "Neutral" | "Greed" | "Extreme Greed";
    momentum: number;
    safeHavenDemand: number;
    dollarStrength: number;
    cryptoRiskAppetite: number;
  };
  macroDrivers: {
    label: string;
    value: string;
    delta: string;
    trend: "up" | "down" | "flat";
    impact: string;
  }[];
  goldBullion: {
    name: string;
    purity: string;
    weightOz: number;
    spotFactor: number;
    premiumPct: number;
    origin: string;
  }[];
  correlations: {
    pair: string;
    label: string;
    value: number; // -1 to 1
    note: string;
  }[];
  source: "live" | "hybrid" | "snapshot";
  updatedAt: string;
}
