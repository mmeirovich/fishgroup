import { NextRequest, NextResponse } from "next/server";
import { DbRuleError, deleteBag, getBagById, updateBag } from "@/lib/db";
import { isSellerAuthenticated } from "@/lib/auth";
import { updateBagSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const bag = await getBagById(id);

    if (!bag) {
      return NextResponse.json({ error: "Bag not found" }, { status: 404 });
    }

    if (bag.status === "SOLD") {
      const authed = await isSellerAuthenticated();
      if (!authed) {
        return NextResponse.json({ error: "Bag not found" }, { status: 404 });
      }
    }

    return NextResponse.json({ bag });
  } catch (error) {
    console.error("GET /api/bags/[id] error:", error);
    return NextResponse.json({ error: "Failed to load bag" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authed = await isSellerAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateBagSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid update payload",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const updated = await updateBag(id, {
      title: parsed.data.title,
      description:
        parsed.data.description !== undefined
          ? parsed.data.description || null
          : undefined,
      imageUrl:
        parsed.data.imageUrl !== undefined
          ? parsed.data.imageUrl || null
          : undefined,
      totalQuantity: parsed.data.totalQuantity,
      totalPriceIls: parsed.data.totalPriceIls,
      minOrderQty: parsed.data.minOrderQty,
      status: parsed.data.status,
    });

    if (!updated) {
      return NextResponse.json({ error: "Bag not found" }, { status: 404 });
    }

    return NextResponse.json({ bag: updated });
  } catch (error) {
    if (error instanceof DbRuleError) {
      return NextResponse.json(
        { error: error.message, code: error.code },
        { status: error.status }
      );
    }
    console.error("PATCH /api/bags/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update bag" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authed = await isSellerAuthenticated();
    if (!authed) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    await deleteBag(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/bags/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete bag" },
      { status: 500 }
    );
  }
}
