"use client";

import * as React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Sparkline } from "@/components/sparkline";
import { SignalBadge } from "@/components/signal-badge";
import { useAppContext } from "@/components/providers";
import type { MarketAsset } from "@/lib/types";
import { cn, formatNumber, formatPercent } from "@/lib/utils";

interface KpiCardProps {
  asset: MarketAsset;
  selected?: boolean;
  onSelect?: () => void;
}

export function KpiCard({ asset, selected, onSelect }: KpiCardProps) {
  const { getAssetName } = useAppContext();
  const positive = asset.change24h >= 0;
  const rangeSpan = asset.high24h - asset.low24h || 1;
  const posPct = Math.max(
    4,
    Math.min(96, ((asset.price - asset.low24h) / rangeSpan) * 100)
  );

  const categoryDot =
    asset.category === "gold"
      ? "bg-gold"
      : asset.category === "dollar"
        ? "bg-fx"
        : "bg-coin";

  return (
    <Card
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (onSelect && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onSelect();
        }
      }}
      className={cn(
        "p-4 flex flex-col gap-3 transition-all duration-150",
        onSelect && "cursor-pointer hover:bg-accent/40",
        selected && "ring-1 ring-primary/60 bg-card"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={cn("h-2 w-2 rounded-full shrink-0", categoryDot)} />
            <span
              dir="ltr"
              className="text-xs font-semibold tracking-tight text-foreground truncate"
            >
              {asset.symbol}
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground truncate mt-0.5">
            {getAssetName(asset.id, asset.name)}
          </p>
        </div>
        <SignalBadge signal={asset.signal} />
      </div>

      <div className="flex items-end justify-between gap-2 min-w-0" dir="ltr">
        <div className="min-w-0 text-left">
          <div className="font-mono text-lg xl:text-xl font-semibold tracking-tight tabular-nums leading-none truncate">
            {asset.prefix}
            {formatNumber(asset.price, asset.decimals)}
          </div>
          <div
            className={cn(
              "inline-flex items-center gap-0.5 font-mono text-xs font-medium mt-1.5 tabular-nums",
              positive ? "text-bull" : "text-bear"
            )}
          >
            {positive ? (
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
            ) : (
              <ArrowDownRight className="h-3.5 w-3.5 shrink-0" />
            )}
            {formatPercent(asset.change24h)}
          </div>
        </div>
        <div className="w-16 xl:w-[70px] shrink-0 overflow-hidden">
          <Sparkline
            data={asset.sparkline}
            positive={positive}
            height={36}
            id={`kpi-${asset.id}`}
          />
        </div>
      </div>

      {/* 24h Range Bar */}
      <div className="space-y-1 pt-0.5" dir="ltr">
        <div className="h-1 w-full rounded-full bg-muted relative">
          <div
            className={cn(
              "h-2 w-2 rounded-full absolute top-1/2 -translate-y-1/2 -translate-x-1/2 ring-2 ring-card",
              positive ? "bg-bull" : "bg-bear"
            )}
            style={{ left: `${posPct}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-2 text-[10px] font-mono text-muted-foreground tabular-nums">
          <span className="truncate">
            L{" "}
            {formatNumber(
              asset.low24h,
              asset.decimals > 2 ? 3 : asset.price >= 10000 ? 0 : asset.decimals
            )}
          </span>
          <span className="truncate text-right">
            H{" "}
            {formatNumber(
              asset.high24h,
              asset.decimals > 2 ? 3 : asset.price >= 10000 ? 0 : asset.decimals
            )}
          </span>
        </div>
      </div>
    </Card>
  );
}
