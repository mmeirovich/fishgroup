import crypto from "node:crypto";
import { getD1 } from "@/lib/cf-env";
import { BagWithSummary, summarizeBag } from "@/lib/pricing";

interface BagRow {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  totalQuantity: number;
  totalPriceIls: number;
  minOrderQty: number;
  status: string;
  createdAt: string;
  updatedAt: string;
  soldAt: string | null;
}

interface OrderRow {
  id: string;
  bagId: string;
  customerName: string;
  customerPhone: string;
  quantity: number;
  note: string | null;
  createdAt: string;
}

interface UploadedImageRow {
  id: string;
  contentType: string;
  dataBase64: string;
  createdAt: string;
}

function makeId(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

function toSummary(bag: BagRow, orders: OrderRow[]): BagWithSummary {
  return summarizeBag({
    id: bag.id,
    title: bag.title,
    description: bag.description,
    imageUrl: bag.imageUrl,
    totalQuantity: Number(bag.totalQuantity),
    totalPriceIls: Number(bag.totalPriceIls),
    minOrderQty: Number(bag.minOrderQty),
    status: bag.status,
    createdAt: new Date(bag.createdAt),
    updatedAt: new Date(bag.updatedAt),
    soldAt: bag.soldAt ? new Date(bag.soldAt) : null,
    orders: orders.map((o) => ({
      id: o.id,
      customerName: o.customerName,
      customerPhone: o.customerPhone,
      quantity: Number(o.quantity),
      note: o.note,
      createdAt: new Date(o.createdAt),
    })),
  });
}

export class DbRuleError extends Error {
  status: number;
  code: string;
  meta?: Record<string, number>;

  constructor(
    message: string,
    status: number,
    code: string,
    meta?: Record<string, number>
  ) {
    super(message);
    this.status = status;
    this.code = code;
    this.meta = meta;
  }
}

export async function listBags(options: {
  includeSold: boolean;
}): Promise<BagWithSummary[]> {
  const db = await getD1();

  const bagsRes = options.includeSold
    ? await db
        .prepare(
          `SELECT * FROM "Bag" ORDER BY CASE WHEN status = 'OPEN' THEN 0 ELSE 1 END ASC, createdAt DESC`
        )
        .all<BagRow>()
    : await db
        .prepare(
          `SELECT * FROM "Bag" WHERE status = 'OPEN' ORDER BY createdAt DESC`
        )
        .all<BagRow>();

  const bags = bagsRes.results ?? [];
  if (bags.length === 0) return [];

  const ordersRes = options.includeSold
    ? await db
        .prepare(`SELECT * FROM "Order" ORDER BY createdAt ASC`)
        .all<OrderRow>()
    : await db
        .prepare(
          `SELECT o.* FROM "Order" o INNER JOIN "Bag" b ON b.id = o.bagId WHERE b.status = 'OPEN' ORDER BY o.createdAt ASC`
        )
        .all<OrderRow>();

  const ordersByBag = new Map<string, OrderRow[]>();
  for (const order of ordersRes.results ?? []) {
    const list = ordersByBag.get(order.bagId) ?? [];
    list.push(order);
    ordersByBag.set(order.bagId, list);
  }

  return bags.map((bag) => toSummary(bag, ordersByBag.get(bag.id) ?? []));
}

export async function getBagById(id: string): Promise<BagWithSummary | null> {
  const db = await getD1();
  const bag = await db
    .prepare(`SELECT * FROM "Bag" WHERE id = ?`)
    .bind(id)
    .first<BagRow>();
  if (!bag) return null;

  const ordersRes = await db
    .prepare(`SELECT * FROM "Order" WHERE bagId = ? ORDER BY createdAt ASC`)
    .bind(id)
    .all<OrderRow>();

  return toSummary(bag, ordersRes.results ?? []);
}

export async function createBag(input: {
  title: string;
  description: string | null;
  imageUrl: string | null;
  totalQuantity: number;
  totalPriceIls: number;
  minOrderQty: number;
}): Promise<BagWithSummary> {
  const db = await getD1();
  const id = makeId();
  const now = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO "Bag" (id, title, description, imageUrl, totalQuantity, totalPriceIls, minOrderQty, status, createdAt, updatedAt, soldAt)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'OPEN', ?, ?, NULL)`
    )
    .bind(
      id,
      input.title,
      input.description,
      input.imageUrl,
      input.totalQuantity,
      input.totalPriceIls,
      input.minOrderQty,
      now,
      now
    )
    .run();

  const created = await getBagById(id);
  if (!created) throw new Error("Failed to read newly created bag");
  return created;
}

export async function updateBag(
  id: string,
  patch: {
    title?: string;
    description?: string | null;
    imageUrl?: string | null;
    totalQuantity?: number;
    totalPriceIls?: number;
    minOrderQty?: number;
    status?: "OPEN" | "SOLD";
  }
): Promise<BagWithSummary | null> {
  const db = await getD1();
  const existing = await getBagById(id);
  if (!existing) return null;

  const nextTitle = patch.title ?? existing.title;
  const nextDescription =
    patch.description !== undefined ? patch.description : existing.description;
  const nextImageUrl =
    patch.imageUrl !== undefined ? patch.imageUrl : existing.imageUrl;
  const nextTotalQty = patch.totalQuantity ?? existing.totalQuantity;
  const nextTotalPrice = patch.totalPriceIls ?? existing.totalPriceIls;
  const nextMinOrderQty = patch.minOrderQty ?? existing.minOrderQty;
  const nextStatus = patch.status ?? existing.status;

  if (nextTotalQty < existing.orderedQuantity) {
    throw new DbRuleError(
      `Total quantity cannot be less than already claimed quantity (${existing.orderedQuantity})`,
      400,
      "BELOW_ORDERED"
    );
  }
  if (nextMinOrderQty > nextTotalQty) {
    throw new DbRuleError(
      "Minimum order cannot exceed total bag quantity",
      400,
      "INVALID_MIN"
    );
  }

  const now = new Date().toISOString();
  const nextSoldAt =
    patch.status !== undefined
      ? patch.status === "SOLD"
        ? now
        : null
      : existing.soldAt;

  await db
    .prepare(
      `UPDATE "Bag"
       SET title = ?, description = ?, imageUrl = ?, totalQuantity = ?, totalPriceIls = ?, minOrderQty = ?, status = ?, updatedAt = ?, soldAt = ?
       WHERE id = ?`
    )
    .bind(
      nextTitle,
      nextDescription,
      nextImageUrl,
      nextTotalQty,
      nextTotalPrice,
      nextMinOrderQty,
      nextStatus,
      now,
      nextSoldAt,
      id
    )
    .run();

  return getBagById(id);
}

export async function deleteBag(id: string): Promise<void> {
  const db = await getD1();
  await db.batch([
    db.prepare(`DELETE FROM "Order" WHERE bagId = ?`).bind(id),
    db.prepare(`DELETE FROM "Bag" WHERE id = ?`).bind(id),
  ]);
}

export async function createOrderAtomic(
  bagId: string,
  input: {
    customerName: string;
    customerPhone: string;
    quantity: number;
    note: string | null;
  }
): Promise<BagWithSummary> {
  const db = await getD1();
  const id = makeId();
  const now = new Date().toISOString();

  // Single atomic conditional INSERT prevents concurrent over-ordering in SQLite/D1
  const res = await db
    .prepare(
      `INSERT INTO "Order" (id, bagId, customerName, customerPhone, quantity, note, createdAt)
       SELECT ?, ?, ?, ?, ?, ?, ?
       FROM "Bag" b
       WHERE b.id = ?
         AND b.status = 'OPEN'
         AND (b.totalQuantity - COALESCE((SELECT SUM(o.quantity) FROM "Order" o WHERE o.bagId = b.id), 0)) >= ?
         AND ? >= MIN(
           b.minOrderQty,
           b.totalQuantity - COALESCE((SELECT SUM(o.quantity) FROM "Order" o WHERE o.bagId = b.id), 0)
         )`
    )
    .bind(
      id,
      bagId,
      input.customerName,
      input.customerPhone,
      input.quantity,
      input.note,
      now,
      bagId,
      input.quantity,
      input.quantity
    )
    .run();

  const changes = res.meta?.changes ?? 0;
  if (changes === 0) {
    const bag = await getBagById(bagId);
    if (!bag) {
      throw new DbRuleError("Bag not found", 404, "NOT_FOUND");
    }
    if (bag.status !== "OPEN") {
      throw new DbRuleError(
        "This bag has already been marked as sold",
        409,
        "BAG_SOLD"
      );
    }
    if (bag.remainingQuantity === 0) {
      throw new DbRuleError("This bag is already full", 409, "BAG_FULL");
    }
    if (input.quantity > bag.remainingQuantity) {
      throw new DbRuleError(
        `Only ${bag.remainingQuantity} fish remaining in this bag`,
        409,
        "EXCEEDS_REMAINING",
        { remaining: bag.remainingQuantity }
      );
    }
    const effectiveMin = Math.min(bag.minOrderQty, bag.remainingQuantity);
    throw new DbRuleError(
      `Minimum order for this bag is ${effectiveMin} fish`,
      400,
      "BELOW_MIN",
      { minOrderQty: effectiveMin }
    );
  }

  const updated = await getBagById(bagId);
  if (!updated) throw new Error("Failed to load updated bag");
  return updated;
}

export async function deleteOrder(
  orderId: string
): Promise<{ found: boolean; bag: BagWithSummary | null }> {
  const db = await getD1();
  const order = await db
    .prepare(`SELECT id, bagId FROM "Order" WHERE id = ?`)
    .bind(orderId)
    .first<{ id: string; bagId: string }>();

  if (!order) {
    return { found: false, bag: null };
  }

  await db.prepare(`DELETE FROM "Order" WHERE id = ?`).bind(orderId).run();
  const bag = await getBagById(order.bagId);
  return { found: true, bag };
}

export async function saveUploadedImage(
  contentType: string,
  dataBase64: string
): Promise<string> {
  const db = await getD1();
  const id = makeId();
  const now = new Date().toISOString();

  await db
    .prepare(
      `INSERT INTO "UploadedImage" (id, contentType, dataBase64, createdAt)
       VALUES (?, ?, ?, ?)`
    )
    .bind(id, contentType, dataBase64, now)
    .run();

  return id;
}

export async function getUploadedImage(
  id: string
): Promise<UploadedImageRow | null> {
  const db = await getD1();
  return db
    .prepare(`SELECT * FROM "UploadedImage" WHERE id = ?`)
    .bind(id)
    .first<UploadedImageRow>();
}
