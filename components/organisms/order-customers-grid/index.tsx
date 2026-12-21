"use client";

import { useMemo, useState } from "react";
import { Search, Users, X } from "lucide-react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import type { Customer } from "@/types";
import { OrderCustomerCard } from "@/components/molecules/order-customer-card";

function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export type OrderCustomersGridProps = {
  customers: Customer[];
  selectedCustomerId?: string | null;
  onSelectCustomer: (customer: Customer | null) => void;
};

export function OrderCustomersGrid({
  customers,
  selectedCustomerId = null,
  onSelectCustomer,
}: OrderCustomersGridProps) {
  const [search, setSearch] = useState("");

  const filteredCustomers = useMemo(() => {
    const query = normalizeText(search.trim());
    if (!query) return customers;

    return customers.filter((customer) => {
      const searchable = normalizeText(
        `${customer.name} ${customer.phone} ${customer.district} ${customer.street}`
      );
      return searchable.includes(query);
    });
  }, [customers, search]);

  function handleSelect(customer: Customer) {
    if (selectedCustomerId === customer.id) {
      onSelectCustomer(null);
      return;
    }

    onSelectCustomer(customer);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <InputGroup className="max-w-sm">
          <InputGroupAddon align="inline-start">
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Pesquisar por nome, telefone ou bairro..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type="button"
                aria-label="Limpar pesquisa"
                onClick={() => setSearch("")}
              >
                <X />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>

        <span className="text-muted-foreground text-xs tabular-nums">
          {filteredCustomers.length} de {customers.length} clientes
        </span>
      </div>

      {filteredCustomers.length === 0 ? (
        <div className="flex h-69 flex-col items-center justify-center rounded-md border border-dashed p-6 text-center">
          <Users className="text-muted-foreground mb-2 h-8 w-8" />
          <p className="text-sm font-medium">Nenhum cliente encontrado</p>
          <p className="text-muted-foreground text-xs">
            {customers.length === 0
              ? "Nenhum cliente cadastrado ainda. Cadastre um novo cliente ao lado."
              : "Tente buscar por outro nome, telefone ou endereço."}
          </p>
        </div>
      ) : (
        <div className="grid max-h-69 auto-rows-33 grid-cols-1 gap-3 overflow-y-auto pr-1 p-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCustomers.map((customer) => (
            <OrderCustomerCard
              key={customer.id}
              customer={customer}
              isSelected={selectedCustomerId === customer.id}
              onSelect={handleSelect}
            />
          ))}
        </div>
      )}
    </div>
  );
}

OrderCustomersGrid.Card = OrderCustomerCard;