"use client";

import { UserPlus, Users } from "lucide-react";
import {
  Controller,
  useWatch,
  type Control,
  type FieldErrors,
  type UseFormClearErrors,
  type UseFormSetValue,
} from "react-hook-form";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DEFAULT_NEW_CUSTOMER_VALUES,
  type CreateOrderFormInput,
} from "@/schemas";
import type { Customer } from "@/types";
import { OrderCustomersGrid } from "../order-customers-grid";
import { Skeleton } from "@/components/ui/skeleton";

type CustomerMode = CreateOrderFormInput["customerMode"];

export type OrderCustomerSectionProps = {
  customers: Customer[];
  control: Control<CreateOrderFormInput>;
  setValue: UseFormSetValue<CreateOrderFormInput>;
  clearErrors: UseFormClearErrors<CreateOrderFormInput>;
  errors: FieldErrors<CreateOrderFormInput>;
  disabled?: boolean;
  onCustomerSelect?: (customer: Customer | null) => void;
};

export function OrderCustomerSection({
  customers,
  control,
  setValue,
  clearErrors,
  errors,
  disabled = false,
  onCustomerSelect
}: OrderCustomerSectionProps) {
  const customerMode =
    useWatch({
      control,
      name: "customerMode",
    }) ?? "existing";

  const selectedCustomerId = useWatch({
    control,
    name: "customerId",
  });

  const existingCustomerError =
    "customerId" in errors ? errors.customerId?.message : undefined;

  const newCustomerRootError =
    "customer" in errors ? errors.customer?.message : undefined;

  function handleModeChange(nextValue: string) {
    if (disabled) return;
    if (nextValue !== "existing" && nextValue !== "new") return;

    const nextMode: CustomerMode = nextValue;
    setValue("customerMode", nextMode, { shouldValidate: false });

    if (nextMode === "existing") {
      setValue("customer", undefined, { shouldValidate: false });
      clearErrors("customer");
      return;
    }

    setValue("customerId", undefined, { shouldValidate: false });
    clearErrors("customerId");
    onCustomerSelect?.(null);
    setValue(
      "customer",
      { ...DEFAULT_NEW_CUSTOMER_VALUES },
      { shouldValidate: false }
    );
  }

  function handleSelectCustomer(customer: Customer | null) {
    if (disabled) return;

    setValue("customerId", customer?.id, {
      shouldValidate: true,
      shouldDirty: true,
    });

    onCustomerSelect?.(customer);
  }

  return (
    <Tabs
      value={customerMode}
      onValueChange={handleModeChange}
      className="space-y-4"
    >
      <TabsList>
        <TabsTrigger value="existing" disabled={disabled}>
          <Users className="mr-1.5 h-4 w-4" />
          Selecionar cliente
        </TabsTrigger>
        <TabsTrigger value="new" disabled={disabled}>
          <UserPlus className="mr-1.5 h-4 w-4" />
          Novo cliente
        </TabsTrigger>
      </TabsList>

      <TabsContent value="existing" className="space-y-2">
        <OrderCustomersGrid
          customers={customers}
          selectedCustomerId={selectedCustomerId ?? null}
          onSelectCustomer={handleSelectCustomer}
        />

        {existingCustomerError && (
          <p className="text-destructive text-xs font-medium">
            {existingCustomerError}
          </p>
        )}
      </TabsContent>

      <TabsContent value="new" className="space-y-2">
        <div className="grid grid-cols-1 gap-4 rounded-md border p-4 sm:grid-cols-12">
          <Controller
            control={control}
            name="customer.name"
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="sm:col-span-7"
              >
                <FieldLabel htmlFor="order-customer-name">
                  Nome completo
                </FieldLabel>
                <Input
                  id="order-customer-name"
                  placeholder="Ex: Maria Oliveira"
                  disabled={disabled}
                  aria-invalid={fieldState.invalid}
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            control={control}
            name="customer.phone"
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="sm:col-span-5"
              >
                <FieldLabel htmlFor="order-customer-phone">Telefone</FieldLabel>
                <Input
                  id="order-customer-phone"
                  mask="phone"
                  placeholder="(83) 99999-9999"
                  disabled={disabled}
                  aria-invalid={fieldState.invalid}
                  value={field.value ?? ""}
                  onValueChange={(value) => field.onChange(value)}
                  onBlur={field.onBlur}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            control={control}
            name="customer.street"
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="sm:col-span-9"
              >
                <FieldLabel htmlFor="order-customer-street">Rua</FieldLabel>
                <Input
                  id="order-customer-street"
                  placeholder="Ex: Rua Cel. João Leite"
                  disabled={disabled}
                  aria-invalid={fieldState.invalid}
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            control={control}
            name="customer.number"
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="sm:col-span-3"
              >
                <FieldLabel htmlFor="order-customer-number">Número</FieldLabel>
                <Input
                  id="order-customer-number"
                  placeholder="Ex: 120 ou S/N"
                  disabled={disabled}
                  aria-invalid={fieldState.invalid}
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            control={control}
            name="customer.district"
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="sm:col-span-6"
              >
                <FieldLabel htmlFor="order-customer-district">Bairro</FieldLabel>
                <Input
                  id="order-customer-district"
                  placeholder="Ex: Centro"
                  disabled={disabled}
                  aria-invalid={fieldState.invalid}
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />

          <Controller
            control={control}
            name="customer.complement"
            render={({ field, fieldState }) => (
              <Field
                data-invalid={fieldState.invalid}
                className="sm:col-span-6"
              >
                <FieldLabel htmlFor="order-customer-complement">
                  Complemento (opcional)
                </FieldLabel>
                <Input
                  id="order-customer-complement"
                  placeholder="Apto, bloco, ponto de referência..."
                  disabled={disabled}
                  aria-invalid={fieldState.invalid}
                  value={field.value ?? ""}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>

        {newCustomerRootError && (
          <p className="text-destructive text-xs font-medium">
            {newCustomerRootError}
          </p>
        )}
      </TabsContent>
    </Tabs>
  );
}


export type OrderCustomerSectionSkeletonProps = {
  count?: number;
};

export function OrderCustomerSectionSkeleton({
  count = 4,
}: OrderCustomerSectionSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Carregando seção de clientes"
      className="space-y-4"
    >
      {/* TabsList ("Selecionar cliente" / "Novo cliente") */}
      <div className="bg-muted/60 inline-flex h-9 w-fit items-center gap-1 rounded-lg p-1">
        <Skeleton className="h-7 w-38 rounded-md" />
        <Skeleton className="h-7 w-32 rounded-md" />
      </div>

      {/* TabsContent ("existing" -> OrderCustomersGrid) */}
      <div className="space-y-2">
        <div className="space-y-3">
          {/* Busca de clientes */}
          <Skeleton className="h-9 w-full sm:max-w-sm" />

          {/* Grade de cards de clientes */}
          <div className="grid max-h-60 grid-cols-1 gap-3 overflow-hidden p-1 sm:grid-cols-2">
            {Array.from({ length: count }).map((_, index) => (
              <div
                key={index}
                className="flex flex-col justify-between gap-2 rounded-lg border p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3.5 w-24" />
                </div>
                <Skeleton className="h-3 w-4/5" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}