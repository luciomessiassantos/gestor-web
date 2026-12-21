import { OrderStatus } from "./drizzle/schema"
import { z } from "zod"
import { orderCustomerInputSchema, CreateOrderItemInput, OrderCustomerInput } from "./schemas"

export type ActionResult<T> =
  | { success: true; data: T }
  | {
      success: false;
      message: string;
      fieldErrors?: Record<string, string[] | undefined>;
    };


export interface ProductTableType {
    id: string
    name: string
    description: string | null
    images: string[]
    purchasePrice: number
    salePrice: number
    stockQuantity: number
    active: boolean
    createdAt: Date
    updatedAt: Date
}

export interface OrderProductDTO {
  id: string;
  name: string;
  salePrice: number;
  stockQuantity: number;
}

export interface OrderItem {
  id: string
  product: OrderProductDTO
  quantity: number
  subtotal: number
}

export interface Customer {
  id: string
  name: string
  phone: string
  street: string
  district: string
  number: string
  complement?: string | null
}

export interface Order {
  id: string
  total: number
  customer: Customer
  status: OrderStatus
  items: OrderItem[]
  createdAt: Date
  updatedAt: Date
}

// DTO para listagem de pedidos
export interface OrderListDTO {
  id: string
  total: number
  customer: Customer
  status: OrderStatus
  createdAt: Date
  updatedAt: Date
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
