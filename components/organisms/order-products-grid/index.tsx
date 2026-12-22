"use client";

import { useMemo, useState } from "react";
import { PackageOpen, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import type { OrderProductDTO } from "@/types";
import { OrderProductCard } from "@/components/molecules/order-product-card";
import { Skeleton } from "@/components/ui/skeleton";

function normalizeText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export type OrderProductsGridProps = {
  products: OrderProductDTO[];
  onAddProduct: (product: OrderProductDTO) => void;
  addedProductIds?: string[];
};

export function OrderProductsGrid({
  products,
  onAddProduct,
  addedProductIds = [],
}: OrderProductsGridProps) {
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] =
    useState<OrderProductDTO | null>(null);

  const addedIdsSet = useMemo(
    () => new Set(addedProductIds),
    [addedProductIds]
  );

  const filteredProducts = useMemo(() => {
    const query = normalizeText(search.trim());
    if (!query) return products;

    return products.filter((product) =>
      normalizeText(product.name).includes(query)
    );
  }, [products, search]);

  // Mantém a seleção sincronizada com os itens visíveis no filtro atual
  const activeSelectedProduct = useMemo(() => {
    if (!selectedProduct) return null;
    return (
      filteredProducts.find((product) => product.id === selectedProduct.id) ??
      null
    );
  }, [filteredProducts, selectedProduct]);

  function handleSelectProduct(product: OrderProductDTO) {
    setSelectedProduct((current) =>
      current?.id === product.id ? null : product
    );
  }

  function handleAddClick() {
    if (!activeSelectedProduct) return;
    onAddProduct(activeSelectedProduct);
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <InputGroup className="min-w-55 flex-1 sm:max-w-sm">
          <InputGroupAddon align="inline-start">
            <Search />
          </InputGroupAddon>
          <InputGroupInput
            placeholder="Pesquisar produto disponível..."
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

        <Button
          type="button"
          disabled={!activeSelectedProduct}
          onClick={handleAddClick}
          className="ml-auto shrink-0"
        >
          <Plus className="mr-2 h-4 w-4" />
          Adicionar ao pedido
        </Button>
      </div>

      {filteredProducts.length === 0 ? (
        <div className="flex h-63 flex-col items-center justify-center rounded-md border border-dashed p-6 text-center">
          <PackageOpen className="text-muted-foreground mb-2 h-8 w-8" />
          <p className="text-sm font-medium">Nenhum produto encontrado</p>
          <p className="text-muted-foreground text-xs">
            {products.length === 0
              ? "Não há produtos ativos com estoque disponível."
              : "Tente buscar por outro termo."}
          </p>
        </div>
      ) : (
        <div className="grid max-h-63 auto-rows-29 grid-cols-1 gap-3 overflow-y-auto pr-1 p-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <OrderProductCard
              key={product.id}
              product={product}
              isSelected={activeSelectedProduct?.id === product.id}
              isAdded={addedIdsSet.has(product.id)}
              onSelect={handleSelectProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
}

OrderProductsGrid.Card = OrderProductCard;



export type OrderProductsGridSkeletonProps = {
  count?: number;
};

export function OrderProductsGridSkeleton({
  count = 6,
}: OrderProductsGridSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Carregando produtos disponíveis"
      className="space-y-3"
    >
      {/* Barra superior: campo de busca + botão "Adicionar ao pedido" */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-9 min-w-55 flex-1 sm:max-w-sm" />
        <Skeleton className="ml-auto h-9 w-44 shrink-0" />
      </div>

      {/* Grade de produtos com as mesmas dimensões do container real */}
      <div className="grid max-h-63 auto-rows-29 grid-cols-1 gap-3 overflow-hidden p-4 pr-1 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }).map((_, index) => (
          <div
            key={index}
            className="flex h-full flex-col justify-between rounded-lg border p-3"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-12 rounded-full" />
              </div>
              <Skeleton className="h-3 w-1/2" />
            </div>

            <div className="flex items-center justify-between pt-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3 w-14" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}