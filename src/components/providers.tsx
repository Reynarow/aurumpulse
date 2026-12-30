"use client";

import * as React from "react";
import { ThemeProvider } from "next-themes";
import type { MarketSnapshot } from "@/lib/types";
import { buildMarketSnapshot } from "@/lib/market-data";
import { TRANSLATIONS, type Locale } from "@/lib/i18n";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

interface AppContextValue {
  snapshot: MarketSnapshot;
  isRefreshing: boolean;
  isOffline: boolean;
  canInstall: boolean;
  refresh: () => Promise<void>;
  promptInstall: () => Promise<void>;
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (locale: Locale) => void;
  toggleLocale: () => void;
  t: (typeof TRANSLATIONS)[Locale];
  getAssetName: (id: string, fallback: string) => string;
}

const AppContext = React.createContext<AppContextValue | null>(null);

export function useAppContext() {
  const ctx = React.useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside Providers");
  }
  return ctx;
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = React.useState<MarketSnapshot>(() =>
    buildMarketSnapshot()
  );
  const [isRefreshing, setIsRefreshing] = React.useState(false);
  const [isOffline, setIsOffline] = React.useState(false);
  const [locale, setLocaleState] = React.useState<Locale>("en");
  const [deferredPrompt, setDeferredPrompt] =
    React.useState<BeforeInstallPromptEvent | null>(null);

  const setLocale = React.useCallback((next: Locale) => {
    setLocaleState(next);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("aurumpulse-locale", next);
      } catch {
        // ignore storage errors
      }
      document.documentElement.lang = next;
      document.documentElement.dir = next === "fa" ? "rtl" : "ltr";
    }
  }, []);

  const toggleLocale = React.useCallback(() => {
    setLocale(locale === "en" ? "fa" : "en");
  }, [locale, setLocale]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem("aurumpulse-locale");
      if (saved === "fa" || saved === "en") {
        setLocale(saved);
      } else {
        document.documentElement.lang = "en";
        document.documentElement.dir = "ltr";
      }
    } catch {
      // ignore
    }
  }, [setLocale]);

  const refresh = React.useCallback(async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/markets", { cache: "no-store" });
      if (res.ok) {
        const data: MarketSnapshot = await res.json();
        setSnapshot(data);
      }
    } catch {
      // Keep current cached/snapshot data smoothly when offline
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  React.useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 60_000);
    return () => clearInterval(interval);
  }, [refresh]);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    setIsOffline(!navigator.onLine);
    const handleOnline = () => {
      setIsOffline(false);
      refresh();
    };
    const handleOffline = () => setIsOffline(true);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore SW registration issues in restricted environments
      });
    }

    const handleInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handleInstallPrompt);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
    };
  }, [refresh]);

  const promptInstall = React.useCallback(async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  }, [deferredPrompt]);

  const getAssetName = React.useCallback(
    (id: string, fallback: string) => {
      if (locale === "fa") {
        return TRANSLATIONS.fa.assetNames[id] ?? fallback;
      }
      return fallback;
    },
    [locale]
  );

  const value = React.useMemo<AppContextValue>(
    () => ({
      snapshot,
      isRefreshing,
      isOffline,
      canInstall: Boolean(deferredPrompt),
      refresh,
      promptInstall,
      locale,
      dir: locale === "fa" ? "rtl" : "ltr",
      setLocale,
      toggleLocale,
      t: TRANSLATIONS[locale],
      getAssetName,
    }),
    [
      snapshot,
      isRefreshing,
      isOffline,
      deferredPrompt,
      refresh,
      promptInstall,
      locale,
      setLocale,
      toggleLocale,
      getAssetName,
    ]
  );

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem={false}
      disableTransitionOnChange
    >
      <AppContext.Provider value={value}>{children}</AppContext.Provider>
    </ThemeProvider>
  );
}
