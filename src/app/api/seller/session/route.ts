import { NextResponse } from "next/server";
import { isSellerAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const authenticated = await isSellerAuthenticated();
  return NextResponse.json({ authenticated });
}
