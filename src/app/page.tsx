"use client";

import * as React from "react";
import { useAppContext } from "@/components/providers";
import { KpiCard } from "@/components/kpi-card";
import { PriceAnalysisChart } from "@/components/price-analysis-chart";
import { SentimentGauge } from "@/components/sentiment-gauge";
import { AssetTable } from "@/components/asset-table";
import { ConverterWidget } from "@/components/converter-widget";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { AssetCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function OverviewPage() {
  const { snapshot, t, locale } = useAppContext();
  const [selectedId, setSelectedId] = React.useState("xauusd");
  const [filterCat, setFilterCat] = React.useState<"all" | AssetCategory>("all");

  const featuredIds = ["dxy", "xauusd", "btc", "eth"];
  const featured = featuredIds
    .map((id) => snapshot.assets.find((a) => a.id === id))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const selectedAsset =
    snapshot.assets.find((a) => a.id === selectedId) ?? snapshot.assets[0];

  const tableAssets =
    filterCat === "all"
      ? snapshot.assets
      : snapshot.assets.filter((a) => a.category === filterCat);

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            {t.overview.title}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t.overview.subtitle}
          </p>
        </div>
        <div className="text-xs text-muted-foreground">
          {t.overview.hint}
        </div>
      </div>

      {/* Top KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {featured.map((asset) => (
          <KpiCard
            key={asset.id}
            asset={asset}
            selected={selectedId === asset.id}
            onSelect={() => setSelectedId(asset.id)}
          />
        ))}
      </section>

      {/* Main Chart + Sentiment Gauge */}
      <section className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-stretch">
        <div className="xl:col-span-2">
          <PriceAnalysisChart asset={selectedAsset} />
        </div>
        <div className="xl:col-span-1">
          <SentimentGauge sentiment={snapshot.sentiment} />
        </div>
      </section>

      {/* Cross-Asset Correlations & Quick Converter */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t.overview.correlationsTitle}</CardTitle>
            <CardDescription>{t.overview.correlationsSubtitle}</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {snapshot.correlations.map((c) => {
              const absVal = Math.abs(c.value);
              const positive = c.value >= 0;
              const note =
                locale === "fa"
                  ? t.correlationNotes[c.pair] ?? c.note
                  : c.note;
              return (
                <div
                  key={c.pair}
                  className="rounded-lg border border-border/80 bg-muted/35 p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span dir="ltr" className="font-mono text-xs font-semibold text-foreground">
                      {c.pair}
                    </span>
                    <span
                      dir="ltr"
                      className={cn(
                        "font-mono text-xs font-semibold tabular-nums",
                        positive ? "text-bull" : "text-bear"
                      )}
                    >
                      {c.value > 0 ? "+" : ""}
                      {c.value.toFixed(2)}
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className={cn(
                        "h-full rounded-full",
                        positive ? "bg-bull" : "bg-bear"
                      )}
                      style={{ width: `${Math.round(absVal * 100)}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-muted-foreground leading-relaxed">
                    {note}
                  </p>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <ConverterWidget />
      </section>

      {/* Technical Signals Matrix */}
      <Card>
        <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <CardTitle>{t.overview.matrixTitle}</CardTitle>
            <CardDescription>{t.overview.matrixSubtitle}</CardDescription>
          </div>
          <Tabs
            value={filterCat}
            onValueChange={(v) => setFilterCat(v as "all" | AssetCategory)}
          >
            <TabsList>
              <TabsTrigger value="all">{t.tabs.all}</TabsTrigger>
              <TabsTrigger value="dollar">{t.tabs.dollar}</TabsTrigger>
              <TabsTrigger value="gold">{t.tabs.gold}</TabsTrigger>
              <TabsTrigger value="coin">{t.tabs.coin}</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className="px-2 sm:px-5">
          <AssetTable
            assets={tableAssets}
            selectedId={selectedId}
            onSelectAsset={(id) => {
              setSelectedId(id);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
