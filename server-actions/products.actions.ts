"use server";

import { revalidatePath, updateTag } from "next/cache";
import z from "zod";
import {
  requireCompanyId,
  requireCompanyRole,
  TenantContextError,
} from "@/lib/tenant";
import {
  type CreateProductInput,
  createProductSchema,
  type DeleteProductInput,
  deleteProductSchema,
  type UpdateProductInput,
  updateProductSchema,
} from "@/schemas";
import { filesService } from "@/services/files.service";
import {
  createProductService,
  type DeleteProductResult,
  deleteProductService,
  type ProductRecord,
  updateProductService,
} from "@/services/products.service";
import type { ActionResult } from "@/types";

export async function getProductImageUrlsAction(
  paths: string[]
): Promise<string[]> {
  if (paths.length === 0) return [];

  await requireCompanyId();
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
    const companyId = await requireCompanyId();

    const product = await createProductService({
      ...parsed.data,
      companyId,
    });

    updateTag(`products:${companyId}`);
    revalidatePath("/gestor/products");

    return {
      success: true,
      data: product,
    };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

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
    const companyId = await requireCompanyId();

    const product = await updateProductService({
      companyId,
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

    if (parsed.data.imagesToRemove.length > 0) {
      try {
        await filesService.deleteByPublicUrls(parsed.data.imagesToRemove);
      } catch (storageError) {
        console.error(
          "[updateProductAction] Falha ao remover imagens antigas no Storage:",
          storageError
        );
      }
    }

    updateTag(`products:${companyId}`);
    updateTag(`orders:${companyId}`);
    revalidatePath("/gestor/products");
    revalidatePath("/gestor/orders");

    return {
      success: true,
      data: product,
    };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

    if (
      error instanceof Error &&
      error.message === "Produto não encontrado."
    ) {
      return { success: false, message: error.message };
    }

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
    const { companyId } = await requireCompanyRole(["admin", "operador"]);

    const result = await deleteProductService({
      ...parsed.data,
      companyId,
    });

    if (!result) {
      return {
        success: false,
        message: "Produto não encontrado.",
      };
    }

    updateTag(`products:${companyId}`);
    revalidatePath("/gestor/products");

    if (result.deletedOrdersCount > 0) {
      updateTag(`orders:${companyId}`);
      revalidatePath("/gestor/orders");
    }

    return {
      success: true,
      data: result,
    };
  } catch (error) {
    if (error instanceof TenantContextError) {
      return { success: false, message: error.message };
    }

    console.error("[deleteProductAction]:", error);
    return {
      success: false,
      message: "Erro interno ao remover o produto. Tente novamente.",
    };
  }
}