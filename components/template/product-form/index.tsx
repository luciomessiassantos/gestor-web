"use client";

import { useCallback, useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { createProductSchema, type CreateProductInput } from "@/schemas";
import {
  createProductAction,
  getProductImageUrlsAction,
} from "@/server-actions/products.actions";
import { ProductImageUploader } from "@/components/molecules/product-image-uploader";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Field,
  FieldDescription,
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

const createProductResolver: Resolver<CreateProductInput> = async (values) => {
  const parsed = createProductSchema.safeParse(values);

  if (parsed.success) {
    return {
      values: parsed.data as unknown as CreateProductInput,
      errors: {},
    };
  }

  const fieldErrors: Record<string, { type: string; message: string }> = {};
  for (const issue of parsed.error.issues) {
    const path = issue.path.join(".");
    if (path && !fieldErrors[path]) {
      fieldErrors[path] = { type: issue.code, message: issue.message };
    }
  }

  return { values: {}, errors: fieldErrors };
};

function getZeroPriceWarning(data: CreateProductInput): string | null {
  const isPurchaseZero = Number(data.purchasePrice) === 0;
  const isSaleZero = Number(data.salePrice) === 0;

  if (isPurchaseZero && isSaleZero) {
    return "Tem certeza que deseja criar um produto com preço de compra e venda R$ 0,00?";
  }

  if (isPurchaseZero) {
    return "Tem certeza que deseja criar um produto com preço de compra R$ 0,00?";
  }

  if (isSaleZero) {
    return "Tem certeza que deseja criar um produto com preço de venda R$ 0,00?";
  }

  return null;
}

interface CreateProductFormProps {
  onSuccess?: () => void;
}

export function CreateProductForm({ onSuccess }: CreateProductFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [resolvingImages, setResolvingImages] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [pendingSubmitData, setPendingSubmitData] =
    useState<CreateProductInput | null>(null);

  const form = useForm<CreateProductInput>({
    resolver: createProductResolver,
    defaultValues: {
      name: "",
      description: "",
      images: [],
      purchasePrice: 0,
      salePrice: 0,
      stockQuantity: 0,
      active: true,
    },
  });

  const handleUploadedPaths = useCallback(
    async (paths: string[]) => {
      setResolvingImages(true);
      setServerError(null);
      try {
        const urls = await getProductImageUrlsAction(paths);
        form.setValue("images", urls, { shouldValidate: true });
      } catch {
        const message = "Erro ao obter URLs das imagens enviadas.";
        setServerError(message);
        toast.error(message);
      } finally {
        setResolvingImages(false);
      }
    },
    [form]
  );

  async function submitProduct(data: CreateProductInput) {
    setServerError(null);
    setIsSubmitting(true);

    try {
      const result = await createProductAction(data);

      if (!result.success) {
        setServerError(result.message);
        toast.error(result.message);

        if (result.fieldErrors) {
          for (const [key, messages] of Object.entries(result.fieldErrors)) {
            if (messages?.[0]) {
              form.setError(key as keyof CreateProductInput, {
                type: "server",
                message: messages[0],
              });
            }
          }
        }
        return;
      }

      toast.success("Produto cadastrado com sucesso!");
      form.reset();
      onSuccess?.();
    } catch {
      const fallbackMessage =
        "Erro inesperado ao cadastrar o produto. Tente novamente.";
      setServerError(fallbackMessage);
      toast.error(fallbackMessage);
    } finally {
      setIsSubmitting(false);
      setPendingSubmitData(null);
    }
  }

  async function onSubmit(data: CreateProductInput) {
    const zeroPriceMessage = getZeroPriceWarning(data);

    if (zeroPriceMessage) {
      setPendingSubmitData(data);
      return;
    }

    await submitProduct(data);
  }

  const isBusy =
    form.formState.isSubmitting || isSubmitting || resolvingImages;

  return (
    <>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FieldGroup>
          <Controller
            name="name"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="product-name">Nome</FieldLabel>
                <Input
                  {...field}
                  id="product-name"
                  placeholder="Ex: Coca-Cola Lata 350ml"
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <Controller
            name="description"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="product-description">Descrição</FieldLabel>
                <Textarea
                  {...field}
                  value={field.value ?? ""}
                  id="product-description"
                  placeholder="Detalhes do produto (opcional)"
                  rows={2}
                  aria-invalid={fieldState.invalid}
                />
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />

          <div className="grid grid-cols-3 gap-3">
            <Controller
              name="purchasePrice"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="product-purchase-price">
                    Preço Compra
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupAddon align="inline-start">R$</InputGroupAddon>
                    <InputGroupInput
                      id="product-purchase-price"
                      mask="currency"
                      name={field.name}
                      value={field.value as string | number | undefined}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      aria-invalid={fieldState.invalid}
                    />
                  </InputGroup>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="salePrice"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="product-sale-price">
                    Preço Venda
                  </FieldLabel>
                  <InputGroup>
                    <InputGroupAddon align="inline-start">R$</InputGroupAddon>
                    <InputGroupInput
                      id="product-sale-price"
                      mask="currency"
                      name={field.name}
                      value={field.value as string | number | undefined}
                      onValueChange={field.onChange}
                      onBlur={field.onBlur}
                      aria-invalid={fieldState.invalid}
                    />
                  </InputGroup>
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="stockQuantity"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="product-stock">Estoque</FieldLabel>
                  <Input
                    id="product-stock"
                    mask="integer"
                    name={field.name}
                    value={field.value as string | number | undefined}
                    onValueChange={field.onChange}
                    onBlur={field.onBlur}
                    aria-invalid={fieldState.invalid}
                  />
                  {fieldState.error && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            name="active"
            control={form.control}
            render={({ field }) => (
              <Field orientation="horizontal">
                <input
                  id="product-active"
                  type="checkbox"
                  checked={Boolean(field.value)}
                  onChange={(e) => field.onChange(e.target.checked)}
                  className="border-input accent-primary h-4 w-4 rounded"
                />
                <FieldLabel htmlFor="product-active" className="cursor-pointer">
                  Produto disponível para venda
                </FieldLabel>
              </Field>
            )}
          />

          <Controller
            name="images"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel>Imagens do Produto</FieldLabel>
                <ProductImageUploader onUploadedPaths={handleUploadedPaths} />
                <FieldDescription>
                  {resolvingImages
                    ? "Gerando URLs das imagens..."
                    : field.value && field.value.length > 0
                      ? `${field.value.length} imagem(ns) pronta(s) para salvar.`
                      : "Envie até 5 imagens (JPEG, PNG ou WEBP) e clique em Upload."}
                </FieldDescription>
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
              </Field>
            )}
          />
        </FieldGroup>

        {serverError && (
          <p className="text-destructive text-sm font-medium">{serverError}</p>
        )}

        <div className="flex justify-end pt-2">
          <Button type="submit" disabled={isBusy}>
            {isBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Cadastrar produto
          </Button>
        </div>
      </form>

      <AlertDialog
        open={pendingSubmitData !== null}
        onOpenChange={(open) => {
          if (!open && !isSubmitting) {
            setPendingSubmitData(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar valor zerado</AlertDialogTitle>
            <AlertDialogDescription>
              {pendingSubmitData ? getZeroPriceWarning(pendingSubmitData) : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={isSubmitting}
              onClick={(event) => {
                event.preventDefault();
                if (pendingSubmitData) {
                  void submitProduct(pendingSubmitData);
                }
              }}
            >
              {isSubmitting && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              {isSubmitting ? "Cadastrando..." : "Sim, cadastrar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}