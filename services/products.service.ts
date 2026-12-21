import { desc, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/drizzle";
import { order, orderItems, products } from "@/drizzle/schema";
import { CreateProductDTO, DeleteProductDTO } from "@/schemas";
import { filesService } from "./files.service";
import { cacheLife, cacheTag, updateTag } from "next/cache";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "@/drizzle/schema"

export type ProductRecord = typeof products.$inferSelect;

export type ProductUpdateRecord = {
  id: string;
  name?: string;
  description?: string | null;
  imagesToAdd?: string[] | null;
  imagesToRemove?: string[] | null;
  purchasePrice?: string;
  salePrice?: string;
  stockQuantity?: number;
  active?: boolean;
};

export type DeleteProductResult = {
  deletedProductId: string;
  deletedOrdersCount: number;
};


export async function listProductsService(): Promise<ProductRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");

  const client = postgres(process.env.DATABASE_URL!, {
    prepare: false,
    max: 1,
    idle_timeout: 5,
  });

  try {
    const scopedDb = drizzle(client, { schema });

    return await scopedDb
      .select({
        id: products.id,
        name: products.name,
        description: products.description,
        images: products.images,
        purchasePrice: products.purchasePrice,
        salePrice: products.salePrice,
        stockQuantity: products.stockQuantity,
        active: products.active,
        createdAt: products.createdAt,
        updatedAt: products.updatedAt
      })
      .from(products)
      .orderBy(desc(products.createdAt));
  } finally {
    await client.end({ timeout: 5 });
  }
}


export async function createProductService(
  data: CreateProductDTO
): Promise<ProductRecord> {
  const [createdProduct] = await db
    .insert(products)
    .values({
      name: data.name,
      description: data.description,
      images: data.images,
      purchasePrice: data.purchasePrice.toFixed(2),
      salePrice: data.salePrice.toFixed(2),
      stockQuantity: data.stockQuantity,
      active: data.active,
    })
    .returning();

  if (!createdProduct) {
    throw new Error("Falha ao persistir o produto no banco de dados.");
  }

  return createdProduct;
}

export async function getProductById(
  id: string
) {
  const product = await db
    .select()
    .from(products)
    .where(eq(products.id, id));

  if (!product[0]) throw new Error("Produto não encontrado.");

  return product[0];
}


export async function updateProductService(
  data: ProductUpdateRecord
): Promise<ProductRecord> {
  const product = await db
    .select()
    .from(products)
    .where(eq(products.id, data.id));

  if (!product[0]) throw new Error("Produto não encontrado.");

  const currentImages = product[0].images;
  let hasImageChanges = false;

  const imagesToRemove =
    data.imagesToRemove?.filter((url) => url.trim().length > 0) ?? [];
  const imagesToAdd =
    data.imagesToAdd?.filter((url) => url.trim().length > 0) ?? [];

  let nextImages = currentImages;

  if (imagesToRemove.length > 0) {
    const removeSet = new Set(imagesToRemove);
    nextImages = nextImages.filter((url) => !removeSet.has(url));
    hasImageChanges = true;
  }

  if (imagesToAdd.length > 0) {
    nextImages.push(...imagesToAdd);
    hasImageChanges = true;
  }

  const [updatedProduct] = await db
    .update(products)
    .set({
      name: data.name,
      description: data.description,
      images: hasImageChanges ? nextImages : undefined,
      purchasePrice: data.purchasePrice,
      salePrice: data.salePrice,
      stockQuantity: data.stockQuantity,
      active: data.active,
    })
    .where(eq(products.id, data.id))
    .returning();

  if (!updatedProduct) {
    throw new Error("Falha ao atualizar o produto no banco de dados.");
  }

  return updatedProduct;
}


export async function deleteProductService(
  data: DeleteProductDTO
): Promise<DeleteProductResult | null> {
  const txResult = await db.transaction(async (tx) => {
    let orderIdsToDelete: string[] = [];

    if (data.deleteOrderHistory) {
      const linkedItems = await tx
        .selectDistinct({ orderId: orderItems.orderId })
        .from(orderItems)
        .where(eq(orderItems.productId, data.productId));

      orderIdsToDelete = linkedItems.map((item) => item.orderId);
    }

    const [deletedProduct] = await tx
      .delete(products)
      .where(eq(products.id, data.productId))
      .returning({
        id: products.id,
        images: products.images,
      });

    if (!deletedProduct) {
      return null;
    }

    if (orderIdsToDelete.length > 0) {
      // Como order_items.order_id usa ON DELETE CASCADE, os itens vão junto
      await tx.delete(order).where(inArray(order.id, orderIdsToDelete));
    }

    return {
      deletedProduct,
      deletedOrdersCount: orderIdsToDelete.length,
    };
  });

  if (!txResult) {
    return null;
  }

  if (txResult.deletedProduct.images.length > 0) {
    try {
      await filesService.deleteByPublicUrls(txResult.deletedProduct.images);
    } catch (error) {
      console.error(
        "[deleteProductService] Falha ao limpar imagens no Storage:",
        error
      );
    }
  }

  return {
    deletedProductId: txResult.deletedProduct.id,
    deletedOrdersCount: txResult.deletedOrdersCount,
  };
}
