import { NextRequest, NextResponse } from "next/server";
import { createSellerSession, verifySellerPassword } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const password =
      typeof body?.password === "string"
        ? body.password
        : typeof body?.pin === "string"
          ? body.pin
          : "";

    if (!password || !(await verifySellerPassword(password))) {
      return NextResponse.json(
        { error: "Invalid seller password" },
        { status: 401 }
      );
    }

    await createSellerSession();
    return NextResponse.json({ authenticated: true });
  } catch (error) {
    console.error("POST /api/seller/login error:", error);
    return NextResponse.json(
      { error: "Login failed" },
      { status: 500 }
    );
  }
}
