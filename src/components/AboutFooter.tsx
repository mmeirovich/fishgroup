"use client";

import React, { useId } from "react";
import { Code2, ExternalLink, Globe, Heart } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

const AUTHOR_WEBSITE = "https://michael.meirovich.pro";
const GITHUB_REPO = "https://github.com/mmeirovich/fishgroup";

export function AboutFooter() {
  const { t } = useLanguage();
  const headingId = useId();

  return (
    <footer
      aria-labelledby={headingId}
      className="mt-12 border-t border-slate-200/80 bg-white/75 backdrop-blur-xs"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <h2
            id={headingId}
            className="flex items-center gap-1.5 text-sm font-extrabold tracking-tight text-slate-900"
          >
            <Heart
              className="h-4 w-4 text-cyan-700"
              aria-hidden="true"
            />
            <span>{t("aboutTitle")}</span>
          </h2>
          <p className="text-sm text-slate-600">{t("aboutCredit")}</p>
          <p className="text-xs font-medium text-slate-500">
            {t("aboutOpenSource")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <a
            href={AUTHOR_WEBSITE}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-700 shadow-2xs transition hover:border-cyan-300 hover:bg-cyan-50/70 hover:text-cyan-900"
          >
            <Globe className="h-4 w-4 text-cyan-700" aria-hidden="true" />
            <span dir="ltr">{t("aboutWebsiteLink")}</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-60" aria-hidden="true" />
          </a>
          <a
            href={GITHUB_REPO}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white shadow-2xs transition hover:bg-slate-800"
          >
            <Code2 className="h-4 w-4 text-cyan-300" aria-hidden="true" />
            <span>{t("aboutGithubLink")}</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
