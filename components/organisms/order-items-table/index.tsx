"use client";

import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import type { FieldArrayWithId } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { OrderProductDTO } from "@/types";
import { CreateOrderFormInput } from "@/schemas";

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export type OrderItemField = FieldArrayWithId<
  CreateOrderFormInput,
  "items",
  "id"
>;

export type OrderItemsTableProps = {
  fields: OrderItemField[];
  productsById: Record<string, OrderProductDTO>;
  onUpdateQuantity: (index: number, productId: string, quantity: number) => void;
  onRemove: (index: number) => void;
  errorMessage?: string;
};

export function OrderItemsTable({
  fields,
  productsById,
  onUpdateQuantity,
  onRemove,
  errorMessage,
}: OrderItemsTableProps) {
  if (fields.length === 0) {
    return (
      <div className="space-y-2">
        <div className="flex flex-col items-center justify-center rounded-md border border-dashed p-8 text-center">
          <ShoppingBag className="text-muted-foreground mb-2 h-8 w-8" />
          <p className="text-sm font-medium">Nenhum item adicionado ao pedido</p>
          <p className="text-muted-foreground text-xs">
            Selecione um produto no catálogo acima e clique em{" "}
            <span className="font-medium">Adicionar ao pedido</span>.
          </p>
        </div>

        {errorMessage && (
          <p className="text-destructive text-xs font-medium">{errorMessage}</p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="overflow-hidden rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead className="w-36 text-right">Preço Unitário</TableHead>
              <TableHead className="w-36 text-right">Subtotal</TableHead>
              <TableHead className="w-44 text-right">Quantidade</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {fields.map((field, index) => {
              const product = productsById[field.productId];
              const unitPrice = product?.salePrice ?? 0;
              const maxStock = product?.stockQuantity ?? Infinity;
              const subtotalInCents =
                Math.round(unitPrice * 100) * field.quantity;

              return (
                <TableRow key={field.id}>
                  <TableCell className="font-medium">
                    <div className="space-y-0.5">
                      <p className="leading-snug">
                        {product?.name ?? "Produto indisponível"}
                      </p>
                      {product && (
                        <p className="text-muted-foreground text-xs tabular-nums">
                          Estoque disponível: {product.stockQuantity} un.
                        </p>
                      )}
                    </div>
                  </TableCell>

                  <TableCell className="text-right tabular-nums">
                    {currencyFormatter.format(unitPrice)}
                  </TableCell>

                  <TableCell className="text-right font-medium tabular-nums">
                    {currencyFormatter.format(subtotalInCents / 100)}
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-xs"
                        aria-label={`Diminuir quantidade de ${product?.name ?? "item"}`}
                        disabled={field.quantity <= 1}
                        onClick={() =>
                          onUpdateQuantity(
                            index,
                            field.productId,
                            field.quantity - 1
                          )
                        }
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </Button>

                      <span className="min-w-8 text-center text-sm font-medium tabular-nums">
                        {field.quantity}
                      </span>

                      <Button
                        type="button"
                        variant="outline"
                        size="icon-xs"
                        aria-label={`Aumentar quantidade de ${product?.name ?? "item"}`}
                        disabled={field.quantity >= maxStock}
                        onClick={() =>
                          onUpdateQuantity(
                            index,
                            field.productId,
                            field.quantity + 1
                          )
                        }
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </Button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        aria-label={`Remover ${product?.name ?? "item"} do pedido`}
                        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive ml-1"
                        onClick={() => onRemove(index)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {errorMessage && (
        <p className="text-destructive text-xs font-medium">{errorMessage}</p>
      )}
    </div>
  );
}