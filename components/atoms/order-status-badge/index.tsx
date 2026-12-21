import { OrderStatus } from "@/drizzle/schema";
import { cn } from "@/lib/utils";

export type OrderStatusMeta = {
  label: string;
  dotClassName: string;
};

export const ORDER_STATUS_CONFIG: Record<OrderStatus, OrderStatusMeta> = {
  pending: {
    label: "Pendente",
    dotClassName: "bg-amber-500",
  },
  done: {
    label: "Concluído",
    dotClassName: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelado",
    dotClassName: "bg-rose-500",
  },
};

export type OrderStatusBadgeProps = {
  status: OrderStatus;
  className?: string;
};

export function OrderStatusBadge({
  status,
  className,
}: OrderStatusBadgeProps) {
  const meta = ORDER_STATUS_CONFIG[status];

  return (
    <span
      className={cn(
        "bg-background text-foreground inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium",
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-2 w-2 rounded-full", meta.dotClassName)}
      />
      {meta.label}
    </span>
  );
}