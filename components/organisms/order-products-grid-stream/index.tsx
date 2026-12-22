// components/organisms/order-products-grid-stream.tsx
"use client";

import { use } from "react";
import type { OrderProductDTO } from "@/types";
import { OrderProductsGrid, OrderProductsGridProps } from "../order-products-grid";


type OrderProductsGridStreamProps = Omit<OrderProductsGridProps, "products"> & {
  productsPromise: Promise<OrderProductDTO[]>;
};

export function OrderProductsGridStream({
  productsPromise,
  ...props
}: OrderProductsGridStreamProps) {
  const products = use(productsPromise);
  return <OrderProductsGrid products={products} {...props} />;
}