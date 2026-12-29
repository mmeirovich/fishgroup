"use client";

import React, { useCallback, useId, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Archive,
  Check,
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MessageCircle,
  Plus,
  RotateCcw,
  Trash2,
  Users,
} from "lucide-react";
import {
  BagWithSummary,
  formatIls,
  OrderShare,
  sanitizePhoneForWhatsApp,
} from "@/lib/pricing";
import { buildWhatsAppSummary } from "@/lib/whatsapp";
import { useLanguage } from "@/components/LanguageProvider";
import { Navbar } from "@/components/Navbar";
import { BagVisualHeader } from "@/components/BagVisualHeader";
import { BagFormModal } from "@/components/BagFormModal";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { AboutFooter } from "@/components/AboutFooter";

type SellerTab = "active" | "full" | "sold";

interface SellerDashboardProps {
  initialAuthenticated: boolean;
  initialBags: BagWithSummary[];
}

export function SellerDashboard({
  initialAuthenticated,
  initialBags,
}: SellerDashboardProps) {
  const { locale, intlLocale, t } = useLanguage();
  const pinInputId = useId();

  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const [bags, setBags] = useState<BagWithSummary[]>(initialBags);
  const [activeTab, setActiveTab] = useState<SellerTab>("active");
  const [toast, setToast] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBag, setEditingBag] = useState<BagWithSummary | null>(null);

  const [confirmSoldBag, setConfirmSoldBag] = useState<BagWithSummary | null>(null);
  const [confirmDeleteBag, setConfirmDeleteBag] = useState<BagWithSummary | null>(null);
  const [confirmRemoveOrder, setConfirmRemoveOrder] = useState<{
    bag: BagWithSummary;
    order: OrderShare;
  } | null>(null);
  const [actionBusy, setActionBusy] = useState(false);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((current) => (current === message ? null : current));
    }, 4500);
  }, []);

  const loadAllBags = useCallback(async () => {
    const res = await fetch("/api/bags?includeSold=1", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.bags)) setBags(data.bags);
    }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    try {
      const res = await fetch("/api/seller/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: pin }),
      });
      if (!res.ok) {
        setLoginError(t("sellerInvalidPin"));
        return;
      }
      setAuthenticated(true);
      setPin("");
      await loadAllBags();
    } catch {
      setLoginError(t("errGeneric"));
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/seller/logout", { method: "POST" });
    setAuthenticated(false);
    setBags([]);
  };

  const activeBags = useMemo(
    () => bags.filter((b) => b.status === "OPEN"),
    [bags]
  );
  const fullBags = useMemo(
    () => bags.filter((b) => b.status === "OPEN" && b.isFull),
    [bags]
  );
  const soldBags = useMemo(
    () => bags.filter((b) => b.status === "SOLD"),
    [bags]
  );

  const displayedBags =
    activeTab === "active"
      ? activeBags
      : activeTab === "full"
        ? fullBags
        : soldBags;

  const handleBagSaved = (savedBag: BagWithSummary, isEdit: boolean) => {
    setBags((prev) => {
      if (isEdit) {
        return prev.map((b) => (b.id === savedBag.id ? savedBag : b));
      }
      return [savedBag, ...prev];
    });
    setFormOpen(false);
    setEditingBag(null);
    showToast(
      isEdit
        ? t("bagUpdatedToast", { title: savedBag.title })
        : t("bagCreatedToast", { title: savedBag.title })
    );
  };

  const handleConfirmMarkSold = async () => {
    if (!confirmSoldBag) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/bags/${confirmSoldBag.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "SOLD" }),
      });
      if (res.ok) {
        const data = await res.json();
        setBags((prev) =>
          prev.map((b) => (b.id === data.bag.id ? data.bag : b))
        );
        showToast(t("bagMarkedSoldToast", { title: confirmSoldBag.title }));
        setConfirmSoldBag(null);
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleReopenBag = async (bag: BagWithSummary) => {
    const res = await fetch(`/api/bags/${bag.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "OPEN" }),
    });
    if (res.ok) {
      const data = await res.json();
      setBags((prev) =>
        prev.map((b) => (b.id === data.bag.id ? data.bag : b))
      );
      showToast(t("bagReopenedToast", { title: bag.title }));
    }
  };

  const handleConfirmDeleteBag = async () => {
    if (!confirmDeleteBag) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/bags/${confirmDeleteBag.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setBags((prev) => prev.filter((b) => b.id !== confirmDeleteBag.id));
        showToast(t("bagDeletedToast", { title: confirmDeleteBag.title }));
        setConfirmDeleteBag(null);
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmRemoveOrder = async () => {
    if (!confirmRemoveOrder) return;
    setActionBusy(true);
    try {
      const res = await fetch(`/api/orders/${confirmRemoveOrder.order.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.bag) {
          setBags((prev) =>
            prev.map((b) => (b.id === data.bag.id ? data.bag : b))
          );
        }
        showToast(t("orderRemovedToast"));
        setConfirmRemoveOrder(null);
      }
    } finally {
      setActionBusy(false);
    }
  };

  const handleCopySummary = async (bag: BagWithSummary) => {
    const summary = buildWhatsAppSummary(bag, locale);
    try {
      await navigator.clipboard.writeText(summary);
    } catch {
      const area = document.createElement("textarea");
      area.value = summary;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
    }
    setCopiedId(bag.id);
    window.setTimeout(() => {
      setCopiedId((cur) => (cur === bag.id ? null : cur));
    }, 2400);
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat(intlLocale, {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(iso));

  if (!authenticated) {
    return (
      <div className="min-h-dvh flex flex-col">
        <Navbar />
        <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-12">
          <div className="rounded-3xl border border-slate-200/90 bg-white p-7 shadow-sm">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-700">
              <Lock className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
              {t("sellerLoginTitle")}
            </h1>
            <p className="mt-1.5 text-sm text-slate-600">
              {t("sellerLoginSubtitle")}
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              {loginError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{loginError}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor={pinInputId}
                  className="block text-sm font-semibold text-slate-800"
                >
                  {t("sellerPinLabel")}
                </label>
                <div className="relative">
                  <input
                    id={pinInputId}
                    name="password"
                    type={showPin ? "text" : "password"}
                    autoComplete="current-password"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    autoFocus
                    required
                    placeholder={t("sellerPinPlaceholder")}
                    value={pin}
                    onChange={(e) => setPin(e.target.value)}
                    className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white ps-4 pe-12 py-2.5 text-base font-semibold text-slate-900 shadow-2xs transition focus:border-cyan-600"
                  />
                  <button
                    type="button"
                    aria-pressed={showPin}
                    aria-label={showPin ? t("sellerPinHide") : t("sellerPinShow")}
                    onClick={() => setShowPin((v) => !v)}
                    className="absolute end-1.5 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                  >
                    {showPin ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-500">{t("sellerPinHint")}</p>
              </div>

              <button
                type="submit"
                disabled={loginBusy || !pin.trim()}
                className="min-h-[48px] w-full rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-cyan-900/20 transition hover:bg-cyan-800 disabled:opacity-60 cursor-pointer"
              >
                {loginBusy ? t("submittingBtn") : t("sellerLoginBtn")}
              </button>
            </form>
          </div>
        </main>
        <AboutFooter />
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex flex-col">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
        {/* Seller Header */}
        <section className="flex flex-col gap-4 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              {t("sellerTitle")}
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
              {t("sellerSubtitle")}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditingBag(null);
                setFormOpen(true);
              }}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-cyan-900/20 transition hover:bg-cyan-800 cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>{t("newBagBtn")}</span>
            </button>
            <Link
              href="/"
              className="inline-flex min-h-[48px] items-center rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              {t("backToStoreBtn")}
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              <span>{t("sellerLogoutBtn")}</span>
            </button>
          </div>
        </section>

        {/* Status Toast */}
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

        {/* Tabs */}
        <div
          role="tablist"
          aria-label="Bag status tabs"
          className="mt-5 flex flex-wrap gap-2"
        >
          {(
            [
              {
                id: "active" as const,
                label: t("sellerTabActive", { count: activeBags.length }),
              },
              {
                id: "full" as const,
                label: t("sellerTabFull", { count: fullBags.length }),
              },
              {
                id: "sold" as const,
                label: t("sellerTabSold", { count: soldBags.length }),
              },
            ]
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] rounded-xl px-4 py-2 text-sm font-bold transition cursor-pointer ${
                  active
                    ? tab.id === "full"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "bg-slate-900 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Seller Bag List */}
        {displayedBags.length === 0 ? (
          <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white/80 px-6 py-14 text-center">
            <Archive className="h-10 w-10 text-slate-400" aria-hidden="true" />
            <p className="mt-3 text-base font-bold text-slate-800">
              {t("emptyTitle")}
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {displayedBags.map((bag) => {
              const isSold = bag.status === "SOLD";
              const badge = isSold ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900/90 px-3 py-1 text-xs font-bold text-white">
                  {t("badgeSold")}
                </span>
              ) : bag.isFull ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t("badgeFull")}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-cyan-900 shadow-sm">
                  {t("badgeOpen")} ({bag.percentFilled}%)
                </span>
              );

              return (
                <article
                  key={bag.id}
                  className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs ${
                    isSold
                      ? "border-slate-200 opacity-90"
                      : bag.isFull
                        ? "border-emerald-300 ring-1 ring-emerald-200"
                        : "border-slate-200/90"
                  }`}
                >
                  <BagVisualHeader
                    title={bag.title}
                    imageUrl={bag.imageUrl}
                    badge={badge}
                  />

                  <div className="flex flex-1 flex-col gap-4 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-extrabold text-slate-900">
                          {bag.title}
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {isSold && bag.soldAt
                            ? t("soldOn", { date: formatDate(bag.soldAt) })
                            : t("postedOn", { date: formatDate(bag.createdAt) })}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingBag(bag);
                            setFormOpen(true);
                          }}
                          aria-label={`${t("editBagBtn")}: ${bag.title}`}
                          title={t("editBagBtn")}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteBag(bag)}
                          aria-label={`${t("deleteBagBtn")}: ${bag.title}`}
                          title={t("deleteBagBtn")}
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {bag.description && (
                      <p className="text-sm text-slate-600">{bag.description}</p>
                    )}

                    {/* Bag Numbers */}
                    <dl className="grid grid-cols-3 gap-2 rounded-xl border border-slate-200/70 bg-slate-50 p-3">
                      <div>
                        <dt className="text-[11px] font-semibold uppercase text-slate-500">
                          {t("bagTotalFish")}
                        </dt>
                        <dd className="mt-0.5 text-base font-extrabold text-slate-900">
                          {bag.orderedQuantity} / {bag.totalQuantity}
                        </dd>
                      </div>
                      <div className="border-s border-slate-200 ps-2.5">
                        <dt className="text-[11px] font-semibold uppercase text-slate-500">
                          {t("bagTotalPrice")}
                        </dt>
                        <dd className="mt-0.5 text-base font-extrabold text-slate-900">
                          {formatIls(bag.totalPriceIls, intlLocale)}
                        </dd>
                      </div>
                      <div className="border-s border-slate-200 ps-2.5">
                        <dt className="text-[11px] font-semibold uppercase text-slate-500">
                          {t("bagPricePerFish")}
                        </dt>
                        <dd className="mt-0.5 text-base font-extrabold text-cyan-800">
                          {formatIls(bag.unitPriceIls, intlLocale)}
                        </dd>
                      </div>
                    </dl>

                    {/* Progress bar */}
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${
                          isSold
                            ? "bg-slate-400"
                            : bag.isFull
                              ? "bg-emerald-500"
                              : "bg-cyan-600"
                        }`}
                        style={{ width: `${bag.percentFilled}%` }}
                      />
                    </div>

                    {/* Orders table with Remove action */}
                    <div className="flex-1 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
                      <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
                        <Users className="h-3.5 w-3.5 text-cyan-700" aria-hidden="true" />
                        {t("ordersSectionTitle", { count: bag.orders.length })}
                      </h3>

                      {bag.orders.length === 0 ? (
                        <p className="py-1.5 text-xs text-slate-500">
                          {t("noOrdersYet")}
                        </p>
                      ) : (
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-slate-200/80 text-[11px] font-semibold uppercase text-slate-500">
                                <th className="pb-1.5 text-start">{t("colBuyer")}</th>
                                <th className="pb-1.5 text-end">{t("colQty")}</th>
                                <th className="pb-1.5 text-end">{t("colShare")}</th>
                                <th className="pb-1.5 w-9" aria-label="Actions" />
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200/60">
                              {bag.orders.map((order) => {
                                const waPhone = sanitizePhoneForWhatsApp(
                                  order.customerPhone
                                );
                                return (
                                  <tr key={order.id} className="align-top">
                                    <td className="py-2 pe-2">
                                      <div className="flex items-center gap-1.5">
                                        <span className="font-semibold text-slate-900">
                                          {order.customerName}
                                        </span>
                                        {waPhone && (
                                          <a
                                            href={`https://wa.me/${waPhone}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            title={t("whatsappContact")}
                                            aria-label={`${t("whatsappContact")}: ${order.customerName}`}
                                            className="inline-flex h-6 w-6 items-center justify-center rounded-full text-emerald-700 hover:bg-emerald-100"
                                          >
                                            <MessageCircle
                                              className="h-3.5 w-3.5"
                                              aria-hidden="true"
                                            />
                                          </a>
                                        )}
                                      </div>
                                      <div className="text-[11px] text-slate-500" dir="ltr">
                                        {order.customerPhone}
                                      </div>
                                      {order.note && (
                                        <p className="mt-0.5 text-xs italic text-slate-500">
                                          {order.note}
                                        </p>
                                      )}
                                    </td>
                                    <td className="py-2 px-1 text-end font-semibold text-slate-800 whitespace-nowrap">
                                      {order.quantity}
                                    </td>
                                    <td className="py-2 ps-2 text-end font-bold text-cyan-900 whitespace-nowrap">
                                      {formatIls(order.shareIls, intlLocale)}
                                    </td>
                                    <td className="py-1.5 ps-2 text-end">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setConfirmRemoveOrder({ bag, order })
                                        }
                                        title={t("removeOrderBtn")}
                                        aria-label={`${t("removeOrderBtn")}: ${order.customerName}`}
                                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                      </button>
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>

                    {/* Seller Footer Actions */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCopySummary(bag)}
                        className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
                      >
                        {copiedId === bag.id ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                            <span>{t("copiedBtn")}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" aria-hidden="true" />
                            <span>{t("copyWhatsAppBtn")}</span>
                          </>
                        )}
                      </button>

                      {isSold ? (
                        <button
                          type="button"
                          onClick={() => handleReopenBag(bag)}
                          className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-xs font-bold text-white transition hover:bg-slate-900 cursor-pointer"
                        >
                          <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          <span>{t("reopenBagBtn")}</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmSoldBag(bag)}
                          className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 cursor-pointer"
                        >
                          <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                          <span>{t("markSoldBtn")}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <BagFormModal
        open={formOpen}
        editingBag={editingBag}
        onClose={() => {
          setFormOpen(false);
          setEditingBag(null);
        }}
        onSaved={handleBagSaved}
      />

      <ConfirmDialog
        open={Boolean(confirmSoldBag)}
        onClose={() => setConfirmSoldBag(null)}
        onConfirm={handleConfirmMarkSold}
        title={t("confirmMarkSoldTitle")}
        body={t("confirmMarkSoldBody", { title: confirmSoldBag?.title ?? "" })}
        confirmLabel={t("confirmYesSold")}
        variant="emerald"
        busy={actionBusy}
      />

      <ConfirmDialog
        open={Boolean(confirmDeleteBag)}
        onClose={() => setConfirmDeleteBag(null)}
        onConfirm={handleConfirmDeleteBag}
        title={t("confirmDeleteBagTitle")}
        body={t("confirmDeleteBagBody", {
          title: confirmDeleteBag?.title ?? "",
          count: confirmDeleteBag?.orders.length ?? 0,
        })}
        confirmLabel={t("confirmYesDelete")}
        variant="danger"
        busy={actionBusy}
      />

      <ConfirmDialog
        open={Boolean(confirmRemoveOrder)}
        onClose={() => setConfirmRemoveOrder(null)}
        onConfirm={handleConfirmRemoveOrder}
        title={t("confirmRemoveOrderTitle", {
          name: confirmRemoveOrder?.order.customerName ?? "",
        })}
        body={t("confirmRemoveOrderBody", {
          name: confirmRemoveOrder?.order.customerName ?? "",
          qty: confirmRemoveOrder?.order.quantity ?? 0,
          share: formatIls(
            confirmRemoveOrder?.order.shareIls ?? 0,
            intlLocale
          ),
        })}
        confirmLabel={t("confirmYesRemove")}
        variant="danger"
        busy={actionBusy}
      />

      <AboutFooter />
    </div>
  );
}
