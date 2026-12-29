import { relations } from "drizzle-orm";
import {
  pgTable,
  uuid,
  varchar,
  integer,
  numeric,
  boolean,
  timestamp,
  text,
  pgEnum,
  primaryKey,
  index,
} from "drizzle-orm/pg-core";
import { AdapterAccount } from "next-auth/adapters";



export const products = pgTable(
  "products",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    images: text("images").array().default([]).notNull(),
    purchasePrice: numeric("purchase_price", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(),
    salePrice: numeric("sale_price", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(),
    stockQuantity: integer("stock_quantity").default(0).notNull(),
    active: boolean("active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("products_company_id_idx").on(table.companyId)]
);


export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),

  productId: uuid("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  orderId: uuid("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull().default(1),
  subtotal: numeric("subtotal", {
    precision: 10,
    scale: 2,
  }).notNull(),
});


export const customers = pgTable(
  "customers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    street: text("street").notNull(),
    district: text("district").notNull(),
    number: text("number").notNull(),
    complement: text("complement"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("customers_company_id_idx").on(table.companyId)]
);


export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "done",
  "cancelled",
]);

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    status: orderStatusEnum("status").default("pending").notNull(),
    total: numeric("total", { precision: 10, scale: 2 })
      .default("0.00")
      .notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("orders_company_id_idx").on(table.companyId),
    index("orders_customer_id_idx").on(table.customerId),
  ]
);


export const companies = pgTable("companies", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 160 }).notNull(),
  cnpj: varchar("cnpj", { length: 14 }).notNull().unique(),
  phone: varchar("phone", { length: 20 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  cep: varchar("cep", { length: 8 }).notNull(),
  street: varchar("street", { length: 160 }).notNull(),
  district: varchar("district", { length: 120 }).notNull(),
  number: varchar("number", { length: 20 }).notNull(),
  city: varchar("city", { length: 120 }).notNull(),
  state: varchar("state", { length: 2 }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});



export const companiesRelations = relations(companies, ({ many }) => ({
  userCompanies: many(userCompany),
  products: many(products),
  customers: many(customers),
  orders: many(orders),
}));

export type CompanyRecord = typeof companies.$inferSelect;
export type NewCompanyRecord = typeof companies.$inferInsert;


export const companyRoleEnum = pgEnum("company_role", ["admin", "operador"]);

export type CompanyRole = (typeof companyRoleEnum.enumValues)[number]; // "admin" | "operador"

export const userCompany = pgTable(
  "company_user",
  {
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    companyId: uuid("company_id")
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    role: companyRoleEnum("role").notNull().default("operador"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.companyId] }),
    index("company_user_company_id_idx").on(table.companyId),
  ]
);

export const userCompanyRelations = relations(userCompany, ({ one }) => ({
  user: one(users, {
    fields: [userCompany.userId],
    references: [users.id],
  }),
  company: one(companies, {
    fields: [userCompany.companyId],
    references: [companies.id],
  }),
}));

export type UserCompany = typeof userCompany.$inferSelect;
export type NewUserCompany = typeof userCompany.$inferInsert;




export const customersRelations = relations(customers, ({ one, many }) => ({
  company: one(companies, {
    fields: [customers.companyId],
    references: [companies.id],
  }),
  orders: many(orders),
}));

export const orderRelations = relations(orders, ({ one, many }) => ({
  customer: one(customers, {
    fields: [orders.customerId],
    references: [customers.id],
  }),
  items: many(orderItems),
}));


export const productsRelations = relations(products, ({ one, many }) => ({
  company: one(companies, {
    fields: [products.companyId],
    references: [companies.id],
  }),
  orderItems: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(orders, {
    fields: [orderItems.orderId],
    references: [orders.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));


export type OrderStatus = (typeof orderStatusEnum.enumValues)[number];



/**
 * Next Auth drizzler adapter
 */
export type UserRole = "admin" | "operator";

export const users = pgTable("users", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name"),
  email: text("email").notNull().unique(),
  emailVerified: timestamp("emailVerified", { mode: "date" }),
  image: text("image"),
  // Campos opcionais para login com e-mail/senha ou controle de acesso
  passwordHash: text("password_hash"),
  role: text("role").$type<UserRole>().default("operator").notNull(),
});


export const usersRelations = relations(users, ({ many }) => ({
  userCompanies: many(userCompany),
}));


export const accounts = pgTable(
  "accounts",
  {
    userId: text("userId")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").$type<AdapterAccount["type"]>().notNull(),
    provider: text("provider").notNull(),
    providerAccountId: text("providerAccountId").notNull(),
    refresh_token: text("refresh_token"),
    access_token: text("access_token"),
    expires_at: integer("expires_at"),
    token_type: text("token_type"),
    scope: text("scope"),
    id_token: text("id_token"),
    session_state: text("session_state"),
  },
  (account) => [
    primaryKey({
      columns: [account.provider, account.providerAccountId],
    }),
  ]
);

export const sessions = pgTable("sessions", {
  sessionToken: text("sessionToken").primaryKey(),
  userId: text("userId")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expires: timestamp("expires", { mode: "date" }).notNull(),
});

export const verificationTokens = pgTable(
  "verificationTokens",
  {
    identifier: text("identifier").notNull(),
    token: text("token").notNull(),
    expires: timestamp("expires", { mode: "date" }).notNull(),
  },
  (vt) => [
    primaryKey({
      columns: [vt.identifier, vt.token],
    }),
  ]
);