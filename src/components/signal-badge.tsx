"use client";

import { Badge } from "@/components/ui/badge";
import { useAppContext } from "@/components/providers";
import type { TechnicalSignal } from "@/lib/types";

export function SignalBadge({ signal }: { signal: TechnicalSignal }) {
  const { t } = useAppContext();
  const label = t.signals[signal];

  if (signal === "Strong Buy" || signal === "Buy") {
    return <Badge variant="bull">{label}</Badge>;
  }
  if (signal === "Strong Sell" || signal === "Sell") {
    return <Badge variant="bear">{label}</Badge>;
  }
  return <Badge variant="neutral">{label}</Badge>;
}
