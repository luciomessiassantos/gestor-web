"use client";

import { Suspense, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle } from "lucide-react";
import { useFieldArray, useForm } from "react-hook-form";
import { createOrderAction } from "@/server-actions/order.actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  createOrderFormSchema,
  toCreateOrderInput,
  type CreateOrderFormInput,
  type CreateOrderFormValues,
} from "@/schemas";
import type { Customer, OrderProductDTO } from "@/types";
import { OrderCustomerSection, OrderCustomerSectionSkeleton } from "../../organisms/order-customer-section";
import { OrderProductsGrid } from "@/components/organisms/order-products-grid";
import { OrderItemsTable } from "@/components/organisms/order-items-table";
import { OrderFormFooter } from "@/components/organisms/order-footer-form";
import { OrderProductsGridSkeleton } from "@/components/molecules/order-product-card";
import { OrderProductsGridStream } from "@/components/organisms/order-products-grid-stream";
import { OrderCustomerSectionStream } from "@/components/organisms/order-customer-section-stream";


type SubmitErrorState = {
  message: string;
  details: string[];
};

export type CreateOrderFormProps = {
  productsPromise: Promise<OrderProductDTO[]>;
  customersPromise: Promise<Customer[]>;
};

export function CreateOrderForm({
  productsPromise,
  customersPromise,
}: CreateOrderFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [submitError, setSubmitError] = useState<SubmitErrorState | null>(null);
  const [productsById, setProductsById] = useState<Record<string, OrderProductDTO>>({});
  const [customer, setCustomer] = useState<Customer | null>(null);

  function handleAddProduct(product: OrderProductDTO) {
    setProductsById((prev) => ({
      ...prev,
      [product.id]: product,
    }));

    // ... lógica existente para inserir/incrementar o item no formulário


    if (isPending) return;

    const existingIndex = fields.findIndex(
      (field) => field.productId === product.id
    );

    if (existingIndex !== -1) {
      const currentQuantity = fields[existingIndex].quantity;
      if (currentQuantity >= product.stockQuantity) return;

      update(existingIndex, {
        productId: product.id,
        quantity: currentQuantity + 1,
      });
      return;
    }

    append({
      productId: product.id,
      quantity: 1,
    });
  }

  const {
    control,
    handleSubmit,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<CreateOrderFormInput, unknown, CreateOrderFormValues>({
    resolver: zodResolver(createOrderFormSchema),
    defaultValues: {
      customerMode: "existing",
      customerId: undefined,
      items: [],
    },
  });

  const { fields, append, update, remove } = useFieldArray({
    control,
    name: "items",
  });


  const addedProductIds = useMemo(
    () => fields.map((field) => field.productId),
    [fields]
  );


  async function handleUpdateItemQuantity(
    index: number,
    productId: string,
    nextQuantity: number
  ) {
    if (isPending) return;

    const product = productsById[productId];
    const maxStock = product?.stockQuantity ?? Infinity;

    if (nextQuantity < 1 || nextQuantity > maxStock) return;

    update(index, {
      productId,
      quantity: nextQuantity,
    });
  }

  function onSubmit(values: CreateOrderFormValues) {
    setSubmitError(null);
    const payload = toCreateOrderInput(values);

    startTransition(async () => {
      const result = await createOrderAction(payload);

      if (!result.success) {
        const details = Object.values(result.fieldErrors ?? {})
          .flat()
          .filter((msg): msg is string => Boolean(msg));

        setSubmitError({
          message: result.message,
          details,
        });


        return;
      }

      // Caso já tenha a rota de detalhes (/gestor/orders/[id]), pode trocar para:
      router.push(`/gestor/orders/${result.data.id}`);
    //   router.push("/gestor/orders");
    });
  }

  const itemsErrorMessage =
    errors.items?.message ?? errors.items?.root?.message;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-6 pb-12"
    >
      {submitError && (
        <div
          role="alert"
          className="border-destructive/40 bg-destructive/10 text-destructive flex items-start gap-3 rounded-lg border p-4 text-sm"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <div className="space-y-1">
            <p className="font-medium">{submitError.message}</p>
            {submitError.details.length > 0 && (
              <ul className="list-disc space-y-0.5 pl-4 text-xs">
                {submitError.details.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Seção 1: Catálogo e Tabela de Itens do Pedido */}
      <Card>
        <CardHeader>
          <CardTitle className="text-headings font-semibold text-xl">1. Itens do pedido</CardTitle>
          <CardDescription>
            Pesquise e selecione os produtos disponíveis para adicioná-los ao
            pedido e ajuste as quantidades abaixo.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          <Suspense fallback={<OrderProductsGridSkeleton />}>
            <OrderProductsGridStream
              productsPromise={productsPromise}
              onAddProduct={handleAddProduct}
              addedProductIds={addedProductIds}
            />
          </Suspense>

          <Separator />

          <OrderItemsTable
            fields={fields}
            productsById={productsById}
            onUpdateQuantity={handleUpdateItemQuantity}
            onRemove={remove}
            errorMessage={itemsErrorMessage}
          />
        </CardContent>
      </Card>

      {/* Seção 2: Cliente e Endereço de Entrega */}
      <Card>
        <CardHeader>
          <CardTitle className="text-headings font-semibold text-xl">2. Cliente</CardTitle>
          <CardDescription>
            Escolha um cliente já cadastrado ou preencha os dados para criar um
            novo cliente junto com o pedido.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <Suspense fallback={<OrderCustomerSectionSkeleton />}>
            <OrderCustomerSectionStream
              customersPromise={customersPromise}
              control={control}
              setValue={setValue}
              clearErrors={clearErrors}
              errors={errors}
              disabled={isSubmitting || isPending}
              onCustomerSelect={setCustomer}
            />
          </Suspense>
        </CardContent>
      </Card>

      {/* Footer Reativo em Tempo Real */}
      <OrderFormFooter
        control={control}
        productsById={productsById}
        selectedCustomer={customer}
        isPending={isPending}
      />
    </form>
  );
}