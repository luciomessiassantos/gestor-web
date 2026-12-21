import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Order } from "@/types";

const dateTimeFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export type OrderMetadataCardProps = {
  order: Order;
};

export function OrderMetadataCard({ order }: OrderMetadataCardProps) {
  return (
    <Card>
      <CardHeader className="border-b pb-4">
        <CardTitle className="text-base font-semibold">Registro</CardTitle>
      </CardHeader>

      <CardContent className="divide-border divide-y pt-2 text-xs">
        <div className="flex items-start justify-between gap-3 py-3.5">
          <span className="text-muted-foreground shrink-0">UUID</span>
          <span className="text-right font-mono break-all">{order.id}</span>
        </div>

        <div className="flex items-center justify-between gap-3 py-3.5">
          <span className="text-muted-foreground">Criado em</span>
          <span className="tabular-nums">
            {dateTimeFormatter.format(new Date(order.createdAt))}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 py-3.5 pb-1">
          <span className="text-muted-foreground">Atualizado em</span>
          <span className="tabular-nums">
            {dateTimeFormatter.format(new Date(order.updatedAt))}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}