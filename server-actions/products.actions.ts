"use server";

import {
  CreateProductInput,
  DeleteProductInput,
  UpdateProductInput,
  createProductSchema,
  deleteProductSchema,
  updateProductSchema,
} from "@/schemas";
import { filesService } from "@/services/files.service";
import {
  DeleteProductResult,
  ProductRecord,
  createProductService,
  deleteProductService,
  updateProductService,
} from "@/services/products.service";
import { ActionResult } from "@/types";
import { revalidatePath, updateTag } from "next/cache";
import z from "zod";

export async function getProductImageUrlsAction(
  paths: string[]
): Promise<string[]> {
  if (paths.length === 0) return [];
  return filesService.getPublicUrls(paths);
}


export async function createProductAction(
  input: CreateProductInput
): Promise<ActionResult<ProductRecord>> {
  const parsed = createProductSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Dados inválidos para criação do produto.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    // const product = await createProductService(parsed.data);

    // revalidatePath("/gestor/products");


    console.time("[createProduct] db-insert");
    const product = await createProductService(parsed.data);
    console.timeEnd("[createProduct] db-insert");

    console.time("[createProduct] revalidate");
    updateTag("products");
    revalidatePath("/gestor/products");
    console.timeEnd("[createProduct] revalidate");

    return {
      success: true,
      data: product,
    };
  } catch (error) {
    console.error("[createProductAction]:", error);

    
    return {
      success: false,
      message: "Erro interno ao cadastrar o produto. Tente novamente.",
    };
  }
}

export async function updateProductAction(
  input: UpdateProductInput
): Promise<ActionResult<ProductRecord>> {
  const parsed = updateProductSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Dados inválidos para atualização do produto.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    if (parsed.data.imagesToRemove.length > 0) {
      await filesService.deleteByPublicUrls(parsed.data.imagesToRemove);
    }

    const product = await updateProductService({
      id: parsed.data.id,
      name: parsed.data.name,
      description: parsed.data.description,
      imagesToAdd: parsed.data.imagesToAdd,
      imagesToRemove: parsed.data.imagesToRemove,
      purchasePrice:
        parsed.data.purchasePrice !== undefined
          ? parsed.data.purchasePrice.toFixed(2)
          : undefined,
      salePrice:
        parsed.data.salePrice !== undefined
          ? parsed.data.salePrice.toFixed(2)
          : undefined,
      stockQuantity: parsed.data.stockQuantity,
      active: parsed.data.active,
    });

    revalidatePath("/gestor/products");

    updateTag("products");
    return {
      success: true,
      data: product,
    };
  } catch (error) {
    console.error("[updateProductAction]:", error);

    return {
      success: false,
      message: "Erro interno ao atualizar o produto. Tente novamente.",
    };
  }
}


export async function deleteProductAction(
  input: DeleteProductInput
): Promise<ActionResult<DeleteProductResult>> {
  const parsed = deleteProductSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Parâmetros inválidos para remoção do produto.",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  try {
    const result = await deleteProductService(parsed.data);

    if (!result) {
      return {
        success: false,
        message: "Produto não encontrado.",
      };
    }

    revalidatePath("/gestor/products");
    if (result.deletedOrdersCount > 0) {
      revalidatePath("/gestor/orders");
    }

    updateTag("products");
    return {
      success: true,
      data: result,
    };
  } catch (error) {
    console.error("[deleteProductAction]:", error);

    return {
      success: false,
      message: "Erro interno ao remover o produto. Tente novamente.",
    };
  }
}