import { computeSignal, enrichWithIndicators } from "./indicators";
import type {
  AssetCategory,
  MarketAsset,
  MarketSnapshot,
  PricePoint,
  Timeframe,
} from "./types";

// Seeded PRNG so fallback historical series stay completely consistent across renders
function createRng(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function formatDateLabel(timeframe: Timeframe, index: number, total: number): string {
  const now = new Date("2026-12-28T17:00:00Z");
  const d = new Date(now);
  const stepsBack = total - 1 - index;

  if (timeframe === "1D") {
    d.setMinutes(d.getMinutes() - stepsBack * 30);
    return d.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  if (timeframe === "1W") {
    d.setHours(d.getHours() - stepsBack * 4);
    return d.toLocaleDateString("en-US", { weekday: "short", hour: "numeric" });
  }
  if (timeframe === "1M") {
    d.setDate(d.getDate() - stepsBack);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  if (timeframe === "3M") {
    d.setDate(d.getDate() - stepsBack * 2);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  }
  d.setDate(d.getDate() - stepsBack * 7);
  return d.toLocaleDateString("en-US", { month: "short", year: "2-digit" });
}

function generateSeries(
  currentPrice: number,
  volatilityPct: number,
  driftPct: number,
  timeframe: Timeframe,
  seed: number,
  decimals: number
): PricePoint[] {
  const countMap: Record<Timeframe, number> = {
    "1D": 48,
    "1W": 42,
    "1M": 40,
    "3M": 46,
    "1Y": 52,
  };
  const scaleMap: Record<Timeframe, number> = {
    "1D": 0.14,
    "1W": 0.34,
    "1M": 0.62,
    "3M": 0.95,
    "1Y": 1.65,
  };

  const total = countMap[timeframe];
  const rng = createRng(seed + timeframe.charCodeAt(0) * 97 + timeframe.charCodeAt(1) * 13);
  const stepVol = (volatilityPct / 100) * scaleMap[timeframe] / Math.sqrt(total);

  // Build backwards from currentPrice so the final point ALWAYS matches spot price
  const values: number[] = new Array(total);
  values[total - 1] = currentPrice;

  for (let i = total - 2; i >= 0; i--) {
    const shock = (rng() - 0.5) * 2.15 + Math.sin(i * 0.35 + seed) * 0.25;
    const stepDrift = (driftPct / 100) * scaleMap[timeframe] / total;
    const prev = values[i + 1] / (1 + stepDrift + shock * stepVol);
    values[i] = Number(Math.max(prev, currentPrice * 0.45).toFixed(decimals));
  }

  const rawPoints: PricePoint[] = values.map((price, idx) => ({
    date: formatDateLabel(timeframe, idx, total),
    price,
    volume: Math.round((0.65 + rng() * 0.9) * (currentPrice > 5000 ? 1200 : 4800)),
  }));

  return enrichWithIndicators(rawPoints);
}

interface AssetSeed {
  id: string;
  symbol: string;
  name: string;
  category: AssetCategory;
  subCategory: string;
  price: number;
  change24h: number;
  change7d: number;
  unit: string;
  prefix?: string;
  decimals: number;
  marketCap?: number;
  volume24h?: number;
  volatility: number;
  description: string;
  seed: number;
}

const ASSET_SEEDS: AssetSeed[] = [
  // DOLLAR & FX
  {
    id: "dxy",
    symbol: "DXY",
    name: "US Dollar Index",
    category: "dollar",
    subCategory: "Index",
    price: 104.28,
    change24h: -0.32,
    change7d: 0.44,
    unit: "pts",
    prefix: "",
    decimals: 2,
    volatility: 7.4,
    description:
      "Trade-weighted measure of the US Dollar against six major global currencies (EUR, JPY, GBP, CAD, SEK, CHF).",
    seed: 101,
  },
  {
    id: "eurusd",
    symbol: "EUR/USD",
    name: "Euro / US Dollar",
    category: "dollar",
    subCategory: "Major FX",
    price: 1.0842,
    change24h: 0.28,
    change7d: -0.19,
    unit: "USD",
    prefix: "$",
    decimals: 4,
    volatility: 8.1,
    description:
      "The world's most liquid currency pair, heavily driven by ECB vs. Federal Reserve rate differentials.",
    seed: 102,
  },
  {
    id: "gbpusd",
    symbol: "GBP/USD",
    name: "British Pound / USD",
    category: "dollar",
    subCategory: "Major FX",
    price: 1.2735,
    change24h: 0.14,
    change7d: 0.62,
    unit: "USD",
    prefix: "$",
    decimals: 4,
    volatility: 9.2,
    description:
      "Sterling cable benchmark sensitive to UK inflation data, Bank of England guidance, and global risk appetite.",
    seed: 103,
  },
  {
    id: "usdjpy",
    symbol: "USD/JPY",
    name: "US Dollar / Japanese Yen",
    category: "dollar",
    subCategory: "Major FX",
    price: 151.64,
    change24h: -0.48,
    change7d: -1.12,
    unit: "JPY",
    prefix: "¥",
    decimals: 2,
    volatility: 11.4,
    description:
      "Primary carry-trade pair closely tracking US 10-year Treasury yields against Bank of Japan policy shifts.",
    seed: 104,
  },
  {
    id: "usdchf",
    symbol: "USD/CHF",
    name: "US Dollar / Swiss Franc",
    category: "dollar",
    subCategory: "Safe Haven",
    price: 0.8814,
    change24h: -0.21,
    change7d: -0.35,
    unit: "CHF",
    prefix: "",
    decimals: 4,
    volatility: 8.5,
    description:
      "Classic safe-haven currency pairing reflecting geopolitical tension and European monetary flows.",
    seed: 105,
  },
  {
    id: "usdcad",
    symbol: "USD/CAD",
    name: "US Dollar / Canadian Dollar",
    category: "dollar",
    subCategory: "Commodity FX",
    price: 1.3872,
    change24h: 0.09,
    change7d: 0.28,
    unit: "CAD",
    prefix: "",
    decimals: 4,
    volatility: 7.8,
    description:
      "Commodity-linked FX pair strongly influenced by WTI crude oil prices and North American trade dynamics.",
    seed: 106,
  },

  // GOLD & PRECIOUS METALS
  {
    id: "xauusd",
    symbol: "XAU/USD",
    name: "Gold Spot (1 oz)",
    category: "gold",
    subCategory: "Spot Metal",
    price: 2748.6,
    change24h: 1.18,
    change7d: 2.84,
    unit: "USD/oz",
    prefix: "$",
    decimals: 2,
    volume24h: 142500000000,
    volatility: 15.8,
    description:
      "Global benchmark spot price for one troy ounce of fine gold bullion in US Dollars.",
    seed: 201,
  },
  {
    id: "gold24k",
    symbol: "XAU/g",
    name: "Gold 24K (1 Gram)",
    category: "gold",
    subCategory: "Bullion Gram",
    price: 88.37,
    change24h: 1.18,
    change7d: 2.84,
    unit: "USD/g",
    prefix: "$",
    decimals: 2,
    volatility: 15.8,
    description:
      "Fine 999.9 purity gold price per gram derived directly from international spot ounce parity (31.1035 g/oz).",
    seed: 202,
  },
  {
    id: "xagusd",
    symbol: "XAG/USD",
    name: "Silver Spot (1 oz)",
    category: "gold",
    subCategory: "Spot Metal",
    price: 33.42,
    change24h: 1.94,
    change7d: 4.15,
    unit: "USD/oz",
    prefix: "$",
    decimals: 2,
    volume24h: 19400000000,
    volatility: 26.4,
    description:
      "Industrial and monetary precious metal exhibiting higher beta relative to spot gold movements.",
    seed: 203,
  },
  {
    id: "goldcoin",
    symbol: "EAGLE-1OZ",
    name: "Gold Bullion Coin (1 oz)",
    category: "gold",
    subCategory: "Gold Coin",
    price: 2852.4,
    change24h: 1.12,
    change7d: 2.65,
    unit: "USD/coin",
    prefix: "$",
    decimals: 2,
    volatility: 16.1,
    description:
      "Composite physical benchmark reflecting 1 troy oz sovereign gold coins (Eagle, Maple Leaf, Krugerrand) including typical dealer premium.",
    seed: 204,
  },

  // COINS (CRYPTO & GOLD-BACKED)
  {
    id: "btc",
    symbol: "BTC",
    name: "Bitcoin",
    category: "coin",
    subCategory: "Layer 1",
    price: 96420.5,
    change24h: 2.46,
    change7d: 6.18,
    unit: "USD",
    prefix: "$",
    decimals: 2,
    marketCap: 1912000000000,
    volume24h: 48200000000,
    volatility: 46.5,
    description:
      "Decentralized digital store of value often analyzed alongside gold as an institutional inflation hedge.",
    seed: 301,
  },
  {
    id: "eth",
    symbol: "ETH",
    name: "Ethereum",
    category: "coin",
    subCategory: "Layer 1",
    price: 3428.8,
    change24h: 1.84,
    change7d: 4.92,
    unit: "USD",
    prefix: "$",
    decimals: 2,
    marketCap: 412800000000,
    volume24h: 21400000000,
    volatility: 52.3,
    description:
      "Leading programmable smart-contract network powering decentralized finance and tokenized real-world assets.",
    seed: 302,
  },
  {
    id: "sol",
    symbol: "SOL",
    name: "Solana",
    category: "coin",
    subCategory: "Layer 1",
    price: 214.65,
    change24h: 3.72,
    change7d: 9.45,
    unit: "USD",
    prefix: "$",
    decimals: 2,
    marketCap: 102400000000,
    volume24h: 6850000000,
    volatility: 68.0,
    description:
      "High-throughput monolithic blockchain with rapid retail and institutional DEX activity.",
    seed: 303,
  },
  {
    id: "bnb",
    symbol: "BNB",
    name: "BNB",
    category: "coin",
    subCategory: "Exchange",
    price: 684.2,
    change24h: 0.74,
    change7d: 1.92,
    unit: "USD",
    prefix: "$",
    decimals: 2,
    marketCap: 99800000000,
    volume24h: 2150000000,
    volatility: 39.2,
    description:
      "Native ecosystem token for BNB Chain featuring quarterly supply burns and broad exchange utility.",
    seed: 304,
  },
  {
    id: "xrp",
    symbol: "XRP",
    name: "XRP",
    category: "coin",
    subCategory: "Payments",
    price: 2.38,
    change24h: -0.92,
    change7d: 3.15,
    unit: "USD",
    prefix: "$",
    decimals: 3,
    marketCap: 136200000000,
    volume24h: 5940000000,
    volatility: 64.5,
    description:
      "Cross-border settlement token engineered for fast institutional liquidity corridors.",
    seed: 305,
  },
  {
    id: "paxg",
    symbol: "PAXG",
    name: "PAX Gold",
    category: "coin",
    subCategory: "Gold-Backed",
    price: 2751.2,
    change24h: 1.15,
    change7d: 2.79,
    unit: "USD",
    prefix: "$",
    decimals: 2,
    marketCap: 548000000,
    volume24h: 41200000,
    volatility: 16.0,
    description:
      "Regulated digital token backed 1:1 by one fine troy ounce of a London Good Delivery gold bar.",
    seed: 306,
  },
];

export function buildMarketSnapshot(
  overrides?: {
    prices?: Record<string, { price: number; change24h?: number; marketCap?: number; volume24h?: number }>;
    source?: "live" | "hybrid" | "snapshot";
    updatedAt?: string;
  }
): MarketSnapshot {
  const assets: MarketAsset[] = ASSET_SEEDS.map((item) => {
    const live = overrides?.prices?.[item.id];
    const price = live?.price ?? item.price;
    const change24h =
      live?.change24h !== undefined ? Number(live.change24h.toFixed(2)) : item.change24h;
    const change7d = item.change7d;

    const history: Record<Timeframe, PricePoint[]> = {
      "1D": generateSeries(price, item.volatility, change24h, "1D", item.seed, item.decimals),
      "1W": generateSeries(price, item.volatility, change7d, "1W", item.seed, item.decimals),
      "1M": generateSeries(price, item.volatility, change7d * 1.4, "1M", item.seed, item.decimals),
      "3M": generateSeries(price, item.volatility, change7d * 2.1, "3M", item.seed, item.decimals),
      "1Y": generateSeries(price, item.volatility, change7d * 3.2, "1Y", item.seed, item.decimals),
    };

    const monthPoints = history["1M"];
    const lastRsi =
      monthPoints.map((p) => p.rsi).filter((r): r is number => r !== undefined).pop() ?? 54.2;
    const { signal, macdSignal } = computeSignal(lastRsi, change24h, change7d);

    const dayPrices = history["1D"].map((p) => p.price);
    const high24h = Math.max(...dayPrices, price);
    const low24h = Math.min(...dayPrices, price);

    const monthPrices = monthPoints.map((p) => p.price);
    const minMonth = Math.min(...monthPrices);
    const maxMonth = Math.max(...monthPrices);
    const support = Number((minMonth + (price - minMonth) * 0.25).toFixed(item.decimals));
    const resistance = Number((price + (maxMonth - price) * 0.65).toFixed(item.decimals));

    return {
      id: item.id,
      symbol: item.symbol,
      name: item.name,
      category: item.category,
      subCategory: item.subCategory,
      price,
      change24h,
      change7d,
      high24h,
      low24h,
      unit: item.unit,
      prefix: item.prefix,
      decimals: item.decimals,
      marketCap: live?.marketCap ?? item.marketCap,
      volume24h: live?.volume24h ?? item.volume24h,
      rsi14: lastRsi,
      macdSignal,
      signal,
      support,
      resistance,
      volatility: item.volatility,
      description: item.description,
      sparkline: history["1W"].slice(-20).map((p) => p.price),
      history,
      isLive: Boolean(live),
    };
  });

  const gold = assets.find((a) => a.id === "xauusd")?.price ?? 2748.6;
  const dxy = assets.find((a) => a.id === "dxy")?.change24h ?? -0.32;
  const btc = assets.find((a) => a.id === "btc")?.change24h ?? 2.46;
  const rawScore = Math.round(
    Math.min(92, Math.max(12, 58 + btc * 2.8 - dxy * 6 + (gold > 2700 ? 4 : -2)))
  );
  const label =
    rawScore >= 78
      ? "Extreme Greed"
      : rawScore >= 58
        ? "Greed"
        : rawScore >= 42
          ? "Neutral"
          : rawScore >= 25
            ? "Fear"
            : "Extreme Fear";

  return {
    assets,
    sentiment: {
      score: rawScore,
      label,
      momentum: Math.min(95, Math.max(20, rawScore + 5)),
      safeHavenDemand: 74,
      dollarStrength: Math.round(Math.min(90, Math.max(20, 52 + dxy * 18))),
      cryptoRiskAppetite: Math.min(95, Math.max(15, Math.round(62 + btc * 4))),
    },
    macroDrivers: [
      {
        label: "US Fed Funds Rate",
        value: "4.25% – 4.50%",
        delta: "-25 bps",
        trend: "down",
        impact: "Supports Gold & Risk Coins",
      },
      {
        label: "US 10Y Treasury Yield",
        value: "4.18%",
        delta: "-0.06%",
        trend: "down",
        impact: "Softens DXY Upside",
      },
      {
        label: "US Core CPI (YoY)",
        value: "2.9%",
        delta: "-0.1%",
        trend: "down",
        impact: "Moderating Real Yields",
      },
      {
        label: "Gold / Silver Ratio",
        value: (gold / (assets.find((a) => a.id === "xagusd")?.price ?? 33.42)).toFixed(1),
        delta: "-1.2",
        trend: "down",
        impact: "Silver Catch-up Momentum",
      },
    ],
    goldBullion: [
      {
        name: "American Gold Eagle",
        purity: "22K (91.67%)",
        weightOz: 1.0,
        spotFactor: 1.0,
        premiumPct: 3.9,
        origin: "United States Mint",
      },
      {
        name: "Canadian Gold Maple Leaf",
        purity: "24K (99.99%)",
        weightOz: 1.0,
        spotFactor: 1.0,
        premiumPct: 3.2,
        origin: "Royal Canadian Mint",
      },
      {
        name: "South African Krugerrand",
        purity: "22K (91.67%)",
        weightOz: 1.0,
        spotFactor: 1.0,
        premiumPct: 2.8,
        origin: "Rand Refinery",
      },
      {
        name: "British Gold Sovereign",
        purity: "22K (91.67%)",
        weightOz: 0.2354,
        spotFactor: 0.2354,
        premiumPct: 5.4,
        origin: "The Royal Mint",
      },
      {
        name: "Swiss 10g Minted Bar",
        purity: "24K (99.99%)",
        weightOz: 0.3215,
        spotFactor: 0.3215,
        premiumPct: 2.6,
        origin: "PAMP / Valcambi",
      },
    ],
    correlations: [
      {
        pair: "XAU / DXY",
        label: "Gold vs. US Dollar Index",
        value: -0.78,
        note: "Strong inverse relationship — a softer Dollar typically lifts Gold.",
      },
      {
        pair: "BTC / XAU",
        label: "Bitcoin vs. Spot Gold",
        value: 0.54,
        note: "Moderate positive alignment during liquidity expansions.",
      },
      {
        pair: "BTC / DXY",
        label: "Bitcoin vs. US Dollar Index",
        value: -0.62,
        note: "Risk coins generally face headwinds when DXY surges.",
      },
      {
        pair: "XAU / XAG",
        label: "Gold vs. Silver Spot",
        value: 0.89,
        note: "Very high positive co-movement with higher Silver volatility.",
      },
    ],
    source: overrides?.source ?? "snapshot",
    updatedAt: overrides?.updatedAt ?? "2026-12-28T17:00:00.000Z",
  };
}
