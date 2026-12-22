import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { z } from "zod";
import { DeleteOrderCard } from "@/components/molecules/delete-order-card";
import { OrderPrintCard } from "@/components/molecules/order-print-card";
import { OrderMetadataCard } from "@/components/organisms/order-card-metadata";
import { OrderCustomerCard } from "@/components/organisms/order-customer-card";
import { OrderDetailHeaderCard } from "@/components/organisms/order-detail-header-card";
import { OrderSummaryCard } from "@/components/organisms/order-summary-card";
import { getOrderByIdService } from "@/services/order.service";

type OrderDetailPageProps = {
  params: Promise<{ orderId: string }>;
};

export default async function OrderDetailPage({
  params,
}: OrderDetailPageProps) {
  const { orderId } = await params;

  if (!z.uuid().safeParse(orderId).success) {
    notFound();
  }

  const order = await getOrderByIdService(orderId);

  if (!order) {
    notFound();
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6 p-6 md:p-8">
      <nav
        aria-label="Breadcrumb"
        className="text-muted-foreground flex items-center gap-1.5 text-xs"
      >
        <Link
          href="/gestor/orders"
          className="hover:text-foreground transition-colors"
        >
          Pedidos
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-foreground font-medium">Detalhes do Pedido</span>
      </nav>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <OrderDetailHeaderCard order={order} />
          <OrderSummaryCard order={order} />
          <OrderPrintCard orderId={order.id} />
          <DeleteOrderCard orderId={order.id} />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-1">
          <OrderCustomerCard customer={order.customer} />
          <OrderMetadataCard order={order} />
        </div>
      </div>
    </div>
  );
}