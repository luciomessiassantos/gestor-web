import { OrderSummaryItemRow } from "@/components/molecules/order-summary-item-row";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Order } from "@/types";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export type OrderSummaryCardProps = {
  order: Order;
};

export function OrderSummaryCard({ order }: OrderSummaryCardProps) {
  const totalAmount = Number(order.total ?? 0);
  const totalUnits = order.items.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <Card>
      <CardHeader className="border-b pb-4">
        <CardTitle className="text-base font-semibold">Resumo</CardTitle>
      </CardHeader>

      <CardContent className="space-y-5 pt-5">
        {order.items.length === 0 ? (
          <p className="text-muted-foreground py-4 text-center text-sm">
            Nenhum item vinculado a este pedido.
          </p>
        ) : (
          <div className="divide-border divide-y">
            {order.items.map((item) => (
              <OrderSummaryItemRow key={item.id} item={item} />
            ))}
          </div>
        )}

        <div className="border-border space-y-3 border-t border-dashed pt-4 text-sm tabular-nums">
          <div className="text-muted-foreground flex items-center justify-between text-xs">
            <span>
              Subtotal ({totalUnits} {totalUnits === 1 ? "unidade" : "unidades"})
            </span>
            <span>{currencyFormatter.format(totalAmount)}</span>
          </div>

          <div className="border-border flex items-center justify-between border-t border-dashed pt-3 font-semibold">
            <span>Total do pedido</span>
            <span className="text-base">
              {currencyFormatter.format(totalAmount)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}