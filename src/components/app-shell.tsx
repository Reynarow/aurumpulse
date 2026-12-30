"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Activity,
  Coins,
  DollarSign,
  Download,
  Gem,
  Languages,
  LayoutDashboard,
  Moon,
  RefreshCw,
  Sun,
  WifiOff,
} from "lucide-react";
import { useAppContext } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { TickerBar } from "@/components/ticker-bar";
import { cn } from "@/lib/utils";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const {
    snapshot,
    isRefreshing,
    isOffline,
    canInstall,
    refresh,
    promptInstall,
    locale,
    toggleLocale,
    t,
  } = useAppContext();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const navItems = [
    { href: "/", label: t.nav.overview, shortLabel: t.nav.overviewShort, icon: LayoutDashboard },
    { href: "/dollar", label: t.nav.dollar, shortLabel: t.nav.dollarShort, icon: DollarSign },
    { href: "/gold", label: t.nav.gold, shortLabel: t.nav.goldShort, icon: Gem },
    { href: "/coins", label: t.nav.coins, shortLabel: t.nav.coinsShort, icon: Coins },
  ];

  const feedLabel = isOffline
    ? t.status.offline
    : snapshot.source === "live"
      ? t.status.live
      : snapshot.source === "hybrid"
        ? t.status.hybrid
        : t.status.snapshot;

  const updatedLabel = React.useMemo(() => {
    try {
      return new Date(snapshot.updatedAt).toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    } catch {
      return "--:--:--";
    }
  }, [snapshot.updatedAt]);

  return (
    <div className="min-h-screen flex bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-60 shrink-0 flex-col border-e border-border bg-card/60 backdrop-blur-md sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-5 h-16 border-b border-border">
          <img
            src="/icons/icon-192x192.png"
            alt="AurumPulse logo"
            className="h-8 w-8 rounded-lg object-cover ring-1 ring-border shrink-0"
          />
          <div className="leading-tight min-w-0">
            <div className="font-semibold text-sm tracking-tight text-foreground">
              AurumPulse
            </div>
            <div className="text-[10px] font-medium text-muted-foreground truncate">
              {t.brandSubtitle}
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1">
          <div className="px-2.5 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
            {t.nav.markets}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/12 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border space-y-3">
          <div className="rounded-lg bg-muted/60 border border-border/70 p-3 space-y-1.5">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground font-medium">
                {t.status.feedMode}
              </span>
              <span
                className={cn(
                  "font-semibold text-[10px]",
                  isOffline
                    ? "text-bear"
                    : snapshot.source === "live"
                      ? "text-bull"
                      : "text-gold"
                )}
              >
                {feedLabel}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-muted-foreground">{t.status.lastSync}</span>
              <span dir="ltr" className="font-mono text-foreground tabular-nums">
                {mounted ? updatedLabel : "--:--:--"}
              </span>
            </div>
          </div>

          {canInstall && (
            <Button
              onClick={promptInstall}
              className="w-full h-8 text-xs"
              variant="default"
            >
              <Download className="h-3.5 w-3.5" />
              {t.status.installApp}
            </Button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 border-b border-border bg-card/85 backdrop-blur-md flex items-center justify-between px-4 lg:px-6 gap-3">
          <div className="flex items-center gap-2.5 lg:hidden">
            <img
              src="/icons/icon-192x192.png"
              alt="AurumPulse logo"
              className="h-7 w-7 rounded-md object-cover ring-1 ring-border"
            />
            <span className="font-semibold text-sm tracking-tight">
              AurumPulse
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-xs text-muted-foreground">
            <Activity className="h-3.5 w-3.5 text-primary" />
            <span>{t.headerTagline}</span>
          </div>

          <div className="flex items-center gap-2">
            {isOffline && (
              <span className="inline-flex items-center gap-1 rounded-md border border-bear/30 bg-bear/10 px-2 py-1 text-[11px] font-medium text-bear">
                <WifiOff className="h-3 w-3" />
                {t.status.offlineCache}
              </span>
            )}

            {canInstall && (
              <Button
                onClick={promptInstall}
                size="sm"
                variant="outline"
                className="lg:hidden h-8 text-xs"
              >
                <Download className="h-3.5 w-3.5" />
                {t.status.install}
              </Button>
            )}

            <Button
              id="lang-toggle-btn"
              variant="outline"
              size="sm"
              onClick={toggleLocale}
              aria-label={t.status.toggleLang}
              className="h-8 px-2.5 text-xs font-medium gap-1.5"
            >
              <Languages className="h-3.5 w-3.5 text-primary" />
              <span>{locale === "en" ? "فا" : "EN"}</span>
            </Button>

            <Button
              id="refresh-markets-btn"
              variant="outline"
              size="sm"
              onClick={refresh}
              disabled={isRefreshing}
              className="h-8 text-xs gap-1.5"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")}
              />
              <span className="hidden sm:inline">{t.status.refresh}</span>
            </Button>

            <Button
              id="theme-toggle-btn"
              variant="outline"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={t.status.toggleTheme}
              className="h-8 w-8"
            >
              {mounted && theme === "light" ? (
                <Moon className="h-3.5 w-3.5" />
              ) : (
                <Sun className="h-3.5 w-3.5" />
              )}
            </Button>
          </div>
        </header>

        {/* Live Scrolling Ticker Strip */}
        <TickerBar />

        {/* Page Content */}
        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 py-5 lg:px-6 lg:py-6 pb-24 lg:pb-10">
          {children}
        </main>

        {/* Subtle Footer */}
        <footer className="hidden lg:flex items-center justify-between px-6 py-4 border-t border-border text-[11px] text-muted-foreground gap-4">
          <span>{t.footer.left}</span>
          <span>{t.footer.right}</span>
        </footer>
      </div>

      {/* Mobile Bottom PWA Navigation */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 border-t border-border bg-card/95 backdrop-blur-md grid grid-cols-4 px-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 text-[10px] font-medium transition-colors",
                active ? "text-primary" : "text-muted-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{item.shortLabel}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
