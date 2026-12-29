import { cache } from "react";
import { headers } from "next/headers";
import { and, eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { db } from "@/drizzle";
import { companies, userCompany, type CompanyRole } from "@/drizzle/schema";
import { authOptions } from "@/lib/auth";
import type { CompanyMembership } from "@/types";

export class TenantContextError extends Error {
  readonly statusCode: 401 | 403;

  constructor(message: string, statusCode: 401 | 403 = 403) {
    super(message);
    this.name = "TenantContextError";
    this.statusCode = statusCode;
  }
}

/**
 * Todas as requisições de verificação são salvas em cache enquanto o usuário estiver logado
 */

const getCurrentUserId = cache(async (): Promise<string | null> => {
  const session = await getServerSession(authOptions);
  return session?.user?.id ?? null;
});

async function extractCompanyIdFromReferer(): Promise<string | undefined> {
  const headersList = await headers();
  const referer = headersList.get("referer");
  if (!referer) return undefined;

  try {
    const pathname = new URL(referer).pathname;
    const match = pathname.match(/^\/gestor\/([^/]+)/);
    const candidate = match?.[1];

    if (candidate && z.uuid().safeParse(candidate).success) {
      return candidate;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

export const getAuthorizedCompany = cache(
  async (companyId: string): Promise<CompanyMembership | null> => {
    if (!z.uuid().safeParse(companyId).success) {
      return null;
    }

    const userId = await getCurrentUserId();
    if (!userId) {
      return null;
    }

    const [membership] = await db
      .select({
        company: companies,
        role: userCompany.role,
      })
      .from(userCompany)
      .innerJoin(companies, eq(userCompany.companyId, companies.id))
      .where(
        and(
          eq(userCompany.userId, userId),
          eq(userCompany.companyId, companyId)
        )
      )
      .limit(1);

    if (!membership) {
      return null;
    }

    return {
      company: membership.company,
      role: membership.role,
    };
  }
);

export const requireCompanyMembership = cache(
  async (
    explicitCompanyId?: string
  ): Promise<CompanyMembership & { companyId: string }> => {
    const userId = await getCurrentUserId();
    if (!userId) {
      throw new TenantContextError("Sessão expirada ou não autenticada.", 401);
    }

    const resolvedId =
      explicitCompanyId ?? (await extractCompanyIdFromReferer());

    if (resolvedId) {
      const membership = await getAuthorizedCompany(resolvedId);
      if (!membership) {
        throw new TenantContextError(
          "Acesso negado a esta distribuidora.",
          403
        );
      }

      return {
        ...membership,
        companyId: membership.company.id,
      };
    }

    // Fallback seguro: só resolve automaticamente se o usuário pertencer a exatamente 1 empresa
    const memberships = await db
      .select({
        company: companies,
        role: userCompany.role,
      })
      .from(userCompany)
      .innerJoin(companies, eq(userCompany.companyId, companies.id))
      .where(eq(userCompany.userId, userId))
      .limit(2);

    if (memberships.length === 0) {
      throw new TenantContextError(
        "Nenhuma distribuidora vinculada a este usuário.",
        403
      );
    }

    if (memberships.length > 1) {
      throw new TenantContextError(
        "Distribuidora não identificada. Acesse a operação pelo painel da unidade.",
        403
      );
    }

    const [single] = memberships;
    return {
      company: single.company,
      role: single.role,
      companyId: single.company.id,
    };
  }
);

export async function requireCompanyId(
  explicitCompanyId?: string
): Promise<string> {
  const { companyId } = await requireCompanyMembership(explicitCompanyId);
  return companyId;
}

export async function requireCompanyRole(
  allowedRoles: readonly CompanyRole[],
  explicitCompanyId?: string
): Promise<CompanyMembership & { companyId: string }> {
  const membership = await requireCompanyMembership(explicitCompanyId);

  if (!allowedRoles.includes(membership.role)) {
    throw new TenantContextError(
      "Seu perfil não possui permissão para executar esta operação.",
      403
    );
  }

  return membership;
}