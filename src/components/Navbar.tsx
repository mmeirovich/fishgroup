"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Fish, Store, Waves } from "lucide-react";
import { LOCALES } from "@/lib/i18n";
import { useLanguage } from "@/components/LanguageProvider";

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useLanguage();
  const isSeller = pathname?.startsWith("/seller");

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-xl py-1 transition"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-600 to-teal-700 text-white shadow-sm shadow-cyan-900/20 transition group-hover:scale-105">
            <Fish className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-slate-900">
              {t("brandName")}
            </span>
            <span className="block text-xs text-slate-500">
              {t("brandTagline")}
            </span>
          </div>
        </Link>

        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <nav
            aria-label="Primary"
            className="flex items-center rounded-xl bg-slate-100 p-1"
          >
            <Link
              href="/"
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                !isSeller
                  ? "bg-white text-cyan-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Waves className="h-4 w-4" aria-hidden="true" />
              <span>{t("navBrowse")}</span>
            </Link>
            <Link
              href="/seller"
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                isSeller
                  ? "bg-white text-cyan-800 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Store className="h-4 w-4" aria-hidden="true" />
              <span>{t("navSeller")}</span>
            </Link>
          </nav>

          <div
            role="group"
            aria-label={t("languageLabel")}
            className="flex items-center rounded-xl border border-slate-200 bg-white p-0.5 shadow-2xs"
          >
            {LOCALES.map((item) => {
              const active = locale === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setLocale(item.code)}
                  aria-pressed={active}
                  title={item.label}
                  className={`min-h-[36px] min-w-[40px] rounded-lg px-2.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? "bg-cyan-700 text-white shadow-2xs"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  {item.short}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </header>
  );
}
