import { NextRequest, NextResponse } from "next/server";
import { createBag, listBags } from "@/lib/db";
import { isSellerAuthenticated } from "@/lib/auth";
import { createBagSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const includeSold =
      request.nextUrl.searchParams.get("includeSold") === "1" ||
      request.nextUrl.searchParams.get("includeSold") === "true";

    let showSold = false;
    if (includeSold) {
      showSold = await isSellerAuthenticated();
    }

    const bags = await listBags({ includeSold: showSold });
    return NextResponse.json({ bags });
  } catch (error) {
    console.error("GET /api/bags error:", error);
    return NextResponse.json(
      { error: "Failed to load bags" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authed = await isSellerAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createBagSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid bag data",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { title, description, imageUrl, totalQuantity, totalPriceIls, minOrderQty } =
      parsed.data;

    if (minOrderQty > totalQuantity) {
      return NextResponse.json(
        { error: "Minimum order cannot exceed total bag quantity" },
        { status: 400 }
      );
    }

    const bag = await createBag({
      title,
      description: description || null,
      imageUrl: imageUrl || null,
      totalQuantity,
      totalPriceIls,
      minOrderQty,
    });

    return NextResponse.json({ bag }, { status: 201 });
  } catch (error) {
    console.error("POST /api/bags error:", error);
    return NextResponse.json(
      { error: "Failed to create bag" },
      { status: 500 }
    );
  }
}
