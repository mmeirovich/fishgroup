"use client";

import React from "react";
import { ModalDialog } from "@/components/ModalDialog";
import { useLanguage } from "@/components/LanguageProvider";

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  body: string;
  confirmLabel: string;
  variant?: "primary" | "danger" | "emerald";
  busy?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  body,
  confirmLabel,
  variant = "primary",
  busy = false,
}: ConfirmDialogProps) {
  const { t } = useLanguage();

  const confirmClasses =
    variant === "danger"
      ? "bg-rose-600 hover:bg-rose-700 text-white"
      : variant === "emerald"
        ? "bg-emerald-600 hover:bg-emerald-700 text-white"
        : "bg-cyan-700 hover:bg-cyan-800 text-white";

  return (
    <ModalDialog open={open} onClose={onClose} title={title}>
      <div className="space-y-5">
        <p className="text-sm leading-relaxed text-slate-600">{body}</p>
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200/80 pt-4">
          <button
            type="button"
            autoFocus
            onClick={onClose}
            disabled={busy}
            className="min-h-[46px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 cursor-pointer"
          >
            {t("cancelBtn")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className={`min-h-[46px] rounded-xl px-5 py-2 text-sm font-bold shadow-xs transition cursor-pointer disabled:opacity-60 ${confirmClasses}`}
          >
            {busy ? t("submittingBtn") : confirmLabel}
          </button>
        </div>
      </div>
    </ModalDialog>
  );
}
