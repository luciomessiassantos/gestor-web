"use server";

import { revalidatePath, updateTag } from "next/cache";
import {
  createOrderFormSchema,
  createOrderSchema,
  orderIdSchema,
  updateOrderStatusSchema,
  type CreateOrderFormInput,
  type UpdateOrderStatusDTO,
} from "@/schemas";
import {
  OrderDomainError,
  createOrderService,
  deleteOrderService,
  getOrderByIdService,
  listAvailableOrderProductsService,
  listOrdersService,
  listSelectableCustomersService,
  updateOrderStatusService,
  type GroupedOrders,
} from "@/services/order.service";
import type { ActionResult, CreateOrderInput, Customer, Order, OrderProductDTO } from "@/types";
import z from "zod";




export async function listOrdersAction(): Promise<ActionResult<GroupedOrders>> {
  try {
    const data = await listOrdersService();
    return { success: true, data };
  } catch (error) {
    console.error("[listOrdersAction]:", error);
    return {
      success: false,
      message: "Erro ao carregar a lista de pedidos.",
    };
  }
}


export async function getOrderByIdAction(
  orderId: string
): Promise<ActionResult<Order>> {
  const parsed = orderIdSchema.safeParse(orderId);

  if (!parsed.success) {
    return {
      success: false,
      message: "ID de pedido inválido.",
    };
  }

  try {
    const found = await getOrderByIdService(parsed.data);

    if (!found) {
      return {
        success: false,
        message: "Pedido não encontrado.",
      };
    }

    return { success: true, data: found };
  } catch (error) {
    console.error("[getOrderByIdAction]:", error);
    return {
      success: false,
      message: "Erro ao buscar detalhes do pedido.",
    };
  }
}


export async function listSelectableCustomersAction(): Promise<
  ActionResult<Customer[]>
> {
  try {
    const data = await listSelectableCustomersService();
    return { success: true, data };
  } catch (error) {
    console.error("[listSelectableCustomersAction]:", error);
    return {
      success: false,
      message: "Erro ao carregar a lista de clientes.",
    };
  }
}

export async function listAvailableOrderProductsAction(): Promise<
  ActionResult<OrderProductDTO[]>
> {
  try {
    const data = await listAvailableOrderProductsService();
    return { success: true, data };
  } catch (error) {
    console.error("[listAvailableOrderProductsAction]:", error);
    return {
      success: false,
      message: "Erro ao carregar os produtos disponíveis.",
    };
  }
}


export async function createOrderAction(
  input: CreateOrderInput
): Promise<ActionResult<Order>> {
  const parsed = createOrderSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Dados inválidos para criação do pedido.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const created = await createOrderService(parsed.data);

    updateTag("orders");
    updateTag("products");
    updateTag("customers");
    revalidatePath("/gestor/orders");

    return { success: true, data: created };
  } catch (error) {
    if (error instanceof OrderDomainError) {
      return {
        success: false,
        message: error.message,
      };
    }

    console.error("[createOrderAction]:", error);
    return {
      success: false,
      message: "Erro interno ao registrar o pedido. Tente novamente.",
    };
  }
}

export async function updateOrderStatusAction(
  input: UpdateOrderStatusDTO
): Promise<ActionResult<Order>> {
  const parsed = updateOrderStatusSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Parâmetros inválidos para atualizar o status.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const updated = await updateOrderStatusService(parsed.data);

    if (!updated) {
      return {
        success: false,
        message: "Pedido não encontrado.",
      };
    }

    updateTag("orders");
    updateTag("products");
    revalidatePath("/gestor/orders");
    revalidatePath(`/gestor/orders/${updated.id}`);

    return { success: true, data: updated };
  } catch (error) {
    if (error instanceof OrderDomainError) {
      return {
        success: false,
        message: error.message,
      };
    }

    console.error("[updateOrderStatusAction]:", error);
    return {
      success: false,
      message: "Erro interno ao atualizar o status do pedido.",
    };
  }
}

export async function deleteOrderAction(
  orderId: string
): Promise<ActionResult<{ id: string }>> {
  const parsed = orderIdSchema.safeParse(orderId);

  if (!parsed.success) {
    return {
      success: false,
      message: "ID de pedido inválido.",
    };
  }

  try {
    const deleted = await deleteOrderService(parsed.data);

    if (!deleted) {
      return {
        success: false,
        message: "Pedido não encontrado.",
      };
    }

    updateTag("orders");
    updateTag("products");
    revalidatePath("/gestor/orders");

    return { success: true, data: deleted };
  } catch (error) {
    console.error("[deleteOrderAction]:", error);
    return {
      success: false,
      message: "Erro interno ao excluir o pedido. Tente novamente.",
    };
  }
}