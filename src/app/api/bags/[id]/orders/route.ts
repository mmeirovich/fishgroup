import { NextRequest, NextResponse } from "next/server";
import { createOrderAtomic, DbRuleError } from "@/lib/db";
import { createOrderSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: bagId } = await context.params;
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid order details",
          code: "INVALID_INPUT",
          details: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { customerName, customerPhone, quantity, note } = parsed.data;
    const bag = await createOrderAtomic(bagId, {
      customerName,
      customerPhone,
      quantity,
      note: note || null,
    });

    return NextResponse.json({ bag }, { status: 201 });
  } catch (error) {
    if (error instanceof DbRuleError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.code,
          meta: error.meta,
        },
        { status: error.status }
      );
    }
    console.error("POST /api/bags/[id]/orders error:", error);
    return NextResponse.json(
      { error: "Failed to place order" },
      { status: 500 }
    );
  }
}
