import { and, asc, desc, eq, gte, inArray, sql } from "drizzle-orm";
import { db } from "@/drizzle";
import {
  customers,
  order,
  orderItems,
  products,
  type OrderStatus,
} from "@/drizzle/schema";
import type {
  UpdateOrderStatusDTO,
} from "@/schemas";
import type {
    CreateOrderDTO,
  Customer,
  Order,
  OrderItem,
  OrderListDTO,
  OrderProductDTO,
} from "@/types";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { cacheLife, cacheTag } from "next/cache";
import * as schema from "@/drizzle/schema"
import { listProductsService } from "./products.service";
import { listCustomersService } from "./customer.service";


export class OrderDomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "OrderDomainError";
  }
}


export type GroupedOrders = {
  pending: OrderListDTO[];
  others: OrderListDTO[];
  all: OrderListDTO[];
};


const ALLOWED_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["done", "cancelled"],
  done: [],
  cancelled: [],
};

function toCents(value: string | number): number {
  return Math.round(Number(value) * 100);
}

function centsToMoneyString(cents: number): string {
  return (cents / 100).toFixed(2);
}

type RawOrderWithRelations = {
  id: string;
  total: string;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
  customer: {
    id: string;
    name: string;
    phone: string | null;
    street: string;
    district: string;
    number: string;
    complement: string | null;
  } | null;
  items: Array<{
    id: string;
    quantity: number;
    subtotal: string;
    product: {
      id: string;
      name: string;
      salePrice: string;
      stockQuantity: number; // mudança
    } | null;
  }>;
};

type RawOrderForListing = {
  id: string;
  total: string;
  status: OrderStatus;
  createdAt: Date;
  updatedAt: Date;
  customer: {
    id: string;
    name: string;
    phone: string | null;
    street: string;
    district: string;
    number: string;
    complement: string | null;
  } | null;
};


function mapCustomer(row: RawOrderWithRelations["customer"]): Customer {
  if (!row) {
    return {
      id: "",
      name: "Cliente removido",
      phone: "",
      street: "-",
      district: "-",
      number: "-",
      complement: null,
    };
  }

  return {
    id: row.id,
    name: row.name,
    phone: row.phone ?? "",
    street: row.street,
    district: row.district,
    number: row.number,
    complement: row.complement,
  };
}

function mapOrderItem(row: RawOrderWithRelations["items"][number]): OrderItem {
  const product: OrderProductDTO = row.product
    ? {
        id: row.product.id,
        name: row.product.name,
        salePrice: Number(row.product.salePrice),
        stockQuantity: row.product.stockQuantity,
      }
    : {
        id: "",
        name: "Produto removido",
        salePrice: 0,
        stockQuantity: 0,
      };

  return {
    id: row.id,
    product,
    quantity: row.quantity,
    subtotal: Number(row.subtotal),
  };
}

function mapOrder(row: RawOrderWithRelations): Order {
  return {
    id: row.id,
    total: Number(row.total),
    customer: mapCustomer(row.customer),
    status: row.status,
    items: row.items.map(mapOrderItem),
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}



// Usado para listagens
// carregar os produtos na listagem não é necessário
function mapOrderForListing(row: RawOrderForListing): OrderListDTO {
  return {
    id: row.id,
    total: Number(row.total),
    customer: mapCustomer(row.customer),
    status: row.status,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}


/**
 * Rota: /order (destaca pedidos pendentes e mantém os demais logo abaixo)
 */
export async function listOrdersService(): Promise<GroupedOrders> {
  "use cache";
  cacheLife("hours");
  cacheTag("orders");

  const client = postgres(process.env.DATABASE_URL!, {
    prepare: false,
    max: 1,
    idle_timeout: 5,
  });

  try {
    const scopedDb = drizzle(client, { schema });

    const rows = await scopedDb.query.order.findMany({
      with: {
        customer: true,
      },
      orderBy: [desc(order.createdAt)],
    });

    const all = rows.map(mapOrderForListing);
    const pending: OrderListDTO[] = [];
    const others: OrderListDTO[] = [];

    for (const current of all) {
      if (current.status === "pending") {
        pending.push(current);
      } else {
        others.push(current);
      }
    }

    return { pending, others, all };
  } finally {
    await client.end({ timeout: 5 });
  }
}

/**
 * Rota: /order/[orderId]
 */
export async function getOrderByIdService(
  orderId: string
): Promise<Order | null> {
  
  "use cache";
  cacheTag("orders", `order-${orderId}`);

  const row = await db.query.order.findFirst({
    where: eq(order.id, orderId),
    with: {
      customer: true,
      items: {
        with: {
          product: {
            columns: {
              id: true,
              name: true,
              salePrice: true,
              stockQuantity: true,
            },
          },
        },
      },
    },
  });

  return row ? mapOrder(row) : null;
}


/**
 * Rota: /order/new (catálogo enxuto para seleção de produtos no formulário)
 */
export async function listAvailableOrderProductsService(): Promise<
  OrderProductDTO[]
> {
  const allProducts = await listProductsService();

  return allProducts
    .filter((product) => product.active && product.stockQuantity >= 1)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    .map((product) => ({
      id: product.id,
      name: product.name,
      salePrice: Number(product.salePrice),
      stockQuantity: product.stockQuantity,
    }));
}



/**
 * Serviço helper para listar clientes disponíveis para o pedido
 * @returns 
 */
export async function listSelectableCustomersService(): Promise<Customer[]> {
  const allCustomers = await listCustomersService();

  return allCustomers
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"))
    .map((customer) => ({
      id: customer.id,
      name: customer.name,
      phone: customer.phone ?? "",
      street: customer.address.street,
      district: customer.address.district,
      number: customer.address.number,
      complement: customer.address.complement,
    }));
}



/**
 * Rota: /order/new (reutiliza cliente existente ou cria um novo na mesma transação)
 */
export async function createOrderService(data: CreateOrderDTO): Promise<Order> {
  return db.transaction(async (tx) => {
    let existingCustomer: NonNullable<RawOrderWithRelations["customer"]> | null =
      null;

    if (data.customerId !== undefined) {
      const [found] = await tx
        .select({
          id: customers.id,
          name: customers.name,
          phone: customers.phone,
          street: customers.street,
          district: customers.district,
          number: customers.number,
          complement: customers.complement,
        })
        .from(customers)
        .where(eq(customers.id, data.customerId))
        .limit(1);

      if (!found) {
        throw new OrderDomainError("Cliente selecionado não encontrado.");
      }

      existingCustomer = found;
    }

    const productIds = data.items.map((item) => item.productId);

    const catalogRows = await tx
      .select({
        id: products.id,
        name: products.name,
        salePrice: products.salePrice,
        stockQuantity: products.stockQuantity,
        active: products.active,
      })
      .from(products)
      .where(inArray(products.id, productIds));

    const catalogMap = new Map(catalogRows.map((row) => [row.id, row]));

    let totalCents = 0;
    const preparedItems: Array<{
      product: OrderProductDTO;
      quantity: number;
      subtotalCents: number;
    }> = [];

    for (const item of data.items) {
      const catalogProduct = catalogMap.get(item.productId);

      if (!catalogProduct || !catalogProduct.active) {
        throw new OrderDomainError(
          "Um dos produtos selecionados não existe ou está inativo."
        );
      }

      const [debited] = await tx
        .update(products)
        .set({
          stockQuantity: sql`${products.stockQuantity} - ${item.quantity}`,
        })
        .where(
          and(
            eq(products.id, item.productId),
            gte(products.stockQuantity, item.quantity)
          )
        )
        .returning({ id: products.id });

      if (!debited) {
        throw new OrderDomainError(
          `Estoque insuficiente para o produto "${catalogProduct.name}".`
        );
      }

      const unitPriceCents = toCents(catalogProduct.salePrice);
      const subtotalCents = unitPriceCents * item.quantity;
      totalCents += subtotalCents;

      preparedItems.push({
        product: {
          id: catalogProduct.id,
          name: catalogProduct.name,
          salePrice: Number(catalogProduct.salePrice),
          stockQuantity: catalogProduct.stockQuantity
        },
        quantity: item.quantity,
        subtotalCents,
      });
    }

    let resolvedCustomer = existingCustomer;

    if (!resolvedCustomer) {
      const [createdCustomer] = await tx
        .insert(customers)
        .values({
          name: data.customer!.name,
          phone: data.customer!.phone,
          street: data.customer!.street,
          district: data.customer!.district,
          number: data.customer!.number,
          complement: data.customer!.complement ?? null,
        })
        .returning({
          id: customers.id,
          name: customers.name,
          phone: customers.phone,
          street: customers.street,
          district: customers.district,
          number: customers.number,
          complement: customers.complement,
        });

      if (!createdCustomer) {
        throw new Error("Falha ao registrar os dados do cliente.");
      }

      resolvedCustomer = createdCustomer;
    }

    const [createdOrder] = await tx
      .insert(order)
      .values({
        customerId: resolvedCustomer.id,
        status: "pending",
        total: centsToMoneyString(totalCents),
      })
      .returning();

    if (!createdOrder) {
      throw new Error("Falha ao registrar o pedido.");
    }

    const insertedItems = await tx
      .insert(orderItems)
      .values(
        preparedItems.map((entry) => ({
          orderId: createdOrder.id,
          productId: entry.product.id,
          quantity: entry.quantity,
          subtotal: centsToMoneyString(entry.subtotalCents),
        }))
      )
      .returning({
        id: orderItems.id,
        quantity: orderItems.quantity,
        subtotal: orderItems.subtotal,
      });

    const hydratedItems: OrderItem[] = insertedItems.map((row, index) => ({
      id: row.id,
      product: preparedItems[index].product,
      quantity: row.quantity,
      subtotal: Number(row.subtotal),
    }));

    return {
      id: createdOrder.id,
      total: Number(createdOrder.total),
      customer: mapCustomer(resolvedCustomer),
      status: createdOrder.status,
      items: hydratedItems,
      createdAt: createdOrder.createdAt,
      updatedAt: createdOrder.updatedAt,
    };
  });
}




/**
 * Rota: /order/[orderId] e ações rápidas em /order
 */
export async function updateOrderStatusService(
  data: UpdateOrderStatusDTO
): Promise<Order | null> {
  const updatedId = await db.transaction(async (tx) => {
    const existing = await tx.query.order.findFirst({
      where: eq(order.id, data.orderId),
      with: {
        items: {
          columns: {
            productId: true,
            quantity: true,
          },
        },
      },
    });

    if (!existing) {
      return null;
    }

    if (existing.status === data.status) {
      return existing.id;
    }

    if (!ALLOWED_TRANSITIONS[existing.status].includes(data.status)) {
      throw new OrderDomainError(
        `Não é possível alterar um pedido de "${existing.status}" para "${data.status}".`
      );
    }

    await tx
      .update(order)
      .set({ status: data.status })
      .where(eq(order.id, existing.id));

      // Caso o pedido seja cancelado, o estoque é reposto de imediato
    if (data.status === "cancelled") {
      for (const item of existing.items) {
        if (!item.productId) continue;

        await tx
          .update(products)
          .set({
            stockQuantity: sql`${products.stockQuantity} + ${item.quantity}`,
          })
          .where(eq(products.id, item.productId));
      }
    }

    return existing.id;
  });

  if (!updatedId) {
    return null;
  }

  return getOrderByIdService(updatedId);
}



/**
 * Exclusão de pedido (repõe estoque se ainda estiver pendente)
 */
export async function deleteOrderService(
  orderId: string
): Promise<{ id: string } | null> {
  return db.transaction(async (tx) => {
    const existing = await tx.query.order.findFirst({
      where: eq(order.id, orderId),
      with: {
        items: {
          columns: {
            productId: true,
            quantity: true,
          },
        },
      },
    });

    if (!existing) {
      return null;
    }

    if (existing.status === "pending") {
      for (const item of existing.items) {
        if (!item.productId) continue;

        await tx
          .update(products)
          .set({
            stockQuantity: sql`${products.stockQuantity} + ${item.quantity}`,
          })
          .where(eq(products.id, item.productId));
      }
    }

    const [deleted] = await tx
      .delete(order)
      .where(eq(order.id, orderId))
      .returning({ id: order.id });

    return deleted ?? null;
  });
}