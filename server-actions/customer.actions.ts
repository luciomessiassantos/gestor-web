"use server";

import { revalidatePath } from "next/cache";
import z from 'zod'
import {
  createCustomerService,
  CustomerDTO,
  DeleteCustomerResult,
  deleteCustomerService,
  getCustomerByIdService,
  listCustomersService,
  updateCustomerService,
} from "@/services/customer.service";
import { CreateCustomerInput, createCustomerSchema, customerIdSchema, DeleteCustomerInput, deleteCustomerSchema, UpdateCustomerInput, updateCustomerSchema } from "@/schemas";
import { ActionResult } from "@/types";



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
    const customer = await createCustomerService(parsed.data);
    revalidatePath("/gestor/customers");

    return { success: true, data: customer };
  } catch (error) {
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
    const data = await listCustomersService(search);
    return { success: true, data };
  } catch (error) {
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
    const customer = await getCustomerByIdService(parsedId.data);

    if (!customer) {
      return {
        success: false,
        message: "Cliente não encontrado.",
      };
    }

    return { success: true, data: customer };
  } catch (error) {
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
    const updated = await updateCustomerService(parsed.data);

    if (!updated) {
      return {
        success: false,
        message: "Cliente não encontrado.",
      };
    }

    revalidatePath("/gestor/customers");
    revalidatePath("/gestor/orders");

    return { success: true, data: updated };
  } catch (error) {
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
    const result = await deleteCustomerService(parsed.data);

    if (!result) {
      return {
        success: false,
        message: "Cliente não encontrado.",
      };
    }

    revalidatePath("/gestor/customers");
    revalidatePath("/gestor/orders");

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("[deleteCustomerAction]:", error);

    return {
      success: false,
      message: "Erro interno ao remover o cliente. Tente novamente.",
    };
  }
}