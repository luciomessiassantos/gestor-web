import { and, asc, eq } from "drizzle-orm";
import { db } from "@/drizzle";
import {
  companies,
  userCompany,
  users,
  type CompanyRecord,
  type CompanyRole,
  type NewCompanyRecord
} from "@/drizzle/schema";
import type { CompanyMembership } from "@/types";
import { CreateCompanyDTO } from "@/schemas";

export type CompanyMemberDTO = {
  userId: string;
  name: string | null;
  email: string;
  role: CompanyRole;
  createdAt: Date;
};

/**
 * Lista todas as distribuidoras vinculadas ao usuário junto com seu papel (admin | operador).
 */
export async function getUserCompaniesService(
  userId: string
): Promise<CompanyMembership[]> {
  const rows = await db
    .select({
      company: companies,
      role: userCompany.role,
    })
    .from(userCompany)
    .innerJoin(companies, eq(userCompany.companyId, companies.id))
    .where(eq(userCompany.userId, userId))
    .orderBy(asc(companies.name));

  return rows.map((row) => ({
    company: row.company,
    role: row.role,
  }));
}

/**
 * Cria uma nova distribuidora e vincula o usuário criador como "admin" atomicamente.
 */
export async function createCompanyService(
  ownerUserId: string,
  data: CreateCompanyDTO
): Promise<CompanyRecord> {
  return db.transaction(async (tx) => {
    const [createdCompany] = await tx
      .insert(companies)
      .values({ ...data, userId: ownerUserId })
      .returning();

    await tx.insert(userCompany).values({
      userId: ownerUserId,
      companyId: createdCompany.id,
      role: "admin",
    });

    return createdCompany;
  });
}


/**
 * Atualiza os dados cadastrais da distribuidora.
 */
export async function updateCompanyService(
  companyId: string,
  data: Partial<Omit<NewCompanyRecord, "id" | "createdAt" | "updatedAt">>
): Promise<CompanyRecord | null> {
  const [updated] = await db
    .update(companies)
    .set(data)
    .where(eq(companies.id, companyId))
    .returning();

  return updated ?? null;
}

/**
 * Lista os membros (admins e operadores) vinculados a uma distribuidora.
 */
export async function getCompanyMembersService(
  companyId: string
): Promise<CompanyMemberDTO[]> {
  return db
    .select({
      userId: users.id,
      name: users.name,
      email: users.email,
      role: userCompany.role,
      createdAt: userCompany.createdAt,
    })
    .from(userCompany)
    .innerJoin(users, eq(userCompany.userId, users.id))
    .where(eq(userCompany.companyId, companyId))
    .orderBy(asc(users.name));
}

/**
 * Vincula um usuário existente (por e-mail) à distribuidora ou atualiza seu papel.
 */
export async function upsertCompanyMemberByEmailService(
  companyId: string,
  email: string,
  role: CompanyRole
): Promise<{ ok: true } | { ok: false; reason: "USER_NOT_FOUND" }> {
  const normalizedEmail = email.trim().toLowerCase();

  const [targetUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  if (!targetUser) {
    return { ok: false, reason: "USER_NOT_FOUND" };
  }

  await db
    .insert(userCompany)
    .values({
      userId: targetUser.id,
      companyId,
      role,
    })
    .onConflictDoUpdate({
      target: [userCompany.userId, userCompany.companyId],
      set: { role },
    });

  return { ok: true };
}

/**
 * Remove o vínculo de um membro, impedindo que a distribuidora fique sem nenhum admin.
 */
export async function removeCompanyMemberService(
  companyId: string,
  targetUserId: string
): Promise<{ ok: true } | { ok: false; reason: "LAST_ADMIN" }> {
  const admins = await db
    .select({ userId: userCompany.userId })
    .from(userCompany)
    .where(
      and(
        eq(userCompany.companyId, companyId),
        eq(userCompany.role, "admin")
      )
    );

  const isTargetOnlyAdmin =
    admins.length === 1 && admins[0]?.userId === targetUserId;

  if (isTargetOnlyAdmin) {
    return { ok: false, reason: "LAST_ADMIN" };
  }

  await db
    .delete(userCompany)
    .where(
      and(
        eq(userCompany.companyId, companyId),
        eq(userCompany.userId, targetUserId)
      )
    );

  return { ok: true };
}