"use client";

import * as React from "react";
import { ArrowLeftRight } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppContext } from "@/components/providers";
import { formatNumber } from "@/lib/utils";

interface UnitOption {
  id: string;
  label: string;
  usdPerUnit: number;
  decimals: number;
}

export function ConverterWidget({
  defaultFrom = "usd",
  defaultTo = "gold24k",
  title,
  description,
}: {
  defaultFrom?: string;
  defaultTo?: string;
  title?: string;
  description?: string;
}) {
  const { snapshot, t } = useAppContext();
  const [amount, setAmount] = React.useState("1000");
  const [fromId, setFromId] = React.useState(defaultFrom);
  const [toId, setToId] = React.useState(defaultTo);

  const options = React.useMemo<UnitOption[]>(() => {
    const getPrice = (id: string, fallback: number) =>
      snapshot.assets.find((a) => a.id === id)?.price ?? fallback;

    const eurUsd = getPrice("eurusd", 1.0842);
    const gbpUsd = getPrice("gbpusd", 1.2735);
    const usdJpy = getPrice("usdjpy", 151.64);
    const xauUsd = getPrice("xauusd", 2748.6);
    const gold24k = getPrice("gold24k", xauUsd / 31.1035);
    const btc = getPrice("btc", 96420.5);
    const eth = getPrice("eth", 3428.8);

    return [
      { id: "usd", label: "USD ($)", usdPerUnit: 1, decimals: 2 },
      { id: "eur", label: "EUR (€)", usdPerUnit: eurUsd, decimals: 2 },
      { id: "gbp", label: "GBP (£)", usdPerUnit: gbpUsd, decimals: 2 },
      { id: "jpy", label: "JPY (¥)", usdPerUnit: 1 / usdJpy, decimals: 0 },
      { id: "xauusd", label: "XAU (oz)", usdPerUnit: xauUsd, decimals: 4 },
      { id: "gold24k", label: "Gold 24K (g)", usdPerUnit: gold24k, decimals: 3 },
      { id: "gold18k", label: "Gold 18K (g)", usdPerUnit: gold24k * 0.75, decimals: 3 },
      { id: "btc", label: "BTC", usdPerUnit: btc, decimals: 6 },
      { id: "eth", label: "ETH", usdPerUnit: eth, decimals: 4 },
    ];
  }, [snapshot.assets]);

  const fromOpt = options.find((o) => o.id === fromId) ?? options[0];
  const toOpt = options.find((o) => o.id === toId) ?? options[5];
  const numericAmount = Number(amount) || 0;
  const converted = (numericAmount * fromOpt.usdPerUnit) / toOpt.usdPerUnit;

  const swap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title ?? t.converter.title}</CardTitle>
        <CardDescription>{description ?? t.converter.description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-[11px] font-medium text-muted-foreground">
            {t.converter.amount}
          </label>
          <Input
            dir="ltr"
            type="number"
            min="0"
            step="any"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="font-mono tabular-nums"
          />
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-muted-foreground">
              {t.converter.from}
            </label>
            <select
              dir="ltr"
              value={fromId}
              onChange={(e) => setFromId(e.target.value)}
              className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={swap}
            aria-label={t.converter.swap}
            className="h-9 w-9 shrink-0"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
          </Button>

          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-muted-foreground">
              {t.converter.to}
            </label>
            <select
              dir="ltr"
              value={toId}
              onChange={(e) => setToId(e.target.value)}
              className="flex h-9 w-full rounded-lg border border-input bg-background px-2.5 text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-lg bg-muted/60 border border-border/70 p-3.5 mt-1">
          <div className="text-[11px] text-muted-foreground">
            {t.converter.output}
          </div>
          <div
            dir="ltr"
            className="font-mono text-xl font-semibold tabular-nums mt-0.5 text-foreground"
          >
            {formatNumber(converted, toOpt.decimals)}{" "}
            <span className="text-xs font-medium text-muted-foreground">
              {toOpt.label.split(" ")[0]}
            </span>
          </div>
          <div dir="ltr" className="text-[10px] font-mono text-muted-foreground mt-1">
            1 {fromOpt.label.split(" ")[0]} ≈{" "}
            {formatNumber(fromOpt.usdPerUnit / toOpt.usdPerUnit, toOpt.decimals)}{" "}
            {toOpt.label.split(" ")[0]}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
