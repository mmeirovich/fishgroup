"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, RefreshCw, Search, Waves } from "lucide-react";
import { BagWithSummary } from "@/lib/pricing";
import { useLanguage } from "@/components/LanguageProvider";
import { Navbar } from "@/components/Navbar";
import { BagCard } from "@/components/BagCard";
import { ClaimFishModal } from "@/components/ClaimFishModal";
import { AboutFooter } from "@/components/AboutFooter";

type FilterMode = "all" | "open" | "full";

export function CustomerStorefront({
  initialBags,
}: {
  initialBags: BagWithSummary[];
}) {
  const { t } = useLanguage();
  const [bags, setBags] = useState<BagWithSummary[]>(initialBags);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterMode>("all");
  const [selectedBag, setSelectedBag] = useState<BagWithSummary | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 4500);
  }, []);

  const fetchBags = useCallback(async (silent = false) => {
    if (!silent) setRefreshing(true);
    try {
      const res = await fetch("/api/bags", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.bags)) {
        setBags(data.bags);
      }
    } catch {
      // Ignore transient polling errors
    } finally {
      if (!silent) setRefreshing(false);
    }
  }, []);

  // Gentle auto-polling every 15s while tab is visible so group counts stay live
  useEffect(() => {
    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible" && !selectedBag) {
        fetchBags(true);
      }
    }, 15000);
    return () => window.clearInterval(interval);
  }, [fetchBags, selectedBag]);

  const stats = useMemo(() => {
    const openBags = bags.filter((b) => !b.isFull).length;
    const fullBags = bags.filter((b) => b.isFull).length;
    const fishRemaining = bags.reduce((sum, b) => sum + b.remainingQuantity, 0);
    return { openBags, fullBags, fishRemaining };
  }, [bags]);

  const filteredBags = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bags.filter((bag) => {
      if (filter === "open" && bag.isFull) return false;
      if (filter === "full" && !bag.isFull) return false;
      if (!q) return true;
      return (
        bag.title.toLowerCase().includes(q) ||
        (bag.description?.toLowerCase().includes(q) ?? false) ||
        bag.orders.some((o) => o.customerName.toLowerCase().includes(q))
      );
    });
  }, [bags, filter, searchQuery]);

  const handleClaimSuccess = (
    updatedBag: BagWithSummary,
    qty: number,
    shareFormatted: string
  ) => {
    setBags((prev) =>
      prev.map((item) => (item.id === updatedBag.id ? updatedBag : item))
    );
    setSelectedBag(null);
    showToast(
      t("claimSuccessToast", {
        qty,
        share: shareFormatted,
        title: updatedBag.title,
      })
    );
  };

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
        {/* Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-cyan-950 to-teal-900 px-6 py-8 text-white shadow-lg shadow-cyan-950/15 sm:px-9 sm:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -end-16 -top-16 h-64 w-64 rounded-full bg-cyan-400/15 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-20 start-1/3 h-56 w-56 rounded-full bg-orange-400/15 blur-3xl"
          />

          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="text-2xl font-extrabold tracking-tight sm:text-4xl leading-tight">
                {t("heroTitle")}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-cyan-100/90 sm:text-base">
                {t("heroSubtitle")}
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-xs">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-cyan-100/80">
                  {t("statOpenBags")}
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-white">
                  {stats.openBags}
                </dd>
              </div>
              <div className="rounded-2xl border border-emerald-300/25 bg-emerald-500/15 px-4 py-3 backdrop-blur-xs">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-emerald-100/90">
                  {t("statFullBags")}
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-emerald-200">
                  {stats.fullBags}
                </dd>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-xs">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-cyan-100/80">
                  {t("statFishAvailable")}
                </dt>
                <dd className="mt-1 text-2xl font-extrabold text-white">
                  {stats.fishRemaining}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {/* Live Status Toast */}
        <div aria-live="polite" className="mt-5 min-h-[1px]">
          {toast && (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-xs"
            >
              <CheckCircle2
                className="h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <span>{toast}</span>
            </div>
          )}
        </div>

        {/* Search & Filter Toolbar */}
        <search className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="bag-search" className="visually-hidden">
              {t("searchLabel")}
            </label>
            <Search
              className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="bag-search"
              type="search"
              name="q"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={t("searchPlaceholder")}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-[48px] w-full rounded-xl border border-slate-200 bg-white ps-10 pe-4 py-2 text-sm text-slate-900 shadow-2xs transition focus:border-cyan-600"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filter bags"
              className="flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-2xs"
            >
              {(
                [
                  { id: "all", label: t("filterAll") },
                  { id: "open", label: t("filterOpen") },
                  { id: "full", label: t("filterFull") },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(tab.id)}
                    className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                      active
                        ? "bg-cyan-700 text-white shadow-2xs"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => fetchBags(false)}
              disabled={refreshing}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:bg-slate-50 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{t("refreshButton")}</span>
            </button>
          </div>
        </search>

        {/* Bag Cards Grid */}
        {filteredBags.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/80 px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
              <Waves className="h-7 w-7" aria-hidden="true" />
            </span>
            <h2 className="mt-4 text-lg font-bold text-slate-900">
              {t("emptyTitle")}
            </h2>
            <p className="mt-1.5 max-w-md text-sm text-slate-600">
              {t("emptySubtitle")}
            </p>
            {(searchQuery || filter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setFilter("all");
                }}
                className="mt-5 min-h-[44px] rounded-xl bg-cyan-700 px-4 py-2 text-sm font-bold text-white transition hover:bg-cyan-800 cursor-pointer"
              >
                {t("clearFilters")}
              </button>
            )}
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBags.map((bag) => (
              <BagCard
                key={bag.id}
                bag={bag}
                onClaimClick={(b) => setSelectedBag(b)}
              />
            ))}
          </div>
        )}
      </main>

      <ClaimFishModal
        bag={selectedBag}
        onClose={() => setSelectedBag(null)}
        onSuccess={handleClaimSuccess}
      />

      <AboutFooter />
    </div>
  );
}
