"use client";

import * as React from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppContext } from "@/components/providers";
import type { MarketSnapshot } from "@/lib/types";
import { cn } from "@/lib/utils";

export function SentimentGauge({
  sentiment,
}: {
  sentiment: MarketSnapshot["sentiment"];
}) {
  const { t } = useAppContext();
  const clamped = Math.max(0, Math.min(100, sentiment.score));
  const radius = 78;
  const circumference = Math.PI * radius;
  const dashOffset = circumference * (1 - clamped / 100);

  const toneColor =
    clamped >= 60
      ? "var(--bull)"
      : clamped >= 42
        ? "var(--gold)"
        : "var(--bear)";

  const factors = [
    { label: t.sentiment.factors.momentum, value: sentiment.momentum },
    { label: t.sentiment.factors.safeHaven, value: sentiment.safeHavenDemand },
    { label: t.sentiment.factors.dollarStrength, value: sentiment.dollarStrength },
    { label: t.sentiment.factors.cryptoRisk, value: sentiment.cryptoRiskAppetite },
  ];

  return (
    <Card className="flex flex-col h-full">
      <CardHeader>
        <CardTitle>{t.sentiment.title}</CardTitle>
        <CardDescription>{t.sentiment.subtitle}</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-between gap-5">
        <div className="flex flex-col items-center justify-center pt-1" dir="ltr">
          <svg
            viewBox="0 0 200 116"
            className="w-full max-w-[230px] overflow-visible"
            aria-label={`Sentiment score ${clamped} out of 100`}
          >
            <path
              d="M 22 100 A 78 78 0 0 1 178 100"
              fill="none"
              stroke="var(--muted)"
              strokeWidth="14"
              strokeLinecap="round"
            />
            <path
              d="M 22 100 A 78 78 0 0 1 178 100"
              fill="none"
              stroke={toneColor}
              strokeWidth="14"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 0.7s ease" }}
            />
            <text
              x="100"
              y="84"
              textAnchor="middle"
              className="fill-foreground font-mono text-[32px] font-semibold"
            >
              {clamped}
            </text>
            <text
              x="100"
              y="105"
              textAnchor="middle"
              className="fill-muted-foreground text-[11px] font-medium"
            >
              {t.sentiment.labels[sentiment.label]}
            </text>
          </svg>
        </div>

        <div className="space-y-3">
          {factors.map((f) => (
            <div key={f.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground">{f.label}</span>
                <span dir="ltr" className="font-mono font-medium tabular-nums text-foreground">
                  {f.value}/100
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    f.value >= 65
                      ? "bg-bull"
                      : f.value >= 45
                        ? "bg-gold"
                        : "bg-bear"
                  )}
                  style={{ width: `${f.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
