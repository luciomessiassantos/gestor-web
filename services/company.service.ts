import { and, asc, eq } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/drizzle";
import { companies, type CompanyRecord } from "@/drizzle/schema";
import type { CreateCompanyDTO, UpdateCompanyDTO } from "@/schemas";
import type { Company } from "@/types";

export class CompanyDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "CompanyDomainError";
  }
}

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;

  const err = error as { code?: string; cause?: { code?: string } };
  return err.code === "23505" || err.cause?.code === "23505";
}

function toCompanyDTO(row: CompanyRecord): Company {
  return {
    id: row.id,
    userId: row.userId,
    name: row.name,
    cnpj: row.cnpj,
    phone: row.phone,
    email: row.email,
    cep: row.cep,
    street: row.street,
    district: row.district,
    number: row.number,
    city: row.city,
    state: row.state,
    createdAt: row.createdAt,
  };
}


export async function listCompaniesByUserIdService(
  userId: string
): Promise<Company[]> {
  "use cache";

  cacheLife("hours");
  cacheTag("companies", `company:user:${userId}`);

  const rows = await db
    .select()
    .from(companies)
    .where(eq(companies.userId, userId))
    .orderBy(asc(companies.createdAt));

  return rows.map(toCompanyDTO);
}

export async function getCompanyByIdForUserService(
  companyId: string,
  userId: string
): Promise<Company | null> {
  "use cache";

  cacheLife("hours");
  cacheTag("companies", `company:user:${userId}`, `company:${companyId}`);

  const [row] = await db
    .select()
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.userId, userId)))
    .limit(1);

  return row ? toCompanyDTO(row) : null;
}

export async function getCompanyByUserIdService(
  userId: string
): Promise<Company | null> {
  "use cache";

  cacheLife("hours");
  cacheTag("companies", `company:user:${userId}`);

  const [row] = await db
    .select()
    .from(companies)
    .where(eq(companies.userId, userId))
    .orderBy(asc(companies.createdAt))
    .limit(1);

  return row ? toCompanyDTO(row) : null;
}

export async function createCompanyService(
  data: CreateCompanyDTO & { userId: string }
): Promise<Company> {
  // Regra temporária 1:1 (remover este bloco ao migrar para 1:N)
  const [existingForUser] = await db
    .select({ id: companies.id })
    .from(companies)
    .where(eq(companies.userId, data.userId))
    .limit(1);

  if (existingForUser) {
    throw new CompanyDomainError(
      "Este usuário já possui uma distribuidora cadastrada."
    );
  }

  try {
const [created] = await db
  .insert(companies)
  .values({
    userId: data.userId,
    name: data.name,
    cnpj: data.cnpj,
    phone: data.phone,
    email: data.email,
    cep: data.cep,
    street: data.street,
    district: data.district,
    number: data.number,
    city: data.city,
    state: data.state,
  })
  .returning();

    if (!created) {
      throw new Error("Falha ao persistir a distribuidora no banco de dados.");
    }

    return toCompanyDTO(created);
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new CompanyDomainError(
        "Já existe uma distribuidora cadastrada com este CNPJ."
      );
    }

    throw error;
  }
}

export async function updateCompanyService(
  data: UpdateCompanyDTO & { userId: string }
): Promise<Company | null> {
  const { id, userId, ...fields } = data;
  const hasChanges = Object.values(fields).some((value) => value !== undefined);

  if (!hasChanges) {
    const [current] = await db
      .select()
      .from(companies)
      .where(and(eq(companies.id, id), eq(companies.userId, userId)))
      .limit(1);

    return current ? toCompanyDTO(current) : null;
  }

  try {
    const [updated] = await db
      .update(companies)
      .set(fields)
      .where(and(eq(companies.id, id), eq(companies.userId, userId)))
      .returning();

    return updated ? toCompanyDTO(updated) : null;
  } catch (error) {
    if (isUniqueViolation(error)) {
      throw new CompanyDomainError(
        "Já existe uma distribuidora cadastrada com este CNPJ."
      );
    }

    throw error;
  }
}