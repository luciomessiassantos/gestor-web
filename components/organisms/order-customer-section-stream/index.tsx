// components/organisms/order-customer-section-stream.tsx
"use client";

import { use } from "react";
import type { Customer } from "@/types";
import {
  OrderCustomerSection,
  type OrderCustomerSectionProps,
} from "../order-customer-section";

type OrderCustomerSectionStreamProps = Omit<
  OrderCustomerSectionProps,
  "customers"
> & {
  customersPromise: Promise<Customer[]>;
};

export function OrderCustomerSectionStream({
  customersPromise,
  ...props
}: OrderCustomerSectionStreamProps) {
  const customers = use(customersPromise);
  return <OrderCustomerSection customers={customers} {...props} />;
}