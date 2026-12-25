"use client"

import Link from "next/link";
import { ArrowUpRight, Calendar, MapPin, Phone, User } from "lucide-react";
import { OrderStatus } from "@/drizzle/schema";
import { OrderListDTO } from "@/types";
import { Card, CardContent, CardTitle } from "../../ui/card";
import { Skeleton } from "../../ui/skeleton";

type OrderCardProps = {
  data: OrderListDTO;
  href?: string;
  companyId: string
};

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const mapper: Record<OrderStatus, string> = {
  pending: "Pendente",
  cancelled: "Cancelada",
  done: "Concluída",
};

const styleMapper: Record<OrderStatus, string> = {
  pending: "bg-yellow-300",
  cancelled: "bg-red-400",
  done: "bg-green-400",
};

export function OrderCard({ data, href, companyId }: OrderCardProps) {
  const detailsHref = href ?? `/gestor/${companyId}/orders/${data.id}`;
  const { customer } = data;

  return (
    <Card className="flex h-full flex-col justify-between gap-4 p-6 transition-colors hover:border-foreground/20">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <CardTitle className="normal-case flex items-center gap-3 text-base font-bold">
            <span
              className={`${styleMapper[data.status]} h-3 w-3 shrink-0 rounded-full`}
            />
            {mapper[data.status]}
          </CardTitle>

          <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
            <Calendar className="h-3.5 w-3.5 shrink-0" />
            <span>{dateFormatter.format(new Date(data.createdAt))}</span>
          </p>
        </div>

        <Link
          href={detailsHref}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs font-medium transition-colors"
        >
          Detalhes
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <CardContent className="space-y-3 p-0">
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="text-muted-foreground">Valor Total:</span>
          <span className="text-base font-semibold">
            {currencyFormatter.format(data.total)}
          </span>
        </div>

        <div className="bg-muted/70 space-y-2 rounded-md p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 font-medium text-sm">
              <User className="text-muted-foreground h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{customer.name}</span>
            </span>

            {customer.phone && (
              <span className="text-muted-foreground flex shrink-0 items-center gap-1">
                <Phone className="h-3 w-3" />
                {customer.phone}
              </span>
            )}
          </div>

          <div className="text-muted-foreground flex items-start gap-1.5 leading-snug">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <div className="min-w-0">
              <p className="text-foreground/90 truncate font-medium">
                {customer.street}, {customer.number}
              </p>
              <p className="truncate">
                {customer.district}
                {customer.complement ? ` • ${customer.complement}` : ""}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}


export function OrderCardSkeleton() {
  return (
    <Card className="flex h-full flex-col justify-between gap-4 p-6">
      <div className="flex items-start justify-between gap-2">
        <div className="space-y-1">
          <div className="flex h-6 items-center gap-3">
            <Skeleton className="h-3 w-3 shrink-0 rounded-full" />
            <Skeleton className="h-5 w-24" />
          </div>

          <div className="flex h-4 items-center gap-1.5">
            <Skeleton className="h-3.5 w-3.5 shrink-0 rounded-sm" />
            <Skeleton className="h-3.5 w-28" />
          </div>
        </div>

        <Skeleton className="h-4 w-16" />
      </div>

      <CardContent className="space-y-3 p-0">
        <div className="flex h-6 items-center justify-between gap-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-6 w-24" />
        </div>

        <div className="bg-muted/70 space-y-2 rounded-md p-3">
          <div className="flex h-5 items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Skeleton className="bg-foreground/10 h-3.5 w-3.5 shrink-0 rounded-full" />
              <Skeleton className="bg-foreground/10 h-4 w-32" />
            </div>

            <Skeleton className="bg-foreground/10 h-3.5 w-24" />
          </div>

          <div className="flex items-start gap-1.5">
            <Skeleton className="bg-foreground/10 mt-0.5 h-3.5 w-3.5 shrink-0 rounded-sm" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="bg-foreground/10 h-3.5 w-44 max-w-full" />
              <Skeleton className="bg-foreground/10 h-3.5 w-28" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}