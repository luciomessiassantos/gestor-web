import type { z } from "zod";
import type { OrderStatus } from "./drizzle/schema";
import type {
  CreateOrderItemInput,
  OrderCustomerInput,
  orderCustomerInputSchema,
} from "./schemas";
import type { CompanyRole } from "@/drizzle/schema";

export type { CompanyRole };

export type ActionResult<T> =
  | { success: true; data: T }
  | {
      success: false;
      message: string;
      fieldErrors?: Record<string, string[] | undefined>;
    };

/**
 * Helper para tipar DTOs internos dos services após extrair o companyId da sessão.
 */
export type WithCompanyId<T> = T & { companyId: string };

export interface Company {
  id: string;
  userId: string;
  name: string;
  cnpj: string;
  phone: string;
  email: string;
  cep: string;
  street: string;
  district: string;
  number: string;
  city: string;
  state: string;
  createdAt: Date;
}

export interface ProductTableType {
  id: string;
  companyId: string;
  name: string;
  description: string | null;
  images: string[];
  purchasePrice: number;
  salePrice: number;
  stockQuantity: number;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderProductDTO {
  id: string;
  name: string;
  salePrice: number;
  stockQuantity: number;
}

export interface OrderItem {
  id: string;
  product: OrderProductDTO;
  quantity: number;
  subtotal: number;
}

export interface Customer {
  id: string;
  companyId: string;
  name: string;
  phone: string;
  street: string;
  district: string;
  number: string;
  complement?: string | null;
}

export interface Order {
  id: string;
  companyId: string;
  total: number;
  customer: Customer;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderListDTO {
  id: string;
  companyId: string;
  total: number;
  customer: Customer;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
}

// DTOs
export type CreateOrderInput =
  | {
      customerId: string;
      customer?: undefined;
      items: CreateOrderItemInput[];
    }
  | {
      customerId?: undefined;
      customer: OrderCustomerInput;
      items: CreateOrderItemInput[];
    };

export type CreateOrderDTO =
  | {
      customerId: string;
      customer?: never;
      items: Array<{ productId: string; quantity: number }>;
    }
  | {
      customerId?: never;
      customer: z.output<typeof orderCustomerInputSchema>;
      items: Array<{ productId: string; quantity: number }>;
    };


export type CompanyMembership = {
  company: Company;
  role: CompanyRole;
};