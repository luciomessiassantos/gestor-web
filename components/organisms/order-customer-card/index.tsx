import { UserX } from "lucide-react";
import { CopyButton } from "@/components/atoms/copy-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Customer } from "@/types";

export type OrderCustomerCardProps = {
  customer: Customer | null;
};

export function OrderCustomerCard({ customer }: OrderCustomerCardProps) {
  if (!customer) {
    return (
      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle className="text-base font-semibold">Cliente</CardTitle>
        </CardHeader>
        <CardContent className="flex items-start gap-3 pt-5 text-sm">
          <UserX className="text-muted-foreground mt-0.5 h-4 w-4 shrink-0" />
          <p className="text-muted-foreground text-xs leading-relaxed">
            O cadastro deste cliente foi removido após o registro do pedido.
          </p>
        </CardContent>
      </Card>
    );
  }

  const initial = customer.name.trim().charAt(0).toUpperCase() || "?";
  const fullAddress = [
    `${customer.street}, ${customer.number}`,
    customer.district,
    customer.complement,
  ]
    .filter(Boolean)
    .join(" - ");

  return (
    <Card>
      <CardHeader className="border-b pb-4">
        <CardTitle className="text-base font-semibold">Cliente</CardTitle>
      </CardHeader>

      <CardContent className="divide-border divide-y pt-2 text-sm">
        <div className="flex items-center gap-3 py-3.5">
          <span className="text-muted-foreground w-20 shrink-0 text-xs">
            Nome
          </span>
          <div className="flex min-w-0 items-center gap-2">
            <span className="bg-muted text-foreground flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium">
              {initial}
            </span>
            <span className="truncate font-medium">{customer.name}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="text-muted-foreground w-20 shrink-0 text-xs">
              Contato
            </span>
            <span className="truncate tabular-nums">{customer.phone}</span>
          </div>
          <CopyButton value={customer.phone} label="Copiar telefone" />
        </div>

        <div className="flex items-start justify-between gap-3 py-3.5 pb-1">
          <div className="flex min-w-0 items-start gap-3">
            <span className="text-muted-foreground mt-0.5 w-20 shrink-0 text-xs">
              Endereço
            </span>
            <div className="text-muted-foreground space-y-0.5 text-xs leading-relaxed">
              <p className="text-foreground font-medium">
                {customer.street}, {customer.number}
              </p>
              <p>{customer.district}</p>
              {customer.complement && <p>{customer.complement}</p>}
            </div>
          </div>
          <CopyButton value={fullAddress} label="Copiar endereço completo" />
        </div>
      </CardContent>
    </Card>
  );
}