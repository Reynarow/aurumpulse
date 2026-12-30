"use client";

import * as React from "react";
import { useAppContext } from "@/components/providers";
import { KpiCard } from "@/components/kpi-card";
import { PriceAnalysisChart } from "@/components/price-analysis-chart";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency, formatNumber } from "@/lib/utils";

const KARAT_FACTORS: Record<string, number> = {
  "24K (99.9%)": 1,
  "22K (91.7%)": 22 / 24,
  "21K (87.5%)": 21 / 24,
  "18K (75.0%)": 18 / 24,
  "14K (58.3%)": 14 / 24,
};

export default function GoldPage() {
  const { snapshot, t, locale } = useAppContext();
  const goldAssets = snapshot.assets.filter((a) => a.category === "gold");
  const [selectedId, setSelectedId] = React.useState("xauusd");
  const selectedAsset =
    goldAssets.find((a) => a.id === selectedId) ?? goldAssets[0];

  const [grams, setGrams] = React.useState("10");
  const [karat, setKarat] = React.useState("24K (99.9%)");

  const spotOz =
    snapshot.assets.find((a) => a.id === "xauusd")?.price ?? 2748.6;
  const gram24k = spotOz / 31.1035;
  const factor = KARAT_FACTORS[karat] ?? 1;
  const numericGrams = Math.max(0, Number(grams) || 0);
  const meltValue = numericGrams * gram24k * factor;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {t.gold.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {t.gold.subtitle}
        </p>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {goldAssets.map((asset) => (
          <KpiCard
            key={asset.id}
            asset={asset}
            selected={selectedId === asset.id}
            onSelect={() => setSelectedId(asset.id)}
          />
        ))}
      </section>

      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2">
          <PriceAnalysisChart asset={selectedAsset} />
        </div>

        {/* Gold Karat & Weight Calculator */}
        <div className="space-y-5">
          <Card>
            <CardHeader>
              <CardTitle>{t.gold.calcTitle}</CardTitle>
              <CardDescription>{t.gold.calcSubtitle}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-muted-foreground">
                  {t.gold.weightLabel}
                </label>
                <Input
                  dir="ltr"
                  type="number"
                  min="0"
                  step="0.1"
                  value={grams}
                  onChange={(e) => setGrams(e.target.value)}
                  className="font-mono tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-muted-foreground">
                  {t.gold.karatLabel}
                </label>
                <select
                  dir="ltr"
                  value={karat}
                  onChange={(e) => setKarat(e.target.value)}
                  className="flex h-9 w-full rounded-lg border border-input bg-background px-3 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {Object.keys(KARAT_FACTORS).map((k) => (
                    <option key={k} value={k}>
                      {k}
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-lg bg-gold-soft border border-gold/25 p-4 space-y-1">
                <div className="text-[11px] font-medium text-gold">
                  {t.gold.meltLabel}
                </div>
                <div
                  dir="ltr"
                  className="font-mono text-2xl font-semibold tabular-nums text-foreground"
                >
                  {formatCurrency(meltValue)}
                </div>
                <div className="text-[11px] text-muted-foreground">
                  <span dir="ltr" className="font-mono">
                    {formatCurrency(gram24k * factor)}
                  </span>{" "}
                  / {t.gold.perGram} &middot;{" "}
                  <span dir="ltr" className="font-mono">
                    {formatNumber(numericGrams / 31.1035, 3)}
                  </span>{" "}
                  {t.gold.troyOz}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t.gold.parityTitle}</CardTitle>
              <CardDescription>{t.gold.paritySubtitle}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2.5">
              {Object.entries(KARAT_FACTORS).map(([label, f]) => (
                <div
                  key={label}
                  className="flex items-center justify-between text-xs border-b border-border/60 pb-2 last:border-0 last:pb-0"
                >
                  <span dir="ltr" className="text-muted-foreground">
                    {label}
                  </span>
                  <span dir="ltr" className="font-mono font-medium tabular-nums">
                    {formatCurrency(gram24k * f)}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Sovereign Gold Coin Benchmarks */}
      <Card>
        <CardHeader>
          <CardTitle>{t.gold.bullionTitle}</CardTitle>
          <CardDescription>{t.gold.bullionSubtitle}</CardDescription>
        </CardHeader>
        <CardContent className="px-2 sm:px-5">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="text-start">{t.gold.colCoin}</TableHead>
                <TableHead className="text-start hidden sm:table-cell">
                  {t.gold.colOrigin}
                </TableHead>
                <TableHead className="text-start">{t.gold.colPurity}</TableHead>
                <TableHead className="text-end">{t.gold.colWeight}</TableHead>
                <TableHead className="text-end">{t.gold.colPremium}</TableHead>
                <TableHead className="text-end">{t.gold.colMelt}</TableHead>
                <TableHead className="text-end">{t.gold.colRetail}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {snapshot.goldBullion.map((b) => {
                const melt = spotOz * b.spotFactor;
                const retail = melt * (1 + b.premiumPct / 100);
                const fa = locale === "fa" ? t.bullionNames[b.name] : undefined;
                return (
                  <TableRow key={b.name}>
                    <TableCell className="text-start font-medium text-xs text-foreground">
                      {fa?.name ?? b.name}
                    </TableCell>
                    <TableCell className="text-start text-xs text-muted-foreground hidden sm:table-cell">
                      {fa?.origin ?? b.origin}
                    </TableCell>
                    <TableCell className="text-start text-xs text-muted-foreground">
                      <span dir="ltr" className="inline-block">
                        {b.purity}
                      </span>
                    </TableCell>
                    <TableCell className="text-end font-mono text-xs tabular-nums">
                      <span dir="ltr" className="inline-block">
                        {b.weightOz} oz
                      </span>
                    </TableCell>
                    <TableCell className="text-end font-mono text-xs text-gold tabular-nums">
                      <span dir="ltr" className="inline-block">
                        +{b.premiumPct.toFixed(1)}%
                      </span>
                    </TableCell>
                    <TableCell className="text-end font-mono text-xs text-muted-foreground tabular-nums">
                      <span dir="ltr" className="inline-block">
                        {formatCurrency(melt)}
                      </span>
                    </TableCell>
                    <TableCell className="text-end font-mono text-xs font-semibold tabular-nums">
                      <span dir="ltr" className="inline-block">
                        {formatCurrency(retail)}
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
