import { BagWithSummary, formatIls } from "@/lib/pricing";
import { getIntlLocale, Locale, translate } from "@/lib/i18n";

export function buildWhatsAppSummary(bag: BagWithSummary, locale: Locale): string {
  const intlLocale = getIntlLocale(locale);
  const t = (key: Parameters<typeof translate>[1], vars?: Record<string, string | number>) =>
    translate(locale, key, vars);

  const lines: string[] = [];
  lines.push(t("waHeader", { title: bag.title }));
  lines.push(
    bag.isFull
      ? t("waStatusFull")
      : t("waStatusOpen", {
          ordered: bag.orderedQuantity,
          total: bag.totalQuantity,
          remaining: bag.remainingQuantity,
        })
  );
  lines.push(
    t("waBagInfo", {
      total: bag.totalQuantity,
      totalPrice: formatIls(bag.totalPriceIls, intlLocale),
      unitPrice: formatIls(bag.unitPriceIls, intlLocale),
    })
  );
  lines.push("");
  lines.push(t("waOrdersHeading"));

  if (bag.orders.length === 0) {
    lines.push(`• ${t("noOrdersYet")}`);
  } else {
    for (const order of bag.orders) {
      lines.push(
        t("waOrderLine", {
          name: order.customerName,
          phone: order.customerPhone,
          qty: order.quantity,
          share: formatIls(order.shareIls, intlLocale),
        })
      );
      if (order.note) {
        lines.push(t("waOrderNote", { note: order.note }));
      }
    }
  }

  const claimedTotal = bag.orders.reduce((sum, o) => sum + o.shareIls, 0);
  lines.push("");
  lines.push(
    t("waTotalLine", {
      ordered: bag.orderedQuantity,
      total: bag.totalQuantity,
      claimedPrice: formatIls(claimedTotal, intlLocale),
    })
  );

  return lines.join("\n");
}
