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
} from "drizzle-orm/pg-core";



export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: varchar("name", { length: 255 }).notNull(),

  description: varchar("description", { length: 500 }),

  images: text("images").array().notNull().default([]),

  purchasePrice: numeric("purchase_price", {
    precision: 10,
    scale: 2,
  }).notNull(),

  salePrice: numeric("sale_price", {
    precision: 10,
    scale: 2,
  }).notNull(),

  stockQuantity: integer("stock_quantity").notNull().default(0),

  active: boolean("active").notNull().default(true),

  createdAt: timestamp("created_at").defaultNow().notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull()

});


export const orderItems = pgTable("order_items", {
  id: uuid("id").defaultRandom().primaryKey(),

  productId: uuid("product_id").references(() => products.id, {
    onDelete: "set null",
  }),
  orderId: uuid("order_id")
    .notNull()
    .references(() => order.id, { onDelete: "cascade" }),
  quantity: integer("quantity").notNull().default(1),
  subtotal: numeric("subtotal", {
    precision: 10,
    scale: 2,
  }).notNull(),
});


export const customers = pgTable("customers", {
  id: uuid("id").defaultRandom().primaryKey(),

  name: varchar("name", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 20 }),

  // Campos que compõem o Value Object Address
  street: varchar("street", { length: 255 }).notNull(),
  district: varchar("district", { length: 150 }).notNull(),
  number: varchar("number", { length: 20 }).notNull(),
  complement: varchar("complement", { length: 255 }),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
});


export const orderStatusEnum = pgEnum("order_status", [
  "pending",
  "done",
  "cancelled",
]);

export const order = pgTable("order", {
  id: uuid("id").defaultRandom().primaryKey(),

  total: numeric("total_order", {
    precision: 10,
    scale: 2,
  }).notNull(),

  customerId: uuid("customer_id").references(() => customers.id, {
      onDelete: "set null",
    }),

  status: orderStatusEnum("status").notNull().default("pending"),

  createdAt: timestamp("created_at").defaultNow().notNull(),

  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull()

});



export const customersRelations = relations(customers, ({ many }) => ({
  orders: many(order),
}));

export const orderRelations = relations(order, ({ one, many }) => ({
  customer: one(customers, {
    fields: [order.customerId],
    references: [customers.id],
  }),
  items: many(orderItems),
}));

export const productsRelations = relations(products, ({ many }) => ({
  orderItems: many(orderItems),
}));

export const orderItemsRelations = relations(orderItems, ({ one }) => ({
  order: one(order, {
    fields: [orderItems.orderId],
    references: [order.id],
  }),
  product: one(products, {
    fields: [orderItems.productId],
    references: [products.id],
  }),
}));


export type OrderStatus = (typeof orderStatusEnum.enumValues)[number];