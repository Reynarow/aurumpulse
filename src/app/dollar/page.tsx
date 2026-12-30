"use client";

import * as React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useAppContext } from "@/components/providers";
import { KpiCard } from "@/components/kpi-card";
import { PriceAnalysisChart } from "@/components/price-analysis-chart";
import { AssetTable } from "@/components/asset-table";
import { ConverterWidget } from "@/components/converter-widget";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export default function DollarPage() {
  const { snapshot, t, locale } = useAppContext();
  const dollarAssets = snapshot.assets.filter((a) => a.category === "dollar");
  const [selectedId, setSelectedId] = React.useState(dollarAssets[0]?.id ?? "dxy");
  const selectedAsset =
    dollarAssets.find((a) => a.id === selectedId) ?? dollarAssets[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          {t.dollar.title}
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {t.dollar.subtitle}
        </p>
      </div>

      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {dollarAssets.slice(0, 4).map((asset) => (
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
        <div className="space-y-5">
          <ConverterWidget
            defaultFrom="usd"
            defaultTo="eur"
            title={t.converter.fxTitle}
            description={t.converter.fxDescription}
          />
          <Card>
            <CardHeader>
              <CardTitle>{t.dollar.macroTitle}</CardTitle>
              <CardDescription>{t.dollar.macroSubtitle}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {snapshot.macroDrivers.map((d) => {
                const fa = locale === "fa" ? t.macroLabels[d.label] : undefined;
                return (
                  <div
                    key={d.label}
                    className="flex items-start justify-between gap-3 border-b border-border/60 pb-2.5 last:border-0 last:pb-0"
                  >
                    <div>
                      <div className="text-xs font-medium text-foreground">
                        {fa?.label ?? d.label}
                      </div>
                      <div className="text-[11px] text-muted-foreground">
                        {fa?.impact ?? d.impact}
                      </div>
                    </div>
                    <div className="text-end shrink-0" dir="ltr">
                      <div className="font-mono text-xs font-semibold tabular-nums">
                        {d.value}
                      </div>
                      <div
                        className={cn(
                          "inline-flex items-center gap-0.5 font-mono text-[11px]",
                          d.trend === "up"
                            ? "text-bull"
                            : d.trend === "down"
                              ? "text-bear"
                              : "text-muted-foreground"
                        )}
                      >
                        {d.trend === "up" ? (
                          <ArrowUpRight className="h-3 w-3" />
                        ) : d.trend === "down" ? (
                          <ArrowDownRight className="h-3 w-3" />
                        ) : (
                          <Minus className="h-3 w-3" />
                        )}
                        {d.delta}
                      </div>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>{t.dollar.allPairsTitle}</CardTitle>
          <CardDescription>{t.dollar.allPairsSubtitle}</CardDescription>
        </CardHeader>
        <CardContent className="px-2 sm:px-5">
          <AssetTable
            assets={dollarAssets}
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
