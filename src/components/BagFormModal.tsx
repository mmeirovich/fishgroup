"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { AlertCircle, ImagePlus, Trash2 } from "lucide-react";
import { BagWithSummary, formatIls, roundIls } from "@/lib/pricing";
import { useLanguage } from "@/components/LanguageProvider";
import { ModalDialog } from "@/components/ModalDialog";

interface BagFormModalProps {
  open: boolean;
  editingBag: BagWithSummary | null;
  onClose: () => void;
  onSaved: (bag: BagWithSummary, isEdit: boolean) => void;
}

export function BagFormModal({
  open,
  editingBag,
  onClose,
  onSaved,
}: BagFormModalProps) {
  const { t, intlLocale } = useLanguage();
  const titleId = useId();
  const qtyId = useId();
  const priceId = useId();
  const minQtyId = useId();
  const descId = useId();
  const photoUrlId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState("");
  const [totalQuantity, setTotalQuantity] = useState("100");
  const [totalPriceIls, setTotalPriceIls] = useState("300");
  const [minOrderQty, setMinOrderQty] = useState("1");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    if (editingBag) {
      setTitle(editingBag.title);
      setTotalQuantity(String(editingBag.totalQuantity));
      setTotalPriceIls(String(editingBag.totalPriceIls));
      setMinOrderQty(String(editingBag.minOrderQty));
      setDescription(editingBag.description ?? "");
      setImageUrl(editingBag.imageUrl ?? "");
    } else {
      setTitle("");
      setTotalQuantity("150");
      setTotalPriceIls("450");
      setMinOrderQty("5");
      setDescription("");
      setImageUrl("");
    }
  }, [open, editingBag]);

  const parsedQty = Number.parseInt(totalQuantity, 10);
  const parsedPrice = Number.parseFloat(totalPriceIls);
  const calculatedUnitPrice =
    Number.isFinite(parsedQty) &&
    parsedQty > 0 &&
    Number.isFinite(parsedPrice) &&
    parsedPrice > 0
      ? roundIls(parsedPrice / parsedQty)
      : null;

  const compressImageIfNeeded = async (file: File): Promise<File> => {
    if (file.type === "image/gif" || file.size <= 350_000) return file;
    return new Promise((resolve) => {
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        const maxDim = 1200;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(file);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              resolve(file);
              return;
            }
            resolve(
              new File([blob], file.name.replace(/\.[^.]+$/, ".jpg"), {
                type: "image/jpeg",
              })
            );
          },
          "image/jpeg",
          0.82
        );
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      };
      img.src = objectUrl;
    });
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const prepared = await compressImageIfNeeded(file);
      const formData = new FormData();
      formData.append("file", prepared);
      const res = await fetch("/api/uploads", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || t("errGeneric"));
        return;
      }
      setImageUrl(data.url);
    } catch {
      setErrorMsg(t("errGeneric"));
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (title.trim().length < 2) {
      setErrorMsg("Please enter a fish species or bag title.");
      return;
    }
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      setErrorMsg("Please enter a valid total fish quantity.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setErrorMsg("Please enter a valid total price in ILS.");
      return;
    }
    const parsedMin = Math.max(1, Number.parseInt(minOrderQty, 10) || 1);

    setSubmitting(true);
    try {
      const endpoint = editingBag ? `/api/bags/${editingBag.id}` : "/api/bags";
      const method = editingBag ? "PATCH" : "POST";
      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          totalQuantity: parsedQty,
          totalPriceIls: parsedPrice,
          minOrderQty: parsedMin,
          description: description.trim() || null,
          imageUrl: imageUrl.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || t("errGeneric"));
        return;
      }
      onSaved(data.bag, Boolean(editingBag));
    } catch {
      setErrorMsg(t("errGeneric"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={editingBag ? t("editBagTitle") : t("createBagTitle")}
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor={titleId}
            className="block text-sm font-semibold text-slate-800"
          >
            {t("fieldBagTitle")} <span aria-hidden="true" className="text-rose-600">*</span>
          </label>
          <input
            id={titleId}
            name="title"
            type="text"
            autoFocus
            required
            placeholder={t("fieldBagTitlePlaceholder")}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-2xs transition focus:border-cyan-600"
          />
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor={qtyId}
              className="block text-sm font-semibold text-slate-800"
            >
              {t("fieldTotalQty")} <span aria-hidden="true" className="text-rose-600">*</span>
            </label>
            <input
              id={qtyId}
              name="totalQuantity"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              required
              value={totalQuantity}
              onChange={(e) =>
                setTotalQuantity(e.target.value.replace(/[^\d]/g, ""))
              }
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-bold text-slate-900 shadow-2xs transition focus:border-cyan-600"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={priceId}
              className="block text-sm font-semibold text-slate-800"
            >
              {t("fieldTotalPrice")} <span aria-hidden="true" className="text-rose-600">*</span>
            </label>
            <input
              id={priceId}
              name="totalPriceIls"
              type="text"
              inputMode="decimal"
              required
              value={totalPriceIls}
              onChange={(e) =>
                setTotalPriceIls(e.target.value.replace(/[^\d.]/g, ""))
              }
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-bold text-slate-900 shadow-2xs transition focus:border-cyan-600"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor={minQtyId}
              className="block text-sm font-semibold text-slate-800"
            >
              {t("fieldMinOrder")}
            </label>
            <input
              id={minQtyId}
              name="minOrderQty"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={minOrderQty}
              onChange={(e) =>
                setMinOrderQty(e.target.value.replace(/[^\d]/g, ""))
              }
              className="min-h-[48px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-bold text-slate-900 shadow-2xs transition focus:border-cyan-600"
            />
          </div>
        </div>

        {calculatedUnitPrice !== null && (
          <p className="rounded-xl bg-cyan-50 px-3.5 py-2.5 text-sm font-bold text-cyan-900 border border-cyan-200/80">
            {t("previewUnitPrice", {
              unitPrice: formatIls(calculatedUnitPrice, intlLocale),
            })}
          </p>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor={descId}
            className="block text-sm font-semibold text-slate-800"
          >
            {t("fieldDescription")}
          </label>
          <textarea
            id={descId}
            name="description"
            rows={3}
            maxLength={800}
            placeholder={t("fieldDescriptionPlaceholder")}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-2xs transition focus:border-cyan-600"
          />
        </div>

        {/* Optional Photo Upload or URL */}
        <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
          <span className="block text-sm font-semibold text-slate-800">
            {t("fieldPhoto")}
          </span>

          {imageUrl && (
            <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imageUrl}
                alt={title || "Bag preview"}
                className="h-36 w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setImageUrl("")}
                className="absolute top-2 end-2 inline-flex items-center gap-1 rounded-lg bg-slate-900/80 px-2.5 py-1.5 text-xs font-bold text-white transition hover:bg-slate-900 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t("removePhotoBtn")}</span>
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 cursor-pointer disabled:opacity-60"
            >
              <ImagePlus className="h-4 w-4 text-cyan-700" aria-hidden="true" />
              <span>{uploading ? t("uploadingPhoto") : t("uploadPhotoBtn")}</span>
            </button>
          </div>

          <div className="space-y-1">
            <label
              htmlFor={photoUrlId}
              className="block text-xs font-medium text-slate-600"
            >
              {t("photoUrlOrLabel")}
            </label>
            <input
              id={photoUrlId}
              name="imageUrl"
              type="url"
              dir="ltr"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={t("photoUrlPlaceholder")}
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 text-start transition focus:border-cyan-600"
            />
          </div>
        </div>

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
            disabled={submitting || uploading}
            className="min-h-[48px] rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm shadow-cyan-900/15 transition hover:bg-cyan-800 disabled:opacity-60 cursor-pointer"
          >
            {submitting
              ? t("submittingBtn")
              : editingBag
                ? t("saveBagBtn")
                : t("publishBagBtn")}
          </button>
        </div>
      </form>
    </ModalDialog>
  );
}
