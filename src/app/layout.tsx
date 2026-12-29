import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import { getDirection, isLocale, Locale } from "@/lib/i18n";
import { LanguageProvider } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  title: "FishGroup — Aquarium Fish Group Buys",
  description:
    "Organize group orders for bulk aquarium fish bags, split costs in ILS automatically, and coordinate purchases effortlessly.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("fishgroup_lang")?.value;
  const initialLocale: Locale = isLocale(cookieLang) ? cookieLang : "en";
  const dir = getDirection(initialLocale);

  return (
    <html lang={initialLocale} dir={dir}>
      <body className="antialiased selection:bg-cyan-200 selection:text-slate-900">
        <LanguageProvider initialLocale={initialLocale}>
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
