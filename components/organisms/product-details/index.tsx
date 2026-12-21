"use client";

import { useCallback, useState } from "react";
import { Loader2 } from "lucide-react";

import type { ProductTableType } from "@/types";
import type { ProductUpdateRecord } from "@/services/products.service";
import {
  getProductImageUrlsAction,
  updateProductAction,
} from "@/server-actions/products.actions";
import { ToggleImageGroup } from "@/components/atoms/toggle-image";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Textarea } from "@/components/ui/textarea";

interface ToggleEditProductDetailsProps {
  product: ProductTableType;
  onCancel?: () => void;
  onSuccess?: () => void;
}

export function ToggleEditProductDetails({
  product,
  onCancel,
  onSuccess,
}: ToggleEditProductDetailsProps) {
  const [editedProduct, setEditedProduct] = useState<ProductUpdateRecord>({
    id: product.id,
    imagesToAdd: [],
    imagesToRemove: [],
  });
  const [saving, setSaving] = useState(false);
  const [resolvingImages, setResolvingImages] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Record<string, string[] | undefined>
  >({});

  function updateField<K extends keyof ProductUpdateRecord>(
    key: K,
    value: ProductUpdateRecord[K],
    originalValue: unknown
  ) {
    setEditedProduct((prev) => {
      if (value === originalValue) {
        const next = { ...prev };
        delete next[key];
        return next;
      }
      return { ...prev, [key]: value };
    });
  }

  const handleToggleRemoveImage = useCallback(
    (url: string, marked: boolean) => {
      setEditedProduct((prev) => {
        const currentAdd = prev.imagesToAdd ?? [];
        if (currentAdd.includes(url)) {
          return {
            ...prev,
            imagesToAdd: currentAdd.filter((item) => item !== url),
          };
        }

        const currentRemove = prev.imagesToRemove ?? [];
        const nextRemove = marked
          ? Array.from(new Set([...currentRemove, url]))
          : currentRemove.filter((item) => item !== url);

        return {
          ...prev,
          imagesToRemove: nextRemove,
        };
      });
    },
    []
  );

  const handleUploadedPaths = useCallback(async (paths: string[]) => {
    setResolvingImages(true);
    setServerError(null);
    try {
      const urls = await getProductImageUrlsAction(paths);
      setEditedProduct((prev) => ({
        ...prev,
        imagesToAdd: Array.from(new Set([...(prev.imagesToAdd ?? []), ...urls])),
      }));
    } catch {
      setServerError("Erro ao obter URLs das imagens enviadas.");
    } finally {
      setResolvingImages(false);
    }
  }, []);

  const hasChanges =
    editedProduct.name !== undefined ||
    editedProduct.description !== undefined ||
    editedProduct.purchasePrice !== undefined ||
    editedProduct.salePrice !== undefined ||
    editedProduct.stockQuantity !== undefined ||
    editedProduct.active !== undefined ||
    (editedProduct.imagesToAdd?.length ?? 0) > 0 ||
    (editedProduct.imagesToRemove?.length ?? 0) > 0;

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!hasChanges) {
      onCancel?.();
      return;
    }

    setSaving(true);
    setServerError(null);
    setFieldErrors({});

    const result = await updateProductAction({
      id: editedProduct.id,
      name: editedProduct.name,
      description: editedProduct.description,
      imagesToAdd: editedProduct.imagesToAdd ?? [],
      imagesToRemove: editedProduct.imagesToRemove ?? [],
      purchasePrice:
        editedProduct.purchasePrice !== undefined
          ? Number(editedProduct.purchasePrice)
          : undefined,
      salePrice:
        editedProduct.salePrice !== undefined
          ? Number(editedProduct.salePrice)
          : undefined,
      stockQuantity: editedProduct.stockQuantity,
      active: editedProduct.active,
    });

    setSaving(false);

    if (!result.success) {
      setServerError(result.message);
      if (result.fieldErrors) {
        setFieldErrors(result.fieldErrors);
      }
      return;
    }

    onSuccess?.();
  }

  const nameValue = editedProduct.name ?? product.name;
  const descriptionValue =
    editedProduct.description !== undefined
      ? (editedProduct.description ?? "")
      : (product.description ?? "");
  const purchasePriceValue =
    editedProduct.purchasePrice !== undefined
      ? Number(editedProduct.purchasePrice)
      : product.purchasePrice;
  const salePriceValue =
    editedProduct.salePrice !== undefined
      ? Number(editedProduct.salePrice)
      : product.salePrice;
  const stockValue = editedProduct.stockQuantity ?? product.stockQuantity;
  const activeValue = editedProduct.active ?? product.active;

  const isBusy = saving || resolvingImages;

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <FieldGroup>
        <Field>
          <FieldLabel>Imagens</FieldLabel>
          <ToggleImageGroup
            images={product.images}
            imagesToAdd={editedProduct.imagesToAdd ?? []}
            imagesToRemove={editedProduct.imagesToRemove ?? []}
            onToggleRemove={handleToggleRemoveImage}
            onUploadedPaths={handleUploadedPaths}
          />
          {resolvingImages && (
            <p className="text-xs text-muted-foreground">
              Processando imagens enviadas...
            </p>
          )}
        </Field>

        <Field data-invalid={Boolean(fieldErrors.name?.length)}>
          <FieldLabel htmlFor="edit-product-name">Nome do produto</FieldLabel>
          <Input
            id="edit-product-name"
            value={nameValue}
            onChange={(e) => updateField("name", e.target.value, product.name)}
            aria-invalid={Boolean(fieldErrors.name?.length)}
          />
          {fieldErrors.name?.[0] && (
            <FieldError errors={[{ message: fieldErrors.name[0] }]} />
          )}
        </Field>

        <Field data-invalid={Boolean(fieldErrors.description?.length)}>
          <FieldLabel htmlFor="edit-product-description">Descrição</FieldLabel>
          <Textarea
            id="edit-product-description"
            rows={2}
            value={descriptionValue}
            onChange={(e) =>
              updateField(
                "description",
                e.target.value.length > 0 ? e.target.value : null,
                product.description ?? null
              )
            }
            aria-invalid={Boolean(fieldErrors.description?.length)}
          />
          {fieldErrors.description?.[0] && (
            <FieldError errors={[{ message: fieldErrors.description[0] }]} />
          )}
        </Field>

        <div className="grid grid-cols-3 gap-3">
          <Field data-invalid={Boolean(fieldErrors.purchasePrice?.length)}>
            <FieldLabel htmlFor="edit-product-purchase-price">
              Preço de compra
            </FieldLabel>
            <InputGroup>
              <InputGroupAddon align="inline-start">R$</InputGroupAddon>
              <InputGroupInput
                id="edit-product-purchase-price"
                mask="currency"
                value={purchasePriceValue}
                onValueChange={(val) =>
                  updateField(
                    "purchasePrice",
                    Number(val).toFixed(2),
                    product.purchasePrice.toFixed(2)
                  )
                }
                aria-invalid={Boolean(fieldErrors.purchasePrice?.length)}
              />
            </InputGroup>
            {fieldErrors.purchasePrice?.[0] && (
              <FieldError errors={[{ message: fieldErrors.purchasePrice[0] }]} />
            )}
          </Field>

          <Field data-invalid={Boolean(fieldErrors.salePrice?.length)}>
            <FieldLabel htmlFor="edit-product-sale-price">
              Preço de venda
            </FieldLabel>
            <InputGroup>
              <InputGroupAddon align="inline-start">R$</InputGroupAddon>
              <InputGroupInput
                id="edit-product-sale-price"
                mask="currency"
                value={salePriceValue}
                onValueChange={(val) =>
                  updateField(
                    "salePrice",
                    Number(val).toFixed(2),
                    product.salePrice.toFixed(2)
                  )
                }
                aria-invalid={Boolean(fieldErrors.salePrice?.length)}
              />
            </InputGroup>
            {fieldErrors.salePrice?.[0] && (
              <FieldError errors={[{ message: fieldErrors.salePrice[0] }]} />
            )}
          </Field>

          <Field data-invalid={Boolean(fieldErrors.stockQuantity?.length)}>
            <FieldLabel htmlFor="edit-product-stock">Estoque</FieldLabel>
            <Input
              id="edit-product-stock"
              mask="integer"
              value={stockValue}
              onValueChange={(val) =>
                updateField("stockQuantity", Number(val), product.stockQuantity)
              }
              aria-invalid={Boolean(fieldErrors.stockQuantity?.length)}
            />
            {fieldErrors.stockQuantity?.[0] && (
              <FieldError errors={[{ message: fieldErrors.stockQuantity[0] }]} />
            )}
          </Field>
        </div>

        <Field orientation="horizontal">
          <input
            id="edit-product-active"
            type="checkbox"
            checked={activeValue}
            onChange={(e) =>
              updateField("active", e.target.checked, product.active)
            }
            className="h-4 w-4 rounded border-input accent-primary"
          />
          <FieldLabel htmlFor="edit-product-active" className="cursor-pointer">
            Disponível para venda
          </FieldLabel>
        </Field>
      </FieldGroup>

      {serverError && (
        <p className="text-sm font-medium text-destructive">{serverError}</p>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isBusy}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isBusy || !hasChanges}>
          {isBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Salvar
        </Button>
      </div>
    </form>
  );
}
