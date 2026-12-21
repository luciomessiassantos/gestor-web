"use client";

import { useCallback, useState } from "react";
import { Controller, useForm, type Resolver } from "react-hook-form";
import { Loader2 } from "lucide-react";

import { createProductSchema, type CreateProductInput } from "@/schemas";
import {
  createProductAction,
  getProductImageUrlsAction,
} from "@/server-actions/products.actions";
import { ProductImageUploader } from "@/components/molecules/product-image-uploader";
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

interface CreateProductFormProps {
  onSuccess?: () => void;
}

export function CreateProductForm({ onSuccess }: CreateProductFormProps) {
  const [serverError, setServerError] = useState<string | null>(null);
  const [resolvingImages, setResolvingImages] = useState(false);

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
        console.log("Imagens coletadas")
        console.log(urls);
        form.setValue("images", urls, { shouldValidate: true });
      } catch {
        setServerError("Erro ao obter URLs das imagens enviadas.");
      } finally {
        setResolvingImages(false);
      }
    },
    [form]
  );

  async function onSubmit(data: CreateProductInput) {
    setServerError(null);
    const result = await createProductAction(data);

    if (!result.success) {
      setServerError(result.message);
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

    form.reset();
    onSuccess?.();
  }

  const isBusy = form.formState.isSubmitting || resolvingImages;

  return (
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
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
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
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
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
                {fieldState.error && <FieldError errors={[fieldState.error]} />}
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
                className="h-4 w-4 rounded border-input accent-primary"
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
        <p className="text-sm font-medium text-destructive">{serverError}</p>
      )}

      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isBusy}>
          {isBusy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Cadastrar produto
        </Button>
      </div>
    </form>
  );
}
