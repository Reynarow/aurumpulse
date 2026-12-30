"use client";

import * as React from "react";
import { Sparkline } from "@/components/sparkline";
import { SignalBadge } from "@/components/signal-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAppContext } from "@/components/providers";
import type { MarketAsset } from "@/lib/types";
import { cn, formatNumber, formatPercent } from "@/lib/utils";

interface AssetTableProps {
  assets: MarketAsset[];
  selectedId?: string;
  onSelectAsset?: (id: string) => void;
  showMarketCap?: boolean;
}

export function AssetTable({
  assets,
  selectedId,
  onSelectAsset,
  showMarketCap = false,
}: AssetTableProps) {
  const { t, getAssetName } = useAppContext();

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="text-start">{t.table.asset}</TableHead>
          <TableHead className="text-end">{t.table.spotPrice}</TableHead>
          <TableHead className="text-end">{t.table.change24h}</TableHead>
          <TableHead className="text-end hidden sm:table-cell">
            {t.table.change7d}
          </TableHead>
          {showMarketCap && (
            <TableHead className="text-end hidden md:table-cell">
              {t.table.marketCap}
            </TableHead>
          )}
          <TableHead className="text-end hidden md:table-cell">
            {t.table.rsi}
          </TableHead>
          <TableHead className="hidden lg:table-cell text-center">
            {t.table.trend7d}
          </TableHead>
          <TableHead className="text-end">{t.table.signal}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {assets.map((asset) => {
          const up24 = asset.change24h >= 0;
          const up7 = asset.change7d >= 0;
          const selected = selectedId === asset.id;

          return (
            <TableRow
              key={asset.id}
              onClick={() => onSelectAsset?.(asset.id)}
              className={cn(
                onSelectAsset && "cursor-pointer",
                selected && "bg-primary/8 hover:bg-primary/10"
              )}
            >
              <TableCell className="text-start">
                <div className="flex flex-col">
                  <span dir="ltr" className="font-semibold text-xs text-foreground w-fit">
                    {asset.symbol}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {getAssetName(asset.id, asset.name)}
                  </span>
                </div>
              </TableCell>
              <TableCell className="text-end font-mono text-xs font-medium tabular-nums">
                <span dir="ltr" className="inline-block">
                  {asset.prefix}
                  {formatNumber(asset.price, asset.decimals)}
                </span>
              </TableCell>
              <TableCell
                className={cn(
                  "text-end font-mono text-xs font-medium tabular-nums",
                  up24 ? "text-bull" : "text-bear"
                )}
              >
                <span dir="ltr" className="inline-block">
                  {formatPercent(asset.change24h)}
                </span>
              </TableCell>
              <TableCell
                className={cn(
                  "text-end font-mono text-xs tabular-nums hidden sm:table-cell",
                  up7 ? "text-bull" : "text-bear"
                )}
              >
                <span dir="ltr" className="inline-block">
                  {formatPercent(asset.change7d)}
                </span>
              </TableCell>
              {showMarketCap && (
                <TableCell className="text-end font-mono text-xs text-muted-foreground tabular-nums hidden md:table-cell">
                  <span dir="ltr" className="inline-block">
                    {asset.marketCap
                      ? `$${(asset.marketCap / 1e9).toFixed(1)}B`
                      : "—"}
                  </span>
                </TableCell>
              )}
              <TableCell className="text-end font-mono text-xs tabular-nums hidden md:table-cell">
                <span
                  dir="ltr"
                  className={cn(
                    "inline-block",
                    asset.rsi14 >= 70
                      ? "text-bear"
                      : asset.rsi14 <= 30
                        ? "text-bull"
                        : "text-foreground"
                  )}
                >
                  {asset.rsi14.toFixed(1)}
                </span>
              </TableCell>
              <TableCell className="hidden lg:table-cell w-28" dir="ltr">
                <Sparkline
                  data={asset.sparkline}
                  positive={up7}
                  height={28}
                  id={`tbl-${asset.id}`}
                />
              </TableCell>
              <TableCell className="text-end">
                <SignalBadge signal={asset.signal} />
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
