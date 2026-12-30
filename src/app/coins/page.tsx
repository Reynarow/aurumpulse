"use client";

import * as React from "react";
import { Search } from "lucide-react";
import { useAppContext } from "@/components/providers";
import { KpiCard } from "@/components/kpi-card";
import { PriceAnalysisChart } from "@/components/price-analysis-chart";
import { AssetTable } from "@/components/asset-table";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CoinsPage() {
  const { snapshot, t, getAssetName } = useAppContext();
  const coins = snapshot.assets.filter((a) => a.category === "coin");
  const [selectedId, setSelectedId] = React.useState("btc");
  const [query, setQuery] = React.useState("");
  const [subFilter, setSubFilter] = React.useState("all");

  const selectedAsset =
    coins.find((c) => c.id === selectedId) ?? coins[0];

  const filtered = coins.filter((c) => {
    const q = query.toLowerCase();
    const localizedName = getAssetName(c.id, c.name).toLowerCase();
    const matchesQuery =
      c.name.toLowerCase().includes(q) ||
      localizedName.includes(q) ||
      c.symbol.toLowerCase().includes(q);
    const matchesCat =
      subFilter === "all" ||
      c.subCategory.toLowerCase() === subFilter.toLowerCase();
    return matchesQuery && matchesCat;
  });

  const totalCapB =
    coins.reduce((acc, c) => acc + (c.marketCap ?? 0), 0) / 1e9;
  const totalVolB =
    coins.reduce((acc, c) => acc + (c.volume24h ?? 0), 0) / 1e9;
  const bullishCount = coins.filter(
    (c) => c.signal === "Buy" || c.signal === "Strong Buy"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {t.coins.title}
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {t.coins.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums">
          <div className="rounded-lg border border-border bg-card px-3 py-1.5">
            <span className="text-muted-foreground me-1.5">{t.coins.cap}:</span>
            <span dir="ltr" className="font-mono font-semibold">
              ${(totalCapB / 1000).toFixed(2)}T
            </span>
          </div>
          <div className="rounded-lg border border-border bg-card px-3 py-1.5">
            <span className="text-muted-foreground me-1.5">{t.coins.vol24h}:</span>
            <span dir="ltr" className="font-mono font-semibold">
              ${totalVolB.toFixed(1)}B
            </span>
          </div>
          <div className="rounded-lg border border-border bg-card px-3 py-1.5">
            <span className="text-muted-foreground me-1.5">{t.coins.bullish}:</span>
            <span dir="ltr" className="font-mono font-semibold text-bull">
              {bullishCount}/{coins.length}
            </span>
          </div>
        </div>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {coins.slice(0, 4).map((coin) => (
          <KpiCard
            key={coin.id}
            asset={coin}
            selected={selectedId === coin.id}
            onSelect={() => setSelectedId(coin.id)}
          />
        ))}
      </section>

      <PriceAnalysisChart asset={selectedAsset} />

      <Card>
        <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <CardTitle>{t.coins.screenerTitle}</CardTitle>
            <CardDescription>{t.coins.screenerSubtitle}</CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative w-full sm:w-52">
              <Search className="h-3.5 w-3.5 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.coins.searchPlaceholder}
                className="ps-8 h-9 text-xs"
              />
            </div>
            <Tabs value={subFilter} onValueChange={setSubFilter}>
              <TabsList>
                <TabsTrigger value="all">{t.tabs.all}</TabsTrigger>
                <TabsTrigger value="Layer 1">{t.tabs.layer1}</TabsTrigger>
                <TabsTrigger value="Gold-Backed">{t.tabs.goldBacked}</TabsTrigger>
              </TabsList>
            </Tabs>
          </div>
        </CardHeader>
        <CardContent className="px-2 sm:px-5">
          <AssetTable
            assets={filtered}
            selectedId={selectedId}
            showMarketCap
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
