"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { Calculator, CheckCircle2, AlertCircle } from "lucide-react";
import { BagWithSummary, calculateShareIls, formatIls } from "@/lib/pricing";
import { useLanguage } from "@/components/LanguageProvider";
import { ModalDialog } from "@/components/ModalDialog";

const CUSTOMER_PREFS_KEY = "fishgroup_customer_info";

interface ClaimFishModalProps {
  bag: BagWithSummary | null;
  onClose: () => void;
  onSuccess: (updatedBag: BagWithSummary, qty: number, shareFormatted: string) => void;
}

export function ClaimFishModal({
  bag,
  onClose,
  onSuccess,
}: ClaimFishModalProps) {
  const { t, intlLocale } = useLanguage();
  const qtyId = useId();
  const nameId = useId();
  const phoneId = useId();
  const phoneHelpId = useId();
  const noteId = useId();

  const qtyRef = useRef<HTMLInputElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);

  const effectiveMin = bag ? Math.min(bag.minOrderQty, bag.remainingQuantity) : 1;
  const defaultQty = bag
    ? Math.min(bag.remainingQuantity, Math.max(effectiveMin, Math.min(20, bag.remainingQuantity)))
    : 1;

  const [quantityStr, setQuantityStr] = useState(String(defaultQty));
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    quantity?: string;
    name?: string;
    phone?: string;
  }>({});

  // Hydrate saved customer name/phone + reset quantity when a bag opens
  useEffect(() => {
    if (!bag) return;
    const min = Math.min(bag.minOrderQty, bag.remainingQuantity);
    const initial = Math.min(
      bag.remainingQuantity,
      Math.max(min, Math.min(20, bag.remainingQuantity))
    );
    setQuantityStr(String(initial));
    setNote("");
    setErrorMsg(null);
    setFieldErrors({});
    try {
      const saved = window.localStorage.getItem(CUSTOMER_PREFS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as { name?: string; phone?: string };
        if (parsed.name) setCustomerName(parsed.name);
        if (parsed.phone) setCustomerPhone(parsed.phone);
      }
    } catch {
      // Ignore storage errors
    }
  }, [bag]);

  if (!bag) {
    return (
      <ModalDialog open={false} onClose={onClose} title="">
        <div />
      </ModalDialog>
    );
  }

  const parsedQty = Number.parseInt(quantityStr, 10);
  const validNumericQty = Number.isFinite(parsedQty) && parsedQty > 0 ? parsedQty : 0;
  const estimatedShare = calculateShareIls(
    Math.min(validNumericQty, bag.remainingQuantity),
    bag.totalQuantity,
    bag.totalPriceIls
  );
  const shareFormatted = formatIls(estimatedShare, intlLocale);
  const unitPriceFormatted = formatIls(bag.unitPriceIls, intlLocale);

  // Build smart quick-pick presets that fit within [effectiveMin, remaining]
  const rawPresets = [5, 10, 20, 30, 50].filter(
    (n) => n >= effectiveMin && n < bag.remainingQuantity
  );
  const quickPicks = rawPresets.slice(0, 3);

  const validateFields = () => {
    const nextErrors: { quantity?: string; name?: string; phone?: string } = {};
    if (
      !Number.isInteger(parsedQty) ||
      parsedQty < effectiveMin ||
      parsedQty > bag.remainingQuantity
    ) {
      nextErrors.quantity = t("errQtyInvalid", {
        min: effectiveMin,
        max: bag.remainingQuantity,
      });
    }
    if (customerName.trim().length < 2) {
      nextErrors.name = t("errNameRequired");
    }
    if (customerPhone.trim().length < 6) {
      nextErrors.phone = t("errPhoneRequired");
    }
    return nextErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const errors = validateFields();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      if (errors.quantity) qtyRef.current?.focus();
      else if (errors.name) nameRef.current?.focus();
      else if (errors.phone) phoneRef.current?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/bags/${bag.id}/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          quantity: parsedQty,
          note: note.trim() || null,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        if (data.code === "BAG_FULL") setErrorMsg(t("errBagFull"));
        else if (data.code === "BAG_SOLD") setErrorMsg(t("errBagSold"));
        else if (data.code === "EXCEEDS_REMAINING")
          setErrorMsg(
            t("errExceedsRemaining", { remaining: data.meta?.remaining ?? 0 })
          );
        else if (data.code === "BELOW_MIN")
          setErrorMsg(
            t("errBelowMin", { min: data.meta?.minOrderQty ?? effectiveMin })
          );
        else setErrorMsg(data.error || t("errGeneric"));
        return;
      }

      try {
        window.localStorage.setItem(
          CUSTOMER_PREFS_KEY,
          JSON.stringify({
            name: customerName.trim(),
            phone: customerPhone.trim(),
          })
        );
      } catch {
        // Ignore storage error
      }

      const finalShare = formatIls(
        calculateShareIls(parsedQty, bag.totalQuantity, bag.totalPriceIls),
        intlLocale
      );
      onSuccess(data.bag, parsedQty, finalShare);
    } catch {
      setErrorMsg(t("errGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={Boolean(bag)}
      onClose={onClose}
      title={t("claimModalTitle", { title: bag.title })}
      subtitle={t("claimModalSubtitle", {
        remaining: bag.remainingQuantity,
        total: bag.totalQuantity,
        unitPrice: unitPriceFormatted,
      })}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Quantity field + Quick picks */}
        <div className="space-y-2">
          <label
            htmlFor={qtyId}
            className="block text-sm font-semibold text-slate-800"
          >
            {t("fieldQuantity")} <span aria-hidden="true" className="text-rose-600">*</span>
          </label>
          <input
            ref={qtyRef}
            id={qtyId}
            name="quantity"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            enterKeyHint="next"
            autoFocus
            required
            aria-invalid={fieldErrors.quantity ? "true" : undefined}
            value={quantityStr}
            onChange={(e) => {
              const cleaned = e.target.value.replace(/[^\d]/g, "");
              setQuantityStr(cleaned);
              if (fieldErrors.quantity) {
                setFieldErrors((prev) => ({ ...prev, quantity: undefined }));
              }
            }}
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-lg font-bold text-slate-900 shadow-2xs transition focus:border-cyan-600"
          />

          <div className="flex flex-wrap gap-2 pt-0.5">
            {quickPicks.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => {
                  setQuantityStr(String(preset));
                  setFieldErrors((prev) => ({ ...prev, quantity: undefined }));
                }}
                className={`min-h-[36px] rounded-lg border px-3 text-xs font-bold transition cursor-pointer ${
                  parsedQty === preset
                    ? "border-cyan-600 bg-cyan-50 text-cyan-800"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300 hover:bg-slate-100"
                }`}
              >
                {preset} {t("fishUnit")}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setQuantityStr(String(bag.remainingQuantity));
                setFieldErrors((prev) => ({ ...prev, quantity: undefined }));
              }}
              className={`min-h-[36px] rounded-lg border px-3 text-xs font-bold transition cursor-pointer ${
                parsedQty === bag.remainingQuantity
                  ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                  : "border-emerald-200 bg-emerald-50/50 text-emerald-800 hover:bg-emerald-50"
              }`}
            >
              {t("quickPickAll", { remaining: bag.remainingQuantity })}
            </button>
          </div>

          {fieldErrors.quantity && (
            <p className="text-xs font-medium text-rose-600" role="alert">
              {fieldErrors.quantity}
            </p>
          )}
        </div>

        {/* Live Share Preview */}
        <div className="flex items-center justify-between rounded-2xl border border-cyan-200/80 bg-gradient-to-br from-cyan-50 to-teal-50/70 px-4 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-700/10 text-cyan-800">
              <Calculator className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-cyan-900/75">
                {t("estimatedShareLabel")}
              </p>
              <p className="text-xs text-slate-600">
                {t("estimatedShareDetail", {
                  qty: Math.min(validNumericQty, bag.remainingQuantity),
                  unitPrice: unitPriceFormatted,
                })}
              </p>
            </div>
          </div>
          <p className="text-2xl font-extrabold tracking-tight text-cyan-900">
            {shareFormatted}
          </p>
        </div>

        {/* Customer Name */}
        <div className="space-y-1.5">
          <label
            htmlFor={nameId}
            className="block text-sm font-semibold text-slate-800"
          >
            {t("fieldYourName")} <span aria-hidden="true" className="text-rose-600">*</span>
          </label>
          <input
            ref={nameRef}
            id={nameId}
            name="customerName"
            type="text"
            autoComplete="name"
            enterKeyHint="next"
            required
            placeholder={t("fieldYourNamePlaceholder")}
            aria-invalid={fieldErrors.name ? "true" : undefined}
            value={customerName}
            onChange={(e) => {
              setCustomerName(e.target.value);
              if (fieldErrors.name) {
                setFieldErrors((prev) => ({ ...prev, name: undefined }));
              }
            }}
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-2xs transition focus:border-cyan-600"
          />
          {fieldErrors.name && (
            <p className="text-xs font-medium text-rose-600" role="alert">
              {fieldErrors.name}
            </p>
          )}
        </div>

        {/* Phone / WhatsApp */}
        <div className="space-y-1.5">
          <label
            htmlFor={phoneId}
            className="block text-sm font-semibold text-slate-800"
          >
            {t("fieldPhone")} <span aria-hidden="true" className="text-rose-600">*</span>
          </label>
          <input
            ref={phoneRef}
            id={phoneId}
            name="customerPhone"
            type="tel"
            autoComplete="tel"
            enterKeyHint="next"
            required
            dir="ltr"
            placeholder={t("fieldPhonePlaceholder")}
            aria-describedby={phoneHelpId}
            aria-invalid={fieldErrors.phone ? "true" : undefined}
            value={customerPhone}
            onChange={(e) => {
              setCustomerPhone(e.target.value);
              if (fieldErrors.phone) {
                setFieldErrors((prev) => ({ ...prev, phone: undefined }));
              }
            }}
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 text-start shadow-2xs transition focus:border-cyan-600"
          />
          <p id={phoneHelpId} className="text-xs text-slate-500">
            {t("fieldPhoneHelp")}
          </p>
          {fieldErrors.phone && (
            <p className="text-xs font-medium text-rose-600" role="alert">
              {fieldErrors.phone}
            </p>
          )}
        </div>

        {/* Optional Note */}
        <div className="space-y-1.5">
          <label
            htmlFor={noteId}
            className="block text-sm font-semibold text-slate-800"
          >
            {t("fieldNote")}
          </label>
          <input
            id={noteId}
            name="note"
            type="text"
            enterKeyHint="done"
            maxLength={240}
            placeholder={t("fieldNotePlaceholder")}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-2xs transition focus:border-cyan-600"
          />
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200/80 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            {t("cancelBtn")}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-cyan-900/20 transition hover:bg-cyan-800 disabled:opacity-60 cursor-pointer"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {submitting
                ? t("submittingBtn")
                : t("submitClaimBtn", { share: shareFormatted })}
            </span>
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
