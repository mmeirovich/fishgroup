import React from "react";
import { listBags } from "@/lib/db";
import { CustomerStorefront } from "@/components/CustomerStorefront";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const bags = await listBags({ includeSold: false });
  return <CustomerStorefront initialBags={bags} />;
}
