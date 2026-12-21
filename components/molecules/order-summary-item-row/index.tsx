import { Package } from "lucide-react";
import type { OrderItem } from "@/types";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export type OrderSummaryItemRowProps = {
  item: OrderItem;
};

export function OrderSummaryItemRow({ item }: OrderSummaryItemRowProps) {
  const unitPrice = Number(item.product.salePrice ?? 0);
  const subtotal = unitPrice * item.quantity;
  const productName = item.product?.name ?? "Produto removido";

  return (
    <div className="flex items-center justify-between gap-4 py-3.5 first:pt-0 last:pb-0">
      <div className="flex min-w-0 items-center gap-3">
        <div className="bg-muted text-muted-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-md border">
          <Package className="h-4 w-4" />
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-medium">{productName}</p>
          <p className="text-muted-foreground text-xs tabular-nums">
            {currencyFormatter.format(unitPrice)} cada
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-6 text-sm tabular-nums">
        <span className="text-muted-foreground text-xs font-medium">
          {item.quantity}x
        </span>
        <span className="min-w-20 text-right font-medium">
          {currencyFormatter.format(subtotal)}
        </span>
      </div>
    </div>
  );
}