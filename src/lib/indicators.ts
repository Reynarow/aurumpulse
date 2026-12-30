import type { PricePoint, TechnicalSignal } from "./types";

export function calculateSMA(values: number[], period: number): (number | undefined)[] {
  return values.map((_, idx) => {
    if (idx < period - 1) return undefined;
    const slice = values.slice(idx - period + 1, idx + 1);
    const sum = slice.reduce((acc, v) => acc + v, 0);
    return Number((sum / period).toFixed(4));
  });
}

export function calculateEMA(values: number[], period: number): (number | undefined)[] {
  const k = 2 / (period + 1);
  const result: (number | undefined)[] = [];
  let prevEma: number | undefined;

  for (let i = 0; i < values.length; i++) {
    if (i < period - 1) {
      result.push(undefined);
      continue;
    }
    if (prevEma === undefined) {
      const seed =
        values.slice(0, period).reduce((acc, v) => acc + v, 0) / period;
      prevEma = seed;
    } else {
      prevEma = values[i] * k + prevEma * (1 - k);
    }
    result.push(Number(prevEma.toFixed(4)));
  }

  return result;
}

export function calculateBollingerBands(
  values: number[],
  period = 20,
  multiplier = 2
): { upper: (number | undefined)[]; lower: (number | undefined)[] } {
  const sma = calculateSMA(values, period);
  const upper: (number | undefined)[] = [];
  const lower: (number | undefined)[] = [];

  for (let i = 0; i < values.length; i++) {
    const mid = sma[i];
    if (mid === undefined) {
      upper.push(undefined);
      lower.push(undefined);
      continue;
    }
    const slice = values.slice(i - period + 1, i + 1);
    const variance =
      slice.reduce((acc, val) => acc + Math.pow(val - mid, 2), 0) / period;
    const stdDev = Math.sqrt(variance);
    upper.push(Number((mid + multiplier * stdDev).toFixed(4)));
    lower.push(Number((mid - multiplier * stdDev).toFixed(4)));
  }

  return { upper, lower };
}

export function calculateRSI(values: number[], period = 14): (number | undefined)[] {
  const result: (number | undefined)[] = new Array(values.length).fill(undefined);
  if (values.length <= period) return result;

  let gains = 0;
  let losses = 0;

  for (let i = 1; i <= period; i++) {
    const diff = values[i] - values[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }

  let avgGain = gains / period;
  let avgLoss = losses / period;
  result[period] = avgLoss === 0 ? 100 : Number((100 - 100 / (1 + avgGain / avgLoss)).toFixed(1));

  for (let i = period + 1; i < values.length; i++) {
    const diff = values[i] - values[i - 1];
    const gain = diff > 0 ? diff : 0;
    const loss = diff < 0 ? -diff : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
    result[i] = Number((100 - 100 / (1 + rs)).toFixed(1));
  }

  return result;
}

export function enrichWithIndicators(points: PricePoint[]): PricePoint[] {
  const closes = points.map((p) => p.price);
  const sma20 = calculateSMA(closes, 10);
  const ema50 = calculateEMA(closes, 18);
  const bb = calculateBollingerBands(closes, 12, 2);
  const rsi = calculateRSI(closes, 14);

  return points.map((pt, idx) => ({
    ...pt,
    sma20: sma20[idx],
    ema50: ema50[idx],
    bbUpper: bb.upper[idx],
    bbLower: bb.lower[idx],
    rsi: rsi[idx],
  }));
}

export function computeSignal(
  rsi: number,
  change24h: number,
  change7d: number
): { signal: TechnicalSignal; macdSignal: "Bullish" | "Bearish" | "Neutral" } {
  let score = 0;

  if (rsi >= 55 && rsi <= 72) score += 1;
  else if (rsi < 35) score += 2; // oversold bounce zone
  else if (rsi > 75) score -= 1; // overbought caution
  else if (rsi < 45) score -= 1;

  if (change24h > 1.2) score += 1;
  else if (change24h < -1.2) score -= 1;

  if (change7d > 3) score += 1;
  else if (change7d < -3) score -= 1;

  const macdSignal =
    change24h + change7d * 0.4 > 0.6
      ? "Bullish"
      : change24h + change7d * 0.4 < -0.6
        ? "Bearish"
        : "Neutral";

  let signal: TechnicalSignal = "Neutral";
  if (score >= 3) signal = "Strong Buy";
  else if (score >= 1) signal = "Buy";
  else if (score <= -2) signal = "Strong Sell";
  else if (score === -1) signal = "Sell";

  return { signal, macdSignal };
}
