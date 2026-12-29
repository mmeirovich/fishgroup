import React from "react";
import { listBags } from "@/lib/db";
import { isSellerAuthenticated } from "@/lib/auth";
import { SellerDashboard } from "@/components/SellerDashboard";

export const dynamic = "force-dynamic";

export default async function SellerPage() {
  const authenticated = await isSellerAuthenticated();
  const initialBags = authenticated
    ? await listBags({ includeSold: true })
    : [];

  return (
    <SellerDashboard
      initialAuthenticated={authenticated}
      initialBags={initialBags}
    />
  );
}
