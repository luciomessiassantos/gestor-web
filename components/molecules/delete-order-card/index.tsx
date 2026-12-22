"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteOrderAction } from "@/server-actions/order.actions";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item";
import { cn } from "cn";

export type DeleteOrderCardProps = {
  orderId: string;
};

export function DeleteOrderCard({ orderId }: DeleteOrderCardProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteOrderAction(orderId);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success("Pedido excluído com sucesso.");
      setOpen(false);
      router.replace("/gestor/orders");
    });
  }

  return (
    <Item variant="outline" className="border-red-800/20">
      <ItemMedia
        variant="icon"
        className="border-destructive/30 bg-destructive/10 text-destructive p-2.5 rounded-lg"
      >
        <Trash2 className="h-4 w-4" />
      </ItemMedia>

      <ItemContent>
        <ItemTitle>Excluir pedido</ItemTitle>
        <ItemDescription>
          Remove permanentemente este pedido do sistema. Esta ação não pode ser
          desfeita.
        </ItemDescription>
      </ItemContent>

      <ItemActions>
        <AlertDialog open={open} onOpenChange={setOpen}>
          <AlertDialogTrigger className={"p-2"} render={<Button variant="destructive" size="sm" disabled={isPending}></Button>}>
              Excluir pedido
          </AlertDialogTrigger>

          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar exclusão do pedido?</AlertDialogTitle>
              <AlertDialogDescription>
                Essa ação removerá o pedido permanentemente e não poderá ser
                desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>

            <AlertDialogFooter>
              <AlertDialogCancel disabled={isPending}>
                Cancelar
              </AlertDialogCancel>
              <AlertDialogAction
                disabled={isPending}
                className={cn(
                    buttonVariants({ variant: "destructive" }),
                    "p-2!"
                )}
                onClick={(event) => {
                  event.preventDefault();
                  handleDelete();
                }}
              >
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isPending ? "Excluindo..." : "Sim, excluir pedido"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </ItemActions>
    </Item>
  );
}