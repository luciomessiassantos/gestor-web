"use client";

import { Check, CircleCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { OrderProductDTO } from "@/types";
import { Skeleton } from "@/components/ui/skeleton";
import { OrderProductsGrid } from "@/components/organisms/order-products-grid";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export type OrderProductCardProps = {
  product: OrderProductDTO;
  isSelected: boolean;
  isAdded?: boolean;
  onSelect: (product: OrderProductDTO) => void;
};

export function OrderProductCard({
  product,
  isSelected,
  isAdded = false,
  onSelect,
}: OrderProductCardProps) {
  return (
    <Card
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={() => onSelect(product)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(product);
        }
      }}
      className={cn(
        "flex h-full cursor-pointer flex-col justify-between gap-2 p-3.5 transition-colors select-none",
        isSelected
          ? "border-primary bg-primary/4 ring-primary/30 ring-1"
          : "hover:border-foreground/30"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="line-clamp-2 text-sm font-medium leading-snug">
          {product.name}
        </p>

        {isSelected ? (
          <CircleCheck className="text-primary h-4 w-4 shrink-0" />
        ) : (
          isAdded && (
            <Badge variant="secondary" className="shrink-0 text-[11px]">
              <Check className="mr-1 h-3 w-3" />
              No pedido
            </Badge>
          )
        )}
      </div>

      <CardContent className="flex items-baseline justify-between gap-2 p-0 pt-1">
        <span className="text-sm font-semibold tabular-nums">
          {currencyFormatter.format(product.salePrice)}
        </span>

        <span className="text-muted-foreground text-xs tabular-nums">
          {product.stockQuantity} un.
        </span>
      </CardContent>
    </Card>
  );
}



export function OrderProductCardSkeleton() {
  return (
    <Card
      aria-hidden="true"
      className="flex h-full flex-col justify-between gap-2 p-3.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1 space-y-1.5">
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-4 w-1/2" />
        </div>

        <Skeleton className="h-4 w-4 shrink-0 rounded-full" />
      </div>

      <CardContent className="flex items-baseline justify-between gap-2 p-0 pt-1">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3.5 w-12" />
      </CardContent>
    </Card>
  );
}


export type OrderProductsGridSkeletonProps = {
  count?: number;
};

export function OrderProductsGridSkeleton({
  count = 6,
}: OrderProductsGridSkeletonProps) {
  return (
    <div aria-hidden="true" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-9 min-w-55 flex-1 rounded-md sm:max-w-sm" />
        <Skeleton className="ml-auto h-9 w-44 shrink-0 rounded-md" />
      </div>

      <div className="grid max-h-63 auto-rows-29 grid-cols-1 gap-3 overflow-hidden pr-1 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, index) => (
          <OrderProductCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}
