"use server";

import { revalidatePath, updateTag } from "next/cache";
import z from "zod";
import {
  requireCompanyId,
  TenantContextError,
} from "@/lib/tenant";
import {
  createOrderSchema,
  orderIdSchema,
  updateOrderStatusSchema,
  type UpdateOrderStatusDTO,
} from "@/schemas";
import {
  createOrderService,
  deleteOrderService,
  getOrderByIdService,
  type GroupedOrders,
  listAvailableOrderProductsService,
  listOrdersService,
  listSelectableCustomersService,
  OrderDomainError,
  updateOrderStatusService,
} from "@/services/order.service";
import type {
  ActionResult,
  CreateOrderInput,
  Customer,
  Order,
  OrderProductDTO,
} from "@/types";

export async function listOrdersAction(): Promise<ActionResult<GroupedOrders>> {
  try {
    const companyId = await requireCompanyId();
    const data = await listOrdersService(companyId);

    return { success: true, data };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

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
    const companyId = await requireCompanyId();
    const found = await getOrderByIdService(companyId, parsed.data);

    if (!found) {
      return {
        success: false,
        message: "Pedido não encontrado.",
      };
    }

    return { success: true, data: found };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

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
    const companyId = await requireCompanyId();
    const data = await listSelectableCustomersService(companyId);

    return { success: true, data };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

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
    const companyId = await requireCompanyId();
    const data = await listAvailableOrderProductsService(companyId);

    return { success: true, data };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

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
    const companyId = await requireCompanyId();
    const created = await createOrderService({
      ...parsed.data,
      companyId,
    });

    updateTag(`orders:${companyId}`);
    updateTag(`products:${companyId}`);

    if (parsed.data.customer !== undefined) {
      updateTag(`customers:${companyId}`);
      revalidatePath("/gestor/customers");
    }

    revalidatePath("/gestor/orders");
    revalidatePath("/gestor/products");

    return { success: true, data: created };
  } catch (error) {
    if (
      error instanceof TenantContextError ||
      error instanceof OrderDomainError
    ) {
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
    const companyId = await requireCompanyId();
    const updated = await updateOrderStatusService({
      ...parsed.data,
      companyId,
    });

    if (!updated) {
      return {
        success: false,
        message: "Pedido não encontrado.",
      };
    }

    updateTag(`orders:${companyId}`);
    updateTag(`order-${updated.id}`);

    if (updated.status === "cancelled") {
      updateTag(`products:${companyId}`);
      revalidatePath("/gestor/products");
    }

    revalidatePath("/gestor/orders");
    revalidatePath(`/gestor/orders/${updated.id}`);

    return { success: true, data: updated };
  } catch (error) {
    if (
      error instanceof TenantContextError ||
      error instanceof OrderDomainError
    ) {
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
    const companyId = await requireCompanyId();
    const deleted = await deleteOrderService(companyId, parsed.data);

    if (!deleted) {
      return {
        success: false,
        message: "Pedido não encontrado.",
      };
    }

    updateTag(`orders:${companyId}`);
    updateTag(`order-${parsed.data}`);
    updateTag(`products:${companyId}`);
    revalidatePath("/gestor/orders");
    revalidatePath("/gestor/products");

    return { success: true, data: deleted };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

    console.error("[deleteOrderAction]:", error);
    return {
      success: false,
      message: "Erro interno ao excluir o pedido. Tente novamente.",
    };
  }
}