import { cache } from "react";
import { headers } from "next/headers";
import { and, asc, eq } from "drizzle-orm";
import { getServerSession } from "next-auth";
import { db } from "@/drizzle";
import { companies } from "@/drizzle/schema";
import { authOptions } from "@/lib/auth";
import { companyIdSchema } from "@/schemas";
import { getCompanyByIdForUserService } from "@/services/company.service";
import type { Company } from "@/types";

export class TenantContextError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TenantContextError";
  }
}

const GESTOR_COMPANY_REGEX = /\/gestor\/([0-9a-f-]{36})(?:\/|$)/i;

async function extractCompanyIdFromReferer(): Promise<string | undefined> {
  const headersList = await headers();
  const referer = headersList.get("referer");
  if (!referer) return undefined;

  const candidate = referer.match(GESTOR_COMPANY_REGEX)?.[1];
  if (!candidate) return undefined;

  const parsed = companyIdSchema.safeParse(candidate);
  return parsed.success ? parsed.data : undefined;
}

export const getAuthorizedCompany = cache(
  async (companyId: string): Promise<Company | null> => {
    const parsedId = companyIdSchema.safeParse(companyId);
    if (!parsedId.success) return null;

    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return null;

    return getCompanyByIdForUserService(parsedId.data, session.user.id);
  }
);

export async function requireCompanyId(
  explicitCompanyId?: string
): Promise<string> {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    throw new TenantContextError("Usuário não autenticado.");
  }

  const targetCompanyId =
    explicitCompanyId ?? (await extractCompanyIdFromReferer());

  if (targetCompanyId) {
    const company = await getAuthorizedCompany(targetCompanyId);
    if (!company) {
      throw new TenantContextError(
        "Distribuidora não encontrada ou sem permissão de acesso."
      );
    }
    return company.id;
  }

  // Fallback seguro para 1:1 caso o navegador omita o cabeçalho Referer
  const [fallbackCompany] = await db
    .select({ id: companies.id })
    .from(companies)
    .where(eq(companies.userId, session.user.id))
    .orderBy(asc(companies.createdAt))
    .limit(1);

  if (!fallbackCompany) {
    throw new TenantContextError(
      "Nenhuma distribuidora cadastrada para este usuário."
    );
  }

  return fallbackCompany.id;
}