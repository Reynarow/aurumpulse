import { NextResponse } from "next/server";
import { buildMarketSnapshot } from "@/lib/market-data";

async function fetchWithTimeout(url: string, timeoutMs = 3000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      next: { revalidate: 60 },
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(id);
  }
}

export async function GET() {
  const overrides: Record<
    string,
    { price: number; change24h?: number; marketCap?: number; volume24h?: number }
  > = {};

  let liveFeedsHit = 0;

  // Fetch free public crypto & FX endpoints in parallel with strict timeouts
  const [cryptoData, fxData] = await Promise.all([
    fetchWithTimeout(
      "https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,ripple,pax-gold&vs_currencies=usd&include_24hr_change=true&include_market_cap=true&include_24hr_vol=true"
    ),
    fetchWithTimeout("https://open.er-api.com/v6/latest/USD"),
  ]);

  if (cryptoData && typeof cryptoData === "object") {
    const map: Record<string, string> = {
      bitcoin: "btc",
      ethereum: "eth",
      solana: "sol",
      binancecoin: "bnb",
      ripple: "xrp",
      "pax-gold": "paxg",
    };

    for (const [cgId, assetId] of Object.entries(map)) {
      const entry = cryptoData[cgId];
      if (entry && typeof entry.usd === "number") {
        overrides[assetId] = {
          price: entry.usd,
          change24h: entry.usd_24h_change,
          marketCap: entry.usd_market_cap,
          volume24h: entry.usd_24h_vol,
        };
      }
    }

    // Use PAXG (1:1 fine troy oz gold) as live spot gold proxy when available
    if (overrides.paxg?.price) {
      overrides.xauusd = {
        price: Number(overrides.paxg.price.toFixed(2)),
        change24h: overrides.paxg.change24h,
      };
      overrides.gold24k = {
        price: Number((overrides.paxg.price / 31.1035).toFixed(2)),
        change24h: overrides.paxg.change24h,
      };
      overrides.goldcoin = {
        price: Number((overrides.paxg.price * 1.037).toFixed(2)),
        change24h: overrides.paxg.change24h,
      };
    }

    if (Object.keys(overrides).length > 0) liveFeedsHit++;
  }

  if (fxData?.rates && typeof fxData.rates === "object") {
    const { EUR, GBP, JPY, CHF, CAD } = fxData.rates;
    if (EUR) overrides.eurusd = { price: Number((1 / EUR).toFixed(4)) };
    if (GBP) overrides.gbpusd = { price: Number((1 / GBP).toFixed(4)) };
    if (JPY) overrides.usdjpy = { price: Number(JPY.toFixed(2)) };
    if (CHF) overrides.usdchf = { price: Number(CHF.toFixed(4)) };
    if (CAD) overrides.usdcad = { price: Number(CAD.toFixed(4)) };
    liveFeedsHit++;
  }

  const source =
    liveFeedsHit >= 2 ? "live" : liveFeedsHit === 1 ? "hybrid" : "snapshot";

  const snapshot = buildMarketSnapshot({
    prices: overrides,
    source,
    updatedAt: new Date().toISOString(),
  });

  return NextResponse.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
    },
  });
}
