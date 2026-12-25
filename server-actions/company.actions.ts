"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getServerSession } from "next-auth";
import z from "zod";
import { authOptions } from "@/lib/auth";
import { TenantContextError } from "@/lib/tenant";
import {
  type CreateCompanyInput,
  createCompanySchema,
  type UpdateCompanyInput,
  updateCompanySchema,
} from "@/schemas";
import {
  CompanyDomainError,
  createCompanyService,
  getCompanyByUserIdService,
  updateCompanyService,
} from "@/services/company.service";
import type { ActionResult, Company } from "@/types";

async function requireUserId(): Promise<string> {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    throw new TenantContextError("Usuário não autenticado.");
  }

  return session.user.id;
}

export async function getCurrentCompanyAction(): Promise<
  ActionResult<Company | null>
> {
  try {
    const userId = await requireUserId();
    const company = await getCompanyByUserIdService(userId);

    return { success: true, data: company };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

    console.error("[getCurrentCompanyAction]:", error);
    return {
      success: false,
      message: "Erro ao carregar os dados da distribuidora.",
    };
  }
}

export async function createCompanyAction(
  input: CreateCompanyInput
): Promise<ActionResult<Company>> {
  const parsed = createCompanySchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Dados inválidos para cadastro da distribuidora.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const userId = await requireUserId();
    const company = await createCompanyService({
      ...parsed.data,
      userId,
    });

    updateTag(`company:user:${userId}`);
    revalidatePath("/gestor");

    return { success: true, data: company };
  } catch (error) {
    if (
      error instanceof TenantContextError ||
      error instanceof CompanyDomainError
    ) {
      return { success: false, message: error.message };
    }

    console.error("[createCompanyAction]:", error);
    return {
      success: false,
      message: "Erro interno ao cadastrar a distribuidora. Tente novamente.",
    };
  }
}

export async function updateCompanyAction(
  input: UpdateCompanyInput
): Promise<ActionResult<Company>> {
  const parsed = updateCompanySchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Dados inválidos para atualização da distribuidora.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const userId = await requireUserId();
    const updated = await updateCompanyService({
      ...parsed.data,
      userId,
    });

    if (!updated) {
      return {
        success: false,
        message: "Distribuidora não encontrada.",
      };
    }

    updateTag(`company:user:${userId}`);
    revalidatePath("/gestor");

    return { success: true, data: updated };
  } catch (error) {
    if (
      error instanceof TenantContextError ||
      error instanceof CompanyDomainError
    ) {
      return { success: false, message: error.message };
    }

    console.error("[updateCompanyAction]:", error);
    return {
      success: false,
      message: "Erro interno ao atualizar a distribuidora. Tente novamente.",
    };
  }
}