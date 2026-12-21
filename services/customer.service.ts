import { db } from "@/drizzle";
import { customers, order } from "@/drizzle/schema";
import { AddressVO, CreateCustomerDTO, DeleteCustomerDTO, UpdateCustomerDTO } from "@/schemas";
import { desc, eq, ilike, or } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";

type CustomerRow = typeof customers.$inferSelect;

export type CustomerDTO = {
  id: string;
  name: string;
  phone: string | null;
  address: AddressVO;
  createdAt: Date;
  updatedAt: Date;
};

export type DeleteCustomerResult = {
  deletedCustomerId: string;
  deletedOrdersCount: number;
};

function toCustomerDTO(row: CustomerRow): CustomerDTO {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    address: {
      street: row.street,
      district: row.district,
      number: row.number,
      complement: row.complement,
    },
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export async function createCustomerService(
  data: CreateCustomerDTO
): Promise<CustomerDTO> {
  const [created] = await db
    .insert(customers)
    .values({
      name: data.name,
      phone: data.phone ?? null,
      street: data.address.street,
      district: data.address.district,
      number: data.address.number,
      complement: data.address.complement ?? null,
    })
    .returning();

  if (!created) {
    throw new Error("Falha ao persistir o cliente no banco de dados.");
  }

  return toCustomerDTO(created);
}

export async function listAllCustomersCached(): Promise<CustomerDTO[]> {
  "use cache";
  
  cacheLife("hours");
  cacheTag("customers");

  const rows = await db
    .select()
    .from(customers)
    .orderBy(desc(customers.createdAt));

  return rows.map(toCustomerDTO);
}

export async function listCustomersService(
  search?: string
): Promise<CustomerDTO[]> {
  const allCustomers = await listAllCustomersCached();
  const term = search?.trim().toLowerCase();

  if (!term) return allCustomers;

  return allCustomers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(term) ||
      (customer.phone?.toLowerCase().includes(term) ?? false) ||
      customer.address.district.toLowerCase().includes(term)
  );
}


export async function getCustomerByIdService(
  id: string
): Promise<CustomerDTO | null> {
  const [row] = await db
    .select()
    .from(customers)
    .where(eq(customers.id, id))
    .limit(1);

  return row ? toCustomerDTO(row) : null;
}

export async function updateCustomerService(
  data: UpdateCustomerDTO
): Promise<CustomerDTO | null> {
  const patch: Partial<typeof customers.$inferInsert> = {};

  if (data.name !== undefined) patch.name = data.name;
  if (data.phone !== undefined) patch.phone = data.phone;

  if (data.address) {
    if (data.address.street !== undefined) patch.street = data.address.street;
    if (data.address.district !== undefined) {
      patch.district = data.address.district;
    }
    if (data.address.number !== undefined) patch.number = data.address.number;
    if (data.address.complement !== undefined) {
      patch.complement = data.address.complement;
    }
  }

  if (Object.keys(patch).length === 0) {
    return getCustomerByIdService(data.id);
  }

  const [updated] = await db
    .update(customers)
    .set(patch)
    .where(eq(customers.id, data.id))
    .returning();

  return updated ? toCustomerDTO(updated) : null;
}


export async function deleteCustomerService(
  data: DeleteCustomerDTO
): Promise<DeleteCustomerResult | null> {
  return db.transaction(async (tx) => {
    let deletedOrdersCount = 0;

    if (data.deleteOrderHistory) {
      const deletedOrders = await tx
        .delete(order)
        .where(eq(order.customerId, data.customerId))
        .returning({ id: order.id });

      deletedOrdersCount = deletedOrders.length;
    }

    const [deletedCustomer] = await tx
      .delete(customers)
      .where(eq(customers.id, data.customerId))
      .returning({ id: customers.id });

    if (!deletedCustomer) {
      return null;
    }

    return {
      deletedCustomerId: deletedCustomer.id,
      deletedOrdersCount,
    };
  });
}