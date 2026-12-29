import { NextRequest, NextResponse } from "next/server";
import { getUploadedImage } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    if (!/^[a-zA-Z0-9_-]+$/.test(filename)) {
      return NextResponse.json({ error: "Invalid image id" }, { status: 400 });
    }

    const image = await getUploadedImage(filename);
    if (!image) {
      return NextResponse.json({ error: "Image not found" }, { status: 404 });
    }

    const bytes = Buffer.from(image.dataBase64, "base64");
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": image.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return NextResponse.json({ error: "Image not found" }, { status: 404 });
  }
}
