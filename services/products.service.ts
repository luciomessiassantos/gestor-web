import { and, desc, eq, inArray } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/drizzle";
import { orders, orderItems, products } from "@/drizzle/schema";
import type { CreateProductDTO, DeleteProductDTO } from "@/schemas";
import type { WithCompanyId } from "@/types";
import { filesService } from "./files.service";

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

export async function listProductsService(
  companyId: string
): Promise<ProductRecord[]> {
  "use cache";

  cacheLife("hours");
  cacheTag("products", `products:${companyId}`);

  return db
    .select()
    .from(products)
    .where(eq(products.companyId, companyId))
    .orderBy(desc(products.createdAt));
}

export async function createProductService(
  data: WithCompanyId<CreateProductDTO>
): Promise<ProductRecord> {
  const [createdProduct] = await db
    .insert(products)
    .values({
      companyId: data.companyId,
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
  companyId: string,
  id: string
): Promise<ProductRecord> {
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.id, id), eq(products.companyId, companyId)))
    .limit(1);

  if (!product) {
    throw new Error("Produto não encontrado.");
  }

  return product;
}

export async function updateProductService(
  data: WithCompanyId<ProductUpdateRecord>
): Promise<ProductRecord> {
  const [product] = await db
    .select()
    .from(products)
    .where(and(eq(products.id, data.id), eq(products.companyId, data.companyId)))
    .limit(1);

  if (!product) {
    throw new Error("Produto não encontrado.");
  }

  let hasImageChanges = false;
  let nextImages = [...product.images];

  const imagesToRemove =
    data.imagesToRemove?.filter((url) => url.trim().length > 0) ?? [];
  const imagesToAdd =
    data.imagesToAdd?.filter((url) => url.trim().length > 0) ?? [];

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
    .where(and(eq(products.id, data.id), eq(products.companyId, data.companyId)))
    .returning();

  if (!updatedProduct) {
    throw new Error("Falha ao atualizar o produto no banco de dados.");
  }

  return updatedProduct;
}

export async function deleteProductService(
  data: WithCompanyId<DeleteProductDTO>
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
      .where(
        and(
          eq(products.id, data.productId),
          eq(products.companyId, data.companyId)
        )
      )
      .returning({
        id: products.id,
        images: products.images,
      });

    if (!deletedProduct) {
      return null;
    }

    if (orderIdsToDelete.length > 0) {
      await tx
        .delete(orders)
        .where(
          and(
            inArray(orders.id, orderIdsToDelete),
            eq(orders.companyId, data.companyId)
          )
        );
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