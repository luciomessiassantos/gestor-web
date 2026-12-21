"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Loader2, MapPin, PackageCheck } from "lucide-react";
import { useWatch, type Control } from "react-hook-form";
import { Button } from "@/components/ui/button";
import type { CreateOrderFormInput } from "@/schemas";
import type { Customer, OrderProductDTO } from "@/types";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function formatAddressParts(parts: {
  street?: string | null;
  number?: string | null;
  district?: string | null;
  complement?: string | null;
}): string | null {
  const street = parts.street?.trim() ?? "";
  const number = parts.number?.trim() ?? "";
  const district = parts.district?.trim() ?? "";
  const complement = parts.complement?.trim() ?? "";

  const streetLine = [street, number].filter(Boolean).join(", ");
  const fullLine = [streetLine, district, complement]
    .filter(Boolean)
    .join(" • ");

  return fullLine.length > 0 ? fullLine : null;
}

export type OrderFormFooterProps = {
  control: Control<CreateOrderFormInput>;
  productsById: Record<string, OrderProductDTO>;
  customers: Customer[];
  isPending?: boolean;
};

export function OrderFormFooter({
  control,
  productsById,
  customers,
  isPending = false,
}: OrderFormFooterProps) {
  const router = useRouter();
  const watchedValues = useWatch({ control });

  const customerMode = watchedValues.customerMode ?? "existing";
  const customerId = watchedValues.customerId;
  const newCustomer = watchedValues.customer;
  const items = watchedValues.items ?? [];

  const customersById = useMemo(
    () =>
      Object.fromEntries(customers.map((customer) => [customer.id, customer])),
    [customers]
  );

  const deliveryAddress = useMemo(() => {
    if (customerMode === "existing") {
      if (!customerId) {
        return {
          text: "Selecione um cliente para definir a entrega",
          isPlaceholder: true,
        };
      }

      const selectedCustomer = customersById[customerId];
      if (!selectedCustomer) {
        return {
          text: "Selecione um cliente para definir a entrega",
          isPlaceholder: true,
        };
      }

      return {
        text:
          formatAddressParts(selectedCustomer) ??
          "Endereço não informado para este cliente",
        isPlaceholder: false,
      };
    }

    const formattedNewAddress = formatAddressParts({
      street: newCustomer?.street,
      number: newCustomer?.number,
      district: newCustomer?.district,
      complement: newCustomer?.complement,
    });

    if (!formattedNewAddress) {
      return {
        text: "Preencha o endereço do novo cliente",
        isPlaceholder: true,
      };
    }

    return {
      text: formattedNewAddress,
      isPlaceholder: false,
    };
  }, [customerMode, customerId, customersById, newCustomer]);

  const { totalProductsCount, totalAmount } = useMemo(() => {
    let quantitySum = 0;
    let totalInCents = 0;

    for (const item of items) {
      const quantity = Number(item?.quantity || 0);
      if (quantity <= 0) continue;

      quantitySum += quantity;

      const product = item?.productId
        ? productsById[item.productId]
        : undefined;
      if (product) {
        totalInCents += Math.round(product.salePrice * 100) * quantity;
      }
    }

    return {
      totalProductsCount: quantitySum,
      totalAmount: totalInCents / 100,
    };
  }, [items, productsById]);

  const productCountLabel =
    totalProductsCount === 1
      ? "1 produto"
      : `${totalProductsCount} produtos`;

  return (
    <footer className="bg-background/95 supports-backdrop-filter:bg-background/80 sticky bottom-4 z-20 rounded-xl p-4 shadow-lg ring-1 ring-black/5 backdrop-blur-md md:bottom-6 dark:ring-white/10">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="grid min-w-0 flex-1 grid-cols-1 gap-3 sm:grid-cols-12 sm:items-center">
          <div className="flex min-w-0 items-start gap-2.5 sm:col-span-8">
            <MapPin className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0 space-y-0.5">
              <p className="text-muted-foreground text-xs font-medium">
                Endereço de entrega
              </p>
              <p
                title={deliveryAddress.text}
                className={
                  deliveryAddress.isPlaceholder
                    ? "text-muted-foreground truncate text-sm italic"
                    : "truncate text-sm font-medium"
                }
              >
                {deliveryAddress.text}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 sm:col-span-4">
            <PackageCheck className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
            <div className="space-y-0.5">
              <p className="text-muted-foreground text-xs font-medium">
                Volume do pedido
              </p>
              <p className="text-sm font-medium tabular-nums">
                {productCountLabel}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t pt-3 sm:justify-end lg:border-t-0 lg:pt-0">
          <div className="text-left sm:text-right">
            <p className="text-muted-foreground text-xs font-medium">
              Valor total
            </p>
            <p className="text-xl font-bold tracking-tight tabular-nums">
              {currencyFormatter.format(totalAmount)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => router.push("/gestor/orders")}
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              disabled={isPending || items.length === 0}
            >
              {isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isPending ? "Finalizando..." : "Finalizar Pedido"}
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}