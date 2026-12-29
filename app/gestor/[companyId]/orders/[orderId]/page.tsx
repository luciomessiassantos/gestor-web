import { Suspense } from "react";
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
import { getAuthorizedCompany } from "@/lib/tenant";
import { getOrderByIdService } from "@/services/order.service";

type OrderDetailPageProps = {
  params: Promise<{ companyId: string; orderId: string }>;
};

function OrderDetailSkeleton() {
  return (
    <div className="flex w-full flex-1 flex-col gap-6 p-6 md:p-8">
      <div className="bg-muted h-4 w-44 animate-pulse rounded" />

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">
        <div className="flex flex-col gap-6 lg:col-span-2">
          <div className="bg-muted/60 h-32 animate-pulse rounded-xl border" />
          <div className="bg-muted/60 h-64 animate-pulse rounded-xl border" />
        </div>

        <div className="flex flex-col gap-6 lg:col-span-1">
          <div className="bg-muted/60 h-44 animate-pulse rounded-xl border" />
          <div className="bg-muted/60 h-36 animate-pulse rounded-xl border" />
        </div>
      </div>
    </div>
  );
}

async function OrderDetailContent({ params }: OrderDetailPageProps) {
  const { companyId, orderId } = await params;

  if (!z.uuid().safeParse(orderId).success) {
    notFound();
  }

  const membership = await getAuthorizedCompany(companyId);

  if (!membership) {
    notFound();
  }

  const order = await getOrderByIdService(membership.company.id, orderId);

  if (!order) {
    notFound();
  }

  return (
    <div className="flex w-full flex-1 flex-col gap-6 p-6 md:p-8 overflow-y-auto">
      <nav
        aria-label="Breadcrumb"
        className="text-muted-foreground flex items-center gap-1.5 text-xs"
      >
        <Link
          href={`/gestor/${membership.company.id}/orders`}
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

export default function OrderDetailPage({ params }: OrderDetailPageProps) {
  return (
    <Suspense fallback={<OrderDetailSkeleton />}>
      <OrderDetailContent params={params} />
    </Suspense>
  );
}