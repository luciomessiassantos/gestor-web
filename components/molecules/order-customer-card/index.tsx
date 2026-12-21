"use client";

import { Check, MapPin, Phone } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { Customer } from "@/types";

export type OrderCustomerCardProps = {
  customer: Customer;
  isSelected?: boolean;
  onSelect: (customer: Customer) => void;
};

export function OrderCustomerCard({
  customer,
  isSelected = false,
  onSelect,
}: OrderCustomerCardProps) {
  return (
    <Card
      role="button"
      tabIndex={0}
      aria-pressed={isSelected}
      onClick={() => onSelect(customer)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onSelect(customer);
        }
      }}
      className={cn(
        "flex h-full cursor-pointer flex-col justify-between gap-2.5 p-3.5 transition-colors select-none hover:border-foreground/30",
        isSelected && "border-primary/60 bg-primary/3"
      )}
    >
      <CardHeader className="flex flex-row items-start justify-between gap-2 space-y-0 p-0">
        <div className="min-w-0 space-y-0.5">
          <CardTitle className="truncate text-sm font-semibold">
            {customer.name}
          </CardTitle>
          <CardDescription className="flex items-center gap-1.5 text-xs">
            <Phone className="h-3 w-3 shrink-0" />
            <span className="truncate">
              {customer.phone || "Sem telefone"}
            </span>
          </CardDescription>
        </div>

        {isSelected ? (
          <Badge variant="secondary" className="shrink-0">
            <Check className="mr-1 h-3 w-3" />
            Selecionado
          </Badge>
        ) : (
          <Button
            type="button"
            size="xs"
            variant="outline"
            className="shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(customer);
            }}
          >
            Selecionar
          </Button>
        )}
      </CardHeader>

      <CardContent className="p-0 text-xs">
        <div className="bg-muted/50 flex items-start gap-2 rounded-md p-2">
          <MapPin className="text-muted-foreground mt-0.5 h-3.5 w-3.5 shrink-0" />
          <div className="min-w-0 space-y-0.5 leading-snug">
            <p className="truncate font-medium">
              {customer.street}, {customer.number}
            </p>
            <p className="text-muted-foreground truncate">
              {customer.district}
              {customer.complement ? ` • ${customer.complement}` : ""}
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}