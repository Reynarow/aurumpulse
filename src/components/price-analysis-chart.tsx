"use client";

import * as React from "react";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { SignalBadge } from "@/components/signal-badge";
import { useAppContext } from "@/components/providers";
import type { MarketAsset, Timeframe } from "@/lib/types";
import { cn, formatNumber, formatPercent } from "@/lib/utils";

const TIMEFRAMES: Timeframe[] = ["1D", "1W", "1M", "3M", "1Y"];

interface PriceAnalysisChartProps {
  asset: MarketAsset;
  className?: string;
}

export function PriceAnalysisChart({ asset, className }: PriceAnalysisChartProps) {
  const { t, getAssetName } = useAppContext();
  const [timeframe, setTimeframe] = React.useState<Timeframe>("1M");
  const [showSma, setShowSma] = React.useState(true);
  const [showEma, setShowEma] = React.useState(false);
  const [showBands, setShowBands] = React.useState(false);
  const [showRsi, setShowRsi] = React.useState(true);

  const data = asset.history[timeframe];
  const firstPrice = data[0]?.price ?? asset.price;
  const lastPrice = data[data.length - 1]?.price ?? asset.price;
  const periodChangePct = ((lastPrice - firstPrice) / firstPrice) * 100;
  const isUp = periodChangePct >= 0;

  const seriesColor =
    asset.category === "gold"
      ? "var(--gold)"
      : asset.category === "dollar"
        ? "var(--fx)"
        : "var(--coin)";

  const gradientId = `price-fill-${asset.id}-${timeframe}`;

  const prices = data.flatMap((d) => {
    const arr = [d.price];
    if (showBands && d.bbUpper !== undefined) arr.push(d.bbUpper);
    if (showBands && d.bbLower !== undefined) arr.push(d.bbLower);
    return arr;
  });
  const minVal = Math.min(...prices);
  const maxVal = Math.max(...prices);
  const pad = (maxVal - minVal) * 0.1 || maxVal * 0.01;

  return (
    <Card className={cn("overflow-hidden", className)}>
      <CardHeader className="flex flex-col gap-4 pb-4 border-b border-border/70">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <CardTitle className="text-lg font-semibold tracking-tight">
                {getAssetName(asset.id, asset.name)}
              </CardTitle>
              <span
                dir="ltr"
                className="font-mono text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded-md"
              >
                {asset.symbol}
              </span>
              <SignalBadge signal={asset.signal} />
            </div>
            <div className="flex items-baseline gap-3 flex-wrap pt-0.5" dir="ltr">
              <span className="font-mono text-2xl sm:text-3xl font-semibold tracking-tight tabular-nums">
                {asset.prefix}
                {formatNumber(asset.price, asset.decimals)}
              </span>
              <span
                className={cn(
                  "font-mono text-sm font-medium tabular-nums",
                  isUp ? "text-bull" : "text-bear"
                )}
              >
                {formatPercent(periodChangePct)}
                <span className="text-muted-foreground font-sans text-xs font-normal ms-1">
                  ({timeframe})
                </span>
              </span>
            </div>
          </div>

          <div dir="ltr" className="flex items-center gap-1 rounded-lg bg-muted p-1">
            {TIMEFRAMES.map((tf) => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={cn(
                  "px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer",
                  timeframe === tf
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>

        {/* Indicator toggles + Key Levels */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <Switch checked={showSma} onCheckedChange={setShowSma} />
              <span className="text-muted-foreground">
                {t.chart.sma} <span className="font-mono text-[10px] text-bull">●</span>
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <Switch checked={showEma} onCheckedChange={setShowEma} />
              <span className="text-muted-foreground">
                {t.chart.ema} <span className="font-mono text-[10px] text-fx">●</span>
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <Switch checked={showBands} onCheckedChange={setShowBands} />
              <span className="text-muted-foreground">{t.chart.bollinger}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <Switch checked={showRsi} onCheckedChange={setShowRsi} />
              <span className="text-muted-foreground">{t.chart.rsi}</span>
            </label>
          </div>

          <div className="flex items-center gap-4 text-[11px] text-muted-foreground">
            <span>
              {t.chart.support}:{" "}
              <strong dir="ltr" className="font-mono tabular-nums text-bull font-medium">
                {asset.prefix}
                {formatNumber(asset.support, asset.decimals)}
              </strong>
            </span>
            <span>
              {t.chart.resistance}:{" "}
              <strong dir="ltr" className="font-mono tabular-nums text-bear font-medium">
                {asset.prefix}
                {formatNumber(asset.resistance, asset.decimals)}
              </strong>
            </span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 sm:p-5 space-y-4">
        <div dir="ltr" className="h-[290px] sm:h-[320px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={seriesColor} stopOpacity={0.24} />
                  <stop offset="100%" stopColor={seriesColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--border)"
                vertical={false}
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
                minTickGap={32}
              />
              <YAxis
                domain={[minVal - pad, maxVal + pad]}
                tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                tickLine={false}
                axisLine={false}
                orientation="right"
                width={72}
                tickFormatter={(val) =>
                  `${asset.prefix ?? ""}${formatNumber(
                    Number(val),
                    asset.decimals > 2 ? 3 : val >= 1000 ? 0 : 2
                  )}`
                }
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "var(--popover)",
                  borderColor: "var(--border)",
                  borderRadius: "10px",
                  fontSize: "12px",
                  boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.25)",
                }}
                labelStyle={{
                  color: "var(--muted-foreground)",
                  marginBottom: "6px",
                  fontSize: "11px",
                }}
                formatter={(value, name) => {
                  const num = Number(value);
                  const labelMap: Record<string, string> = {
                    price: asset.symbol,
                    sma20: `${t.chart.sma} (10)`,
                    ema50: `${t.chart.ema} (18)`,
                    bbUpper: "Upper Band",
                    bbLower: "Lower Band",
                  };
                  return [
                    `${asset.prefix ?? ""}${formatNumber(num, asset.decimals)}`,
                    labelMap[String(name)] ?? String(name),
                  ];
                }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={seriesColor}
                strokeWidth={2}
                fill={`url(#${gradientId})`}
                activeDot={{ r: 4, strokeWidth: 0, fill: seriesColor }}
              />
              {showSma && (
                <Line
                  type="monotone"
                  dataKey="sma20"
                  stroke="var(--bull)"
                  strokeWidth={1.5}
                  dot={false}
                  connectNulls
                />
              )}
              {showEma && (
                <Line
                  type="monotone"
                  dataKey="ema50"
                  stroke="var(--fx)"
                  strokeWidth={1.5}
                  dot={false}
                  strokeDasharray="4 3"
                  connectNulls
                />
              )}
              {showBands && (
                <>
                  <Line
                    type="monotone"
                    dataKey="bbUpper"
                    stroke="var(--muted-foreground)"
                    strokeWidth={1}
                    strokeDasharray="2 3"
                    dot={false}
                    connectNulls
                  />
                  <Line
                    type="monotone"
                    dataKey="bbLower"
                    stroke="var(--muted-foreground)"
                    strokeWidth={1}
                    strokeDasharray="2 3"
                    dot={false}
                    connectNulls
                  />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>

        {/* RSI (14) Oscillator Panel */}
        {showRsi && (
          <div className="pt-3 border-t border-border/70">
            <div className="flex items-center justify-between mb-1.5 text-[11px]">
              <span className="font-medium text-muted-foreground">
                {t.chart.rsiTitle}
              </span>
              <span className="text-foreground">
                {t.chart.current}:{" "}
                <strong
                  dir="ltr"
                  className={cn(
                    "font-mono tabular-nums",
                    asset.rsi14 >= 70
                      ? "text-bear"
                      : asset.rsi14 <= 30
                        ? "text-bull"
                        : "text-foreground"
                  )}
                >
                  {asset.rsi14.toFixed(1)}
                </strong>
                <span className="text-muted-foreground ms-1.5">
                  {asset.rsi14 >= 70
                    ? t.chart.overbought
                    : asset.rsi14 <= 30
                      ? t.chart.oversold
                      : t.chart.neutralZone}
                </span>
              </span>
            </div>
            <div dir="ltr" className="h-[88px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={data}
                  margin={{ top: 4, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="2 3"
                    stroke="var(--border)"
                    vertical={false}
                  />
                  <XAxis dataKey="date" hide />
                  <YAxis
                    domain={[10, 90]}
                    ticks={[30, 50, 70]}
                    orientation="right"
                    width={72}
                    tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <ReferenceLine
                    y={70}
                    stroke="var(--bear)"
                    strokeDasharray="3 3"
                    strokeOpacity={0.55}
                  />
                  <ReferenceLine
                    y={30}
                    stroke="var(--bull)"
                    strokeDasharray="3 3"
                    strokeOpacity={0.55}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--popover)",
                      borderColor: "var(--border)",
                      borderRadius: "8px",
                      fontSize: "11px",
                    }}
                    formatter={(val) => [Number(val).toFixed(1), "RSI (14)"]}
                  />
                  <Line
                    type="monotone"
                    dataKey="rsi"
                    stroke="var(--gold)"
                    strokeWidth={1.6}
                    dot={false}
                    connectNulls
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
