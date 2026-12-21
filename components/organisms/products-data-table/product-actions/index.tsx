"use client";

import { useState, useTransition } from "react";
import { MoreHorizontal, Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { deleteProductAction } from "@/server-actions/products.actions";


interface ProductRowActionsProps {
  productId: string;
  productName: string;
}

export function ProductRowActions({
  productId,
  productName,
}: ProductRowActionsProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOrderHistory, setDeleteOrderHistory] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleDialogOpenChange(nextOpen: boolean) {
    if (isPending) return;
    setDialogOpen(nextOpen);
    if (!nextOpen) {
      setDeleteOrderHistory(false);
      setErrorMessage(null);
    }
  }

  function handleConfirmDelete() {
    setErrorMessage(null);

    startTransition(async () => {
      const result = await deleteProductAction({
        productId,
        deleteOrderHistory,
      });

      if (!result.success) {
        setErrorMessage(result.message);
        return;
      }

      setDialogOpen(false);
      setDeleteOrderHistory(false);
    });
  }

  const checkboxId = `delete-orders-${productId}`;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={<Button variant="ghost" className="h-8 w-8 p-0" />}
        >
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem
              className="hover:bg-red-400/25! hover:text-red-800!"
              onClick={() => setDialogOpen(true)}
            >
              <Trash2Icon />
              Excluir
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={dialogOpen} onOpenChange={handleDialogOpenChange}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir produto</DialogTitle>
            <DialogDescription className={"p-4"}>
              Tem certeza que deseja remover <strong>{productName}</strong>?
              Essa ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-start gap-2 py-2">
            <Checkbox
              id={checkboxId}
              checked={deleteOrderHistory}
              disabled={isPending}
              onCheckedChange={(checked) =>
                setDeleteOrderHistory(checked === true)
              }
            />
            <label
              htmlFor={checkboxId}
              className="cursor-pointer text-sm leading-snug select-none"
            >
              Remover também todo o histórico de pedidos associado a este
              produto
            </label>
          </div>

          {errorMessage && (
            <p className="text-sm text-red-600">{errorMessage}</p>
          )}

          <DialogFooter>
            <DialogClose
              render={<Button variant="outline" disabled={isPending} />}
            >
              Cancelar
            </DialogClose>
            <Button
              variant="destructive"
              disabled={isPending}
              onClick={handleConfirmDelete}
            >
              {isPending ? "Excluindo..." : "Confirmar exclusão"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}