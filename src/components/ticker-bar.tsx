"use client";

import * as React from "react";
import { useAppContext } from "@/components/providers";
import { cn, formatNumber, formatPercent } from "@/lib/utils";

export function TickerBar() {
  const { snapshot } = useAppContext();
  const items = snapshot.assets.slice(0, 10);
  const doubled = [...items, ...items];

  return (
    <div
      dir="ltr"
      className="w-full border-b border-border bg-muted/35 overflow-hidden select-none"
    >
      <div className="flex items-center w-max animate-ticker py-1.5">
        {doubled.map((asset, idx) => {
          const up = asset.change24h >= 0;
          return (
            <div
              key={`${asset.id}-${idx}`}
              className="flex items-center gap-2 px-4 border-r border-border/60 text-xs whitespace-nowrap"
            >
              <span className="font-semibold tracking-tight text-foreground">
                {asset.symbol}
              </span>
              <span className="font-mono tabular-nums text-muted-foreground">
                {asset.prefix}
                {formatNumber(asset.price, asset.decimals)}
              </span>
              <span
                className={cn(
                  "font-mono tabular-nums text-[11px] font-medium",
                  up ? "text-bull" : "text-bear"
                )}
              >
                {formatPercent(asset.change24h)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
