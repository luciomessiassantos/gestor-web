"use server";

import { revalidatePath, updateTag } from "next/cache";
import z from "zod";
import { requireCompanyId, TenantContextError } from "@/lib/tenant";
import {
  type CreateCustomerInput,
  createCustomerSchema,
  customerIdSchema,
  type DeleteCustomerInput,
  deleteCustomerSchema,
  type UpdateCustomerInput,
  updateCustomerSchema,
} from "@/schemas";
import {
  createCustomerService,
  type CustomerDTO,
  type DeleteCustomerResult,
  deleteCustomerService,
  getCustomerByIdService,
  listCustomersService,
  updateCustomerService,
} from "@/services/customer.service";
import type { ActionResult } from "@/types";

export async function createCustomerAction(
  input: CreateCustomerInput
): Promise<ActionResult<CustomerDTO>> {
  const parsed = createCustomerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Dados inválidos para cadastro do cliente.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const companyId = await requireCompanyId();
    const customer = await createCustomerService({
      ...parsed.data,
      companyId,
    });

    updateTag(`customers:${companyId}`);
    revalidatePath("/gestor/customers");

    return { success: true, data: customer };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

    console.error("[createCustomerAction]:", error);
    return {
      success: false,
      message: "Erro interno ao cadastrar o cliente. Tente novamente.",
    };
  }
}

export async function listCustomersAction(
  search?: string
): Promise<ActionResult<CustomerDTO[]>> {
  try {
    const companyId = await requireCompanyId();
    const data = await listCustomersService(companyId, search);

    return { success: true, data };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

    console.error("[listCustomersAction]:", error);
    return {
      success: false,
      message: "Erro ao listar clientes.",
    };
  }
}

export async function getCustomerByIdAction(
  id: string
): Promise<ActionResult<CustomerDTO>> {
  const parsedId = customerIdSchema.safeParse(id);

  if (!parsedId.success) {
    return {
      success: false,
      message: "ID de cliente inválido.",
    };
  }

  try {
    const companyId = await requireCompanyId();
    const customer = await getCustomerByIdService(companyId, parsedId.data);

    if (!customer) {
      return {
        success: false,
        message: "Cliente não encontrado.",
      };
    }

    return { success: true, data: customer };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

    console.error("[getCustomerByIdAction]:", error);
    return {
      success: false,
      message: "Erro ao buscar o cliente.",
    };
  }
}

export async function updateCustomerAction(
  input: UpdateCustomerInput
): Promise<ActionResult<CustomerDTO>> {
  const parsed = updateCustomerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Dados inválidos para atualização do cliente.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const companyId = await requireCompanyId();
    const updated = await updateCustomerService({
      ...parsed.data,
      companyId,
    });

    if (!updated) {
      return {
        success: false,
        message: "Cliente não encontrado.",
      };
    }

    updateTag(`customers:${companyId}`);
    updateTag(`orders:${companyId}`);
    revalidatePath("/gestor/customers");
    revalidatePath("/gestor/orders");

    return { success: true, data: updated };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

    console.error("[updateCustomerAction]:", error);
    return {
      success: false,
      message: "Erro interno ao atualizar o cliente. Tente novamente.",
    };
  }
}

export async function deleteCustomerAction(
  input: DeleteCustomerInput
): Promise<ActionResult<DeleteCustomerResult>> {
  const parsed = deleteCustomerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Parâmetros inválidos para remoção do cliente.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const companyId = await requireCompanyId();
    const result = await deleteCustomerService({
      ...parsed.data,
      companyId,
    });

    if (!result) {
      return {
        success: false,
        message: "Cliente não encontrado.",
      };
    }

    updateTag(`customers:${companyId}`);
    if (result.deletedOrdersCount > 0) {
      updateTag(`orders:${companyId}`);
    }
    revalidatePath("/gestor/customers");
    revalidatePath("/gestor/orders");

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

    console.error("[deleteCustomerAction]:", error);
    return {
      success: false,
      message: "Erro interno ao remover o cliente. Tente novamente.",
    };
  }
}