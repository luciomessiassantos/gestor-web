"use server";

import { revalidatePath, updateTag } from "next/cache";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import {
  TenantContextError,
  requireCompanyRole,
} from "@/lib/tenant";
import {
  createCompanyService,
  removeCompanyMemberService,
  updateCompanyService,
  upsertCompanyMemberByEmailService,
} from "@/services/company.service";
import { CreateCompanyInput, createCompanySchema, memberSchema, UpdateCompanyInput, updateCompanySchema } from "@/schemas";

export async function createCompanyAction(input: CreateCompanyInput) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return { success: false, message: "Sessão expirada." };
  }

  const parsed = createCompanySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Dados inválidos.",
    };
  }

  const company = await createCompanyService(session.user.id, {
    ...parsed.data,
    email: parsed.data.email,
  });

  revalidatePath("/gestor");
  return { success: true, company };
}

export async function updateCompanyAction(input: UpdateCompanyInput) {
  try {
    const parsed = updateCompanySchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Dados inválidos.",
      };
    }

    const { id, ...data } = parsed.data;
    await requireCompanyRole(["admin"], id);

    await updateCompanyService(id, data);

    updateTag(`company-${id}`);
    revalidatePath("/gestor");
    revalidatePath(`/gestor/${id}`);
    return { success: true };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Erro ao atualizar distribuidora." };
  }
}

export async function upsertCompanyMemberAction(
  input: z.infer<typeof memberSchema>
) {
  try {
    const parsed = memberSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Dados inválidos.",
      };
    }

    await requireCompanyRole(["admin"], parsed.data.companyId);

    const result = await upsertCompanyMemberByEmailService(
      parsed.data.companyId,
      parsed.data.email,
      parsed.data.role
    );

    if (!result.ok) {
      return {
        success: false,
        message: "Nenhum usuário encontrado com este e-mail.",
      };
    }

    revalidatePath(`/gestor/${parsed.data.companyId}/team`);
    return { success: true };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Erro ao vincular membro." };
  }
}

export async function removeCompanyMemberAction(
  companyId: string,
  targetUserId: string
) {
  try {
    await requireCompanyRole(["admin"], companyId);

    const result = await removeCompanyMemberService(companyId, targetUserId);
    if (!result.ok) {
      return {
        success: false,
        message: "A distribuidora precisa manter pelo menos um administrador.",
      };
    }

    revalidatePath(`/gestor/${companyId}/team`);
    return { success: true };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }
    return { success: false, message: "Erro ao remover membro." };
  }
}