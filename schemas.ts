import { z } from "zod";
import { orderStatusEnum } from "./drizzle/schema";
import type { CreateOrderDTO, CreateOrderInput } from "./types";

const nullableText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .nullable()
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      return val && val.length > 0 ? val : null;
    });

/**
 * Company (Distribuidora) schemas
 */

export const companyIdSchema = z.uuid("ID da distribuidora inválido");

const digitsOnly = (val: string) => val.replace(/\D/g, "");

export const createCompanySchema = z.object({
  name: z.string().trim().min(2, "Nome da distribuidora é obrigatório.").max(160),
  cnpj: z
    .string()
    .transform(digitsOnly)
    .pipe(z.string().regex(/^\d{14}$/, "CNPJ deve conter 14 dígitos.")),
  phone: z
    .string()
    .transform(digitsOnly)
    .pipe(
      z.string().regex(/^\d{10,11}$/, "Telefone deve conter 10 ou 11 dígitos.")
    ),
  email: z.string().trim().toLowerCase().email("E-mail inválido.").max(255),
  cep: z
    .string()
    .transform(digitsOnly)
    .pipe(z.string().regex(/^\d{8}$/, "CEP deve conter 8 dígitos.")),
  street: z.string().trim().min(2, "Rua é obrigatória.").max(160),
  district: z.string().trim().min(2, "Bairro é obrigatório.").max(120),
  number: z.string().trim().min(1, "Número é obrigatório.").max(20),
  city: z.string().trim().min(2, "Cidade é obrigatória.").max(120),
  state: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{2}$/, "UF deve conter 2 letras (ex: PB)."),
});

export const updateCompanySchema = createCompanySchema.partial().extend({
  id: z.uuid("ID da distribuidora inválido."),
});

export type CreateCompanyInput = z.input<typeof createCompanySchema>;
export type CreateCompanyDTO = z.output<typeof createCompanySchema>;
export type UpdateCompanyInput = z.input<typeof updateCompanySchema>;
export type UpdateCompanyDTO = z.output<typeof updateCompanySchema>;


/**
 * Product schemas
 */

export const createProductSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres")
    .max(255, "O nome deve ter no máximo 255 caracteres"),

  description: z
    .string()
    .trim()
    .max(500, "A descrição deve ter no máximo 500 caracteres")
    .optional(),

  images: z.array(z.url("URL inválida")).default([]),

  purchasePrice: z.coerce
    .number("Preço de compra inválido")
    .min(0, "O preço de compra não pode ser negativo"),

  salePrice: z.coerce
    .number("Preço de venda inválido")
    .min(0, "O preço de venda não pode ser negativo"),

  stockQuantity: z.coerce
    .number()
    .int("O estoque deve ser um número inteiro")
    .min(0, "O estoque não pode ser negativo")
    .default(0),

  active: z.boolean().default(true),
});

export type CreateProductInput = z.input<typeof createProductSchema>;
export type CreateProductDTO = z.output<typeof createProductSchema>;

export const updateProductSchema = z.object({
  id: z.uuid("ID do produto inválido"),

  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres")
    .max(255, "O nome deve ter no máximo 255 caracteres")
    .optional(),

  description: z
    .string()
    .trim()
    .max(500, "A descrição deve ter no máximo 500 caracteres")
    .nullable()
    .optional()
    .transform((val) => {
      if (val === undefined) return undefined;
      return val && val.length > 0 ? val : null;
    }),

  imagesToAdd: z.array(z.url("URL inválida")).optional().default([]),

  imagesToRemove: z.array(z.url("URL inválida")).optional().default([]),

  purchasePrice: z.coerce
    .number("Preço de compra inválido")
    .min(0, "O preço de compra não pode ser negativo")
    .optional(),

  salePrice: z.coerce
    .number("Preço de venda inválido")
    .min(0, "O preço de venda não pode ser negativo")
    .optional(),

  stockQuantity: z.coerce
    .number()
    .int("O estoque deve ser um número inteiro")
    .min(0, "O estoque não pode ser negativo")
    .optional(),

  active: z.boolean().optional(),
});

export type UpdateProductInput = z.input<typeof updateProductSchema>;
export type UpdateProductDTO = z.output<typeof updateProductSchema>;

export const deleteProductSchema = z.object({
  productId: z.uuid("ID de produto inválido"),
  deleteOrderHistory: z.boolean().default(false),
});

export type DeleteProductInput = z.input<typeof deleteProductSchema>;
export type DeleteProductDTO = z.output<typeof deleteProductSchema>;

/**
 * Customer schemas
 */

export const addressSchema = z.object({
  street: z
    .string()
    .trim()
    .min(2, "A rua deve ter pelo menos 2 caracteres")
    .max(255, "A rua deve ter no máximo 255 caracteres"),
  district: z
    .string()
    .trim()
    .min(2, "O bairro deve ter pelo menos 2 caracteres")
    .max(150, "O bairro deve ter no máximo 150 caracteres"),
  number: z
    .string()
    .trim()
    .min(1, "Informe o número ou S/N")
    .max(20, "O número deve ter no máximo 20 caracteres"),
  complement: nullableText(
    255,
    "O complemento deve ter no máximo 255 caracteres"
  ),
});

export const createCustomerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres")
    .max(255, "O nome deve ter no máximo 255 caracteres"),
  phone: z
  .string()
  .trim()
  .min(8, "Informe um telefone válido")
  .max(20, "O telefone deve ter no máximo 20 caracteres"),
  address: addressSchema,
});

export const updateCustomerSchema = z.object({
  id: z.uuid("ID de cliente inválido"),
  name: z
    .string()
    .trim()
    .min(2, "O nome deve ter pelo menos 2 caracteres")
    .max(255, "O nome deve ter no máximo 255 caracteres")
    .optional(),
  phone: z
  .string()
  .trim()
  .min(8, "Informe um telefone válido")
  .max(20, "O telefone deve ter no máximo 20 caracteres").optional(),
  address: addressSchema.partial().optional(),
});

export const deleteCustomerSchema = z.object({
  customerId: z.uuid("ID de cliente inválido"),
  deleteOrderHistory: z.boolean().default(false),
});

export const customerIdSchema = z.uuid("ID de cliente inválido");

export type AddressVO = {
  street: string;
  district: string;
  number: string;
  complement?: string | null;
};

export type CreateCustomerInput = z.input<typeof createCustomerSchema>;
export type CreateCustomerDTO = z.output<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.input<typeof updateCustomerSchema>;
export type UpdateCustomerDTO = z.output<typeof updateCustomerSchema>;
export type DeleteCustomerInput = z.input<typeof deleteCustomerSchema>;
export type DeleteCustomerDTO = z.output<typeof deleteCustomerSchema>;

/**
 * Order schemas
 */

const complementSchema = z
  .string()
  .trim()
  .max(255, "O complemento deve ter no máximo 255 caracteres")
  .nullable()
  .optional()
  .transform((val) => (val && val.length > 0 ? val : null));

export const optionalCustomerIdSchema = z.preprocess(
  (val) => (typeof val === "string" && val.trim() === "" ? undefined : val),
  z.uuid("ID de cliente inválido").optional()
);

export const orderIdSchema = z.uuid("ID de pedido inválido");

export const orderStatusSchema = z.enum(
  orderStatusEnum.enumValues,
  "Status de pedido inválido"
);

export const orderCustomerInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "O nome do cliente deve ter pelo menos 2 caracteres")
    .max(255, "O nome do cliente deve ter no máximo 255 caracteres"),
  phone: z
    .string()
    .trim()
    .min(8, "Informe um telefone válido")
    .max(20, "O telefone deve ter no máximo 20 caracteres"),
  street: z
    .string()
    .trim()
    .min(2, "A rua deve ter pelo menos 2 caracteres")
    .max(255, "A rua deve ter no máximo 255 caracteres"),
  district: z
    .string()
    .trim()
    .min(2, "O bairro deve ter pelo menos 2 caracteres")
    .max(150, "O bairro deve ter no máximo 150 caracteres"),
  number: z
    .string()
    .trim()
    .min(1, "Informe o número ou S/N")
    .max(20, "O número deve ter no máximo 20 caracteres"),
  complement: complementSchema,
});

export const orderItemFormSchema = z.object({
  productId: z.uuid("ID de produto inválido"),
  quantity: z
    .number({ error: "Informe uma quantidade válida" })
    .int("A quantidade deve ser um número inteiro")
    .min(1, "A quantidade mínima por item é 1"),
});

const orderItemsFormArraySchema = z
  .array(orderItemFormSchema)
  .min(1, "Adicione pelo menos um produto ao pedido")
  .refine(
    (items) =>
      new Set(items.map((item) => item.productId)).size === items.length,
    {
      message:
        "Não repita o mesmo produto no pedido; ajuste a quantidade do item.",
    }
  );

const existingCustomerOrderFormSchema = z.object({
  customerMode: z.literal("existing"),
  customerId: z
    .string("Selecione um cliente para o pedido.")
    .trim()
    .min(1, "Selecione um cliente para o pedido")
    .pipe(z.uuid("ID de cliente inválido")),
  customer: z.undefined().optional(),
  items: orderItemsFormArraySchema,
});

const newCustomerOrderFormSchema = z.object({
  customerMode: z.literal("new"),
  customerId: z.undefined().optional(),
  customer: orderCustomerInputSchema,
  items: orderItemsFormArraySchema,
});

export type OrderCustomerInput = z.input<typeof orderCustomerInputSchema>;

export const createOrderFormSchema = z.discriminatedUnion("customerMode", [
  existingCustomerOrderFormSchema,
  newCustomerOrderFormSchema,
]);

export const createOrderItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Selecione um produto válido"),
  quantity: z
    .number()
    .int("A quantidade deve ser um número inteiro")
    .min(1, "A quantidade mínima é 1"),
});

export const createOrderSchema = z
  .object({
    customerId: optionalCustomerIdSchema,
    customer: orderCustomerInputSchema.optional(),
    items: z
      .array(createOrderItemInputSchema)
      .min(1, "Adicione pelo menos um produto ao pedido")
      .refine(
        (items) =>
          new Set(items.map((item) => item.productId)).size === items.length,
        {
          message:
            "Não repita o mesmo produto no pedido; ajuste a quantidade do item.",
        }
      ),
  })
  .superRefine((data, ctx) => {
    const hasExisting = data.customerId !== undefined;
    const hasNew = data.customer !== undefined;

    if (hasExisting && hasNew) {
      ctx.addIssue({
        code: "custom",
        path: ["customerId"],
        message:
          "Informe apenas um cliente existente ou os dados de um novo cliente, não ambos.",
      });
    }

    if (!hasExisting && !hasNew) {
      ctx.addIssue({
        code: "custom",
        path: ["customerId"],
        message:
          "Selecione um cliente existente ou preencha os dados de um novo cliente.",
      });
    }
  })
  .transform((data): CreateOrderDTO => {
    if (data.customerId !== undefined) {
      return {
        customerId: data.customerId,
        items: data.items,
      };
    }

    return {
      customer: data.customer!,
      items: data.items,
    };
  });

export const updateOrderStatusSchema = z.object({
  orderId: orderIdSchema,
  status: orderStatusSchema,
});

export type OrderItemFormValues = z.infer<typeof orderItemFormSchema>;
export type CreateOrderFormInput = z.input<typeof createOrderFormSchema>;
export type CreateOrderFormValues = z.output<typeof createOrderFormSchema>;
export type UpdateOrderStatusDTO = z.infer<typeof updateOrderStatusSchema>;
export type CreateOrderItemInput = z.infer<typeof createOrderItemInputSchema>;

export const DEFAULT_NEW_CUSTOMER_VALUES: OrderCustomerInput = {
  name: "",
  phone: "",
  street: "",
  district: "",
  number: "",
  complement: "",
};

export function toCreateOrderInput(
  values: CreateOrderFormValues
): CreateOrderInput {
  if (values.customerMode === "existing") {
    return {
      customerId: values.customerId,
      items: values.items,
    };
  }

  return {
    customer: values.customer,
    items: values.items,
  };
}



export const memberSchema = z.object({
  companyId: z.uuid(),
  email: z.email("Informe um e-mail válido."),
  role: z.enum(["admin", "operador"]),
});