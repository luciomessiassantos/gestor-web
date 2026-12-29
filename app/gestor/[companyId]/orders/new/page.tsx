import { Suspense } from "react";
import { notFound } from "next/navigation";
import { CreateOrderForm } from "@/components/template/order-form";
import { getAuthorizedCompany } from "@/lib/tenant";
import {
  listAvailableOrderProductsService,
  listSelectableCustomersService,
} from "@/services/order.service";

type NewOrderPageProps = {
  params: Promise<{ companyId: string }>;
};

function OrderFormSkeleton() {
  return (
    <div className="space-y-6">
      <div className="bg-muted/60 h-28 animate-pulse rounded-xl border" />
      <div className="bg-muted/60 h-64 animate-pulse rounded-xl border" />
    </div>
  );
}

async function OrderFormLoader({ params }: NewOrderPageProps) {
  const { companyId } = await params;
  const membership = await getAuthorizedCompany(companyId);

  if (!membership) {
    notFound();
  }

  const productsPromise = listAvailableOrderProductsService(membership.company.id);
  const customersPromise = listSelectableCustomersService(membership.company.id);

  return (
    <CreateOrderForm
      productsPromise={productsPromise}
      customersPromise={customersPromise}
      companyId={companyId}
    />
  );
}

export default function NewOrderPage({ params }: NewOrderPageProps) {
  return (
    <main className="flex min-h-0 w-full flex-1 flex-col gap-6 overflow-y-auto p-6 md:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Criar Pedido</h1>
        <p className="text-muted-foreground text-sm">
          Selecione os produtos, defina o cliente e finalize o registro do
          pedido.
        </p>
      </div>

      <Suspense fallback={<OrderFormSkeleton />}>
        <OrderFormLoader params={params} />
      </Suspense>
    </main>
  );
}