import { CopyButton } from "@/components/atoms/copy-button";
import { OrderStatusBadge } from "@/components/atoms/order-status-badge";
import { OrderStatusSelect } from "@/components/molecules/order-status-select";
import { Card, CardContent } from "@/components/ui/card";
import type { Order } from "@/types";

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export type OrderDetailHeaderCardProps = {
  order: Order;
};

export function OrderDetailHeaderCard({ order }: OrderDetailHeaderCardProps) {
  const shortId = order.id.slice(0, 8);

  return (
    <Card>
      <CardContent className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <h1 className="text-xl font-semibold tracking-tight">
              Detalhes do Pedido
            </h1>
            <span className="text-muted-foreground font-mono text-sm">
              ({shortId}…)
            </span>
            <CopyButton value={order.id} label="Copiar UUID do pedido" />
          </div>

          <p className="text-muted-foreground text-xs">
            Criado em {dateTimeFormatter.format(new Date(order.createdAt))}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <OrderStatusBadge status={order.status} />
          <OrderStatusSelect orderId={order.id} currentStatus={order.status} />
        </div>
      </CardContent>
    </Card>
  );
}