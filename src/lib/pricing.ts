export interface OrderShare {
  id: string;
  customerName: string;
  customerPhone: string;
  quantity: number;
  note: string | null;
  createdAt: string;
  shareIls: number;
}

export interface BagWithSummary {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  totalQuantity: number;
  totalPriceIls: number;
  minOrderQty: number;
  status: "OPEN" | "SOLD";
  createdAt: string;
  updatedAt: string;
  soldAt: string | null;
  orderedQuantity: number;
  remainingQuantity: number;
  unitPriceIls: number;
  percentFilled: number;
  isFull: boolean;
  orders: OrderShare[];
}

export function roundIls(amount: number): number {
  return Math.round(amount * 100) / 100;
}

export function calculateShareIls(
  orderQty: number,
  totalQty: number,
  totalPriceIls: number
): number {
  if (totalQty <= 0) return 0;
  return roundIls((orderQty / totalQty) * totalPriceIls);
}

export function formatIls(amount: number, locale: string = "en-IL"): string {
  const rounded = roundIls(amount);
  const hasDecimals = Math.abs(rounded - Math.round(rounded)) > 0.001;
  const formatted = new Intl.NumberFormat(locale, {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(rounded);
  return `₪${formatted}`;
}

export function sanitizePhoneForWhatsApp(phone: string): string | null {
  const digits = phone.replace(/[^\d+]/g, "");
  if (!digits) return null;
  if (digits.startsWith("+")) {
    return digits.slice(1);
  }
  // Israeli mobile format 05X... -> 9725X...
  if (digits.startsWith("0") && digits.length >= 9 && digits.length <= 10) {
    return `972${digits.slice(1)}`;
  }
  return digits;
}

export function summarizeBag(bag: {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  totalQuantity: number;
  totalPriceIls: number;
  minOrderQty: number;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  soldAt: Date | null;
  orders: Array<{
    id: string;
    customerName: string;
    customerPhone: string;
    quantity: number;
    note: string | null;
    createdAt: Date;
  }>;
}): BagWithSummary {
  const orderedQuantity = bag.orders.reduce((sum, o) => sum + o.quantity, 0);
  const remainingQuantity = Math.max(0, bag.totalQuantity - orderedQuantity);
  const unitPriceIls =
    bag.totalQuantity > 0 ? roundIls(bag.totalPriceIls / bag.totalQuantity) : 0;
  const percentFilled =
    bag.totalQuantity > 0
      ? Math.min(100, Math.round((orderedQuantity / bag.totalQuantity) * 100))
      : 0;
  const isFull = remainingQuantity === 0 && bag.totalQuantity > 0;

  return {
    id: bag.id,
    title: bag.title,
    description: bag.description,
    imageUrl: bag.imageUrl,
    totalQuantity: bag.totalQuantity,
    totalPriceIls: roundIls(bag.totalPriceIls),
    minOrderQty: bag.minOrderQty,
    status: bag.status === "SOLD" ? "SOLD" : "OPEN",
    createdAt: bag.createdAt.toISOString(),
    updatedAt: bag.updatedAt.toISOString(),
    soldAt: bag.soldAt ? bag.soldAt.toISOString() : null,
    orderedQuantity,
    remainingQuantity,
    unitPriceIls,
    percentFilled,
    isFull,
    orders: bag.orders.map((o) => ({
      id: o.id,
      customerName: o.customerName,
      customerPhone: o.customerPhone,
      quantity: o.quantity,
      note: o.note,
      createdAt: o.createdAt.toISOString(),
      shareIls: calculateShareIls(
        o.quantity,
        bag.totalQuantity,
        bag.totalPriceIls
      ),
    })),
  };
}
