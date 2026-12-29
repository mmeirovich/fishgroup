"use client";

import React, { useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  PlusCircle,
  Sparkles,
  Users,
} from "lucide-react";
import {
  BagWithSummary,
  formatIls,
  sanitizePhoneForWhatsApp,
} from "@/lib/pricing";
import { buildWhatsAppSummary } from "@/lib/whatsapp";
import { useLanguage } from "@/components/LanguageProvider";
import { BagVisualHeader } from "@/components/BagVisualHeader";

interface BagCardProps {
  bag: BagWithSummary;
  onClaimClick: (bag: BagWithSummary) => void;
}

export function BagCard({ bag, onClaimClick }: BagCardProps) {
  const { locale, intlLocale, t } = useLanguage();
  const [copied, setCopied] = useState(false);

  const isAlmostFull = !bag.isFull && bag.percentFilled >= 75;

  const badge = bag.isFull ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      {t("badgeFull")}
    </span>
  ) : isAlmostFull ? (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1 text-xs font-bold text-white shadow-sm">
      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      {t("badgeAlmostFull")}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-cyan-900 shadow-sm backdrop-blur-xs">
      <span className="h-2 w-2 rounded-full bg-cyan-500" aria-hidden="true" />
      {t("badgeOpen")}
    </span>
  );

  const handleCopyWhatsApp = async () => {
    const summary = buildWhatsAppSummary(bag, locale);
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Fallback for non-HTTPS contexts
      const area = document.createElement("textarea");
      area.value = summary;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs transition duration-200 hover:shadow-md ${
        bag.isFull
          ? "border-emerald-300 ring-1 ring-emerald-200/80"
          : "border-slate-200/90"
      }`}
    >
      <BagVisualHeader title={bag.title} imageUrl={bag.imageUrl} badge={badge} />

      <div className="flex flex-1 flex-col gap-4 p-5">
        {/* Title & Notes */}
        <div>
          <h2 className="text-lg font-extrabold tracking-tight text-slate-900 leading-snug">
            {bag.title}
          </h2>
          {bag.description && (
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              {bag.description}
            </p>
          )}
        </div>

        {/* Key Bag Economics */}
        <dl className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 border border-slate-200/60">
          <div>
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t("bagTotalFish")}
            </dt>
            <dd className="mt-0.5 text-base font-extrabold text-slate-900">
              {bag.totalQuantity}{" "}
              <span className="text-xs font-semibold text-slate-500">
                {t("fishUnit")}
              </span>
            </dd>
          </div>
          <div className="border-s border-slate-200 ps-2.5">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t("bagTotalPrice")}
            </dt>
            <dd className="mt-0.5 text-base font-extrabold text-slate-900">
              {formatIls(bag.totalPriceIls, intlLocale)}
            </dd>
          </div>
          <div className="border-s border-slate-200 ps-2.5">
            <dt className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {t("bagPricePerFish")}
            </dt>
            <dd className="mt-0.5 text-base font-extrabold text-cyan-800">
              {formatIls(bag.unitPriceIls, intlLocale)}
            </dd>
          </div>
        </dl>

        {/* Fill Progress */}
        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <span className="font-bold text-slate-800">
              {t("claimedProgress", {
                ordered: bag.orderedQuantity,
                total: bag.totalQuantity,
              })}
            </span>
            <span
              className={`text-xs font-bold ${
                bag.isFull
                  ? "text-emerald-700"
                  : isAlmostFull
                    ? "text-amber-700"
                    : "text-cyan-700"
              }`}
            >
              {bag.isFull
                ? "100%"
                : t("remainingCount", { remaining: bag.remainingQuantity })}
            </span>
          </div>

          <div
            className="h-3 w-full overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200/80"
            role="progressbar"
            aria-valuenow={bag.orderedQuantity}
            aria-valuemin={0}
            aria-valuemax={bag.totalQuantity}
            aria-label={t("claimedProgress", {
              ordered: bag.orderedQuantity,
              total: bag.totalQuantity,
            })}
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                bag.isFull
                  ? "bg-gradient-to-r from-emerald-500 to-teal-500"
                  : isAlmostFull
                    ? "bg-gradient-to-r from-amber-500 to-orange-500"
                    : "bg-gradient-to-r from-cyan-600 to-teal-500"
              }`}
              style={{ width: `${bag.percentFilled}%` }}
            />
          </div>

          {bag.isFull ? (
            <p className="rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 border border-emerald-200/70">
              {t("bagFilledNotice")}
            </p>
          ) : bag.minOrderQty > 1 ? (
            <p className="text-xs text-slate-500">
              {t("minOrderHint", {
                min: Math.min(bag.minOrderQty, bag.remainingQuantity),
              })}
            </p>
          ) : null}
        </div>

        {/* Group Orders Breakdown */}
        <div className="flex-1 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
              <Users className="h-3.5 w-3.5 text-cyan-700" aria-hidden="true" />
              {t("ordersSectionTitle", { count: bag.orders.length })}
            </h3>
          </div>

          {bag.orders.length === 0 ? (
            <p className="py-2 text-xs text-slate-500">{t("noOrdersYet")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                    <th className="pb-1.5 text-start">{t("colBuyer")}</th>
                    <th className="pb-1.5 text-end">{t("colQty")}</th>
                    <th className="pb-1.5 text-end">{t("colShare")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/60">
                  {bag.orders.map((order) => {
                    const waPhone = sanitizePhoneForWhatsApp(order.customerPhone);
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
                                title={`${t("whatsappContact")} (${order.customerPhone})`}
                                aria-label={`${t("whatsappContact")}: ${order.customerName}`}
                                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-emerald-700 transition hover:bg-emerald-100"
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
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {bag.isFull ? (
            <button
              type="button"
              onClick={handleCopyWhatsApp}
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-emerald-900/15 transition hover:bg-emerald-700 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{t("copiedBtn")}</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>{t("copyWhatsAppBtn")}</span>
                </>
              )}
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onClaimClick(bag)}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-cyan-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm shadow-cyan-900/15 transition hover:bg-cyan-800 cursor-pointer"
              >
                <PlusCircle className="h-4 w-4" aria-hidden="true" />
                <span>{t("claimFishBtn")}</span>
              </button>
              {bag.orders.length > 0 && (
                <button
                  type="button"
                  onClick={handleCopyWhatsApp}
                  title={t("copyWhatsAppBtn")}
                  aria-label={t("copyWhatsAppBtn")}
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      <span>{t("copiedBtn")}</span>
                    </>
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
}
