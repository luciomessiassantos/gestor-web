CREATE TYPE "public"."order_status" AS ENUM('pending', 'done', 'cancelled');--> statement-breakpoint
ALTER TABLE "order" DROP CONSTRAINT "order_customer_id_customers_id_fk";
--> statement-breakpoint
ALTER TABLE "order" ALTER COLUMN "customer_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "order" ADD COLUMN "status" "order_status" DEFAULT 'pending' NOT NULL;--> statement-breakpoint
ALTER TABLE "order" ADD CONSTRAINT "order_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE set null ON UPDATE no action;