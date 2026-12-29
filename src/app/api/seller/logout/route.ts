import { NextResponse } from "next/server";
import { clearSellerSession } from "@/lib/auth";

export async function POST() {
  await clearSellerSession();
  return NextResponse.json({ authenticated: false });
}
