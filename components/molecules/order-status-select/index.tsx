"use client";

import { useState, useTransition } from "react";
import { ORDER_STATUS_CONFIG } from "@/components/atoms/order-status-badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { OrderStatus } from "@/drizzle/schema";
import { cn } from "@/lib/utils";
import { updateOrderStatusAction } from "@/server-actions/order.actions";

const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["done", "cancelled"],
  done: [],
  cancelled: [],
};

export type OrderStatusSelectProps = {
  orderId: string;
  currentStatus: OrderStatus;
};

export function OrderStatusSelect({
  orderId,
  currentStatus,
}: OrderStatusSelectProps) {
  const [isPending, startTransition] = useTransition();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const nextStatuses = ALLOWED_TRANSITIONS[currentStatus];
  if (nextStatuses.length === 0) return null;

  const selectableStatuses: OrderStatus[] = [currentStatus, ...nextStatuses];
  const currentMeta = ORDER_STATUS_CONFIG[currentStatus];

  function handleStatusChange(nextStatus: OrderStatus | null) {
    if (!nextStatus || nextStatus === currentStatus) return;
    setErrorMessage(null);

    startTransition(async () => {
      const result = await updateOrderStatusAction({
        orderId,
        status: nextStatus,
      });

      if (!result.success) {
        setErrorMessage(result.message);
      }
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <Select
        value={currentStatus}
        onValueChange={handleStatusChange}
        disabled={isPending}
      >
        <SelectTrigger className="h-8 w-40 text-xs">
          <SelectValue placeholder="Alterar status">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  "h-2 w-2 rounded-full",
                  currentMeta.dotClassName
                )}
              />
              {currentMeta.label}
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent align="end">
          {selectableStatuses.map((statusKey) => {
            const meta = ORDER_STATUS_CONFIG[statusKey];
            return (
              <SelectItem key={statusKey} value={statusKey} className="text-xs">
                <span className="inline-flex items-center gap-2">
                  <span
                    aria-hidden="true"
                    className={cn("h-2 w-2 rounded-full", meta.dotClassName)}
                  />
                  {meta.label}
                </span>
              </SelectItem>
            );
          })}
        </SelectContent>
      </Select>

      {errorMessage && (
        <p role="alert" className="text-destructive text-xs">
          {errorMessage}
        </p>
      )}
    </div>
  );
}