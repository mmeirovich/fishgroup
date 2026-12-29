"use client";

import React from "react";
import { Fish } from "lucide-react";

const GRADIENTS = [
  "from-cyan-700 via-teal-600 to-emerald-600",
  "from-orange-500 via-amber-500 to-rose-500",
  "from-sky-700 via-blue-600 to-indigo-600",
  "from-teal-700 via-cyan-600 to-sky-500",
  "from-indigo-600 via-sky-600 to-cyan-500",
];

function pickGradient(title: string): string {
  const lower = title.toLowerCase();
  if (lower.includes("sword") || lower.includes("red") || lower.includes("cherry") || lower.includes("סייפנ") || lower.includes("אדומ")) {
    return GRADIENTS[1];
  }
  if (lower.includes("neon") || lower.includes("cardinal") || lower.includes("blue") || lower.includes("moscow") || lower.includes("נאון") || lower.includes("כחול")) {
    return GRADIENTS[2];
  }
  if (lower.includes("cory") || lower.includes("panda") || lower.includes("קורידור")) {
    return GRADIENTS[3];
  }
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    hash = (hash * 31 + title.charCodeAt(i)) | 0;
  }
  return GRADIENTS[Math.abs(hash) % GRADIENTS.length];
}

export function BagVisualHeader({
  title,
  imageUrl,
  badge,
}: {
  title: string;
  imageUrl: string | null;
  badge: React.ReactNode;
}) {
  const gradient = pickGradient(title);

  if (imageUrl) {
    return (
      <div className="relative h-44 w-full overflow-hidden bg-slate-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/20 to-transparent" />
        <div className="absolute top-3 start-3">{badge}</div>
      </div>
    );
  }

  return (
    <div
      className={`relative h-32 w-full overflow-hidden bg-gradient-to-br ${gradient}`}
    >
      {/* Subtle decorative water ripples & fish silhouettes */}
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        viewBox="0 0 400 140"
        preserveAspectRatio="none"
      >
        <circle cx="340" cy="30" r="65" fill="white" fillOpacity="0.25" />
        <circle cx="290" cy="110" r="42" fill="white" fillOpacity="0.18" />
        <path
          d="M0 95 Q 80 70 160 95 T 320 95 T 480 95 L 480 140 L 0 140 Z"
          fill="white"
          fillOpacity="0.18"
        />
      </svg>
      <div className="absolute end-5 bottom-3 text-white/25" aria-hidden="true">
        <Fish className="h-16 w-16 -rotate-6" strokeWidth={1.5} />
      </div>
      <div className="absolute top-3 start-3">{badge}</div>
    </div>
  );
}
