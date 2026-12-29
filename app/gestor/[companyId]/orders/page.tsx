import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClipboardList, Plus } from "lucide-react";
import { OrderCard, OrderCardSkeleton } from "@/components/molecules/order-card";
import { Button } from "@/components/ui/button";
import { getAuthorizedCompany } from "@/lib/tenant";
import { listOrdersService } from "@/services/order.service";

function OrderSkeletonGrid() {
  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <OrderCardSkeleton key={index} />
      ))}
    </div>
  );
}

async function CreateOrderHeaderButton({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;

  return (
    <Button
      nativeButton={false}
      render={<Link href={`/gestor/${companyId}/orders/new`} />}
    >
      <Plus className="mr-2 h-4 w-4" />
      Criar Pedido
    </Button>
  );
}
async function OrdersList({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const membership = await getAuthorizedCompany(companyId);

  if (!membership) {
    notFound();
  }

  const { pending, others, all } = await listOrdersService(membership.company.id);

  if (all.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
        <ClipboardList className="text-muted-foreground mb-3 h-10 w-10" />
        <h2 className="text-base font-semibold">Nenhum pedido registrado</h2>
        <p className="text-muted-foreground mt-1 max-w-sm text-sm">
          Crie o primeiro pedido para acompanhar o status de entrega e a baixa
          automática no estoque.
        </p>
        <Button
          className="mt-4"
          nativeButton={false}
          render={<Link href={`/gestor/${membership.company.id}/orders/new`} />}
        >
          <Plus className="mr-2 h-4 w-4" />
          Criar Pedido
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-0 flex-1 space-y-8 overflow-y-auto p-2">
      {pending.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-300" />
            <h2 className="text-sm font-semibold uppercase tracking-wide">
              Pendentes ({pending.length})
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pending.map((order) => (
              <OrderCard key={order.id} data={order} companyId={companyId} />
            ))}
          </div>
        </section>
      )}

      {others.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-muted-foreground text-sm font-semibold uppercase tracking-wide">
            Concluídos e Cancelados ({others.length})
          </h2>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {others.map((order) => (
              <OrderCard key={order.id} data={order} companyId={companyId} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function Orders({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  return (
    <main className="flex min-h-0 w-full flex-1 flex-col gap-6 overflow-hidden p-6 md:p-8">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Pedidos</h1>
          <p className="text-muted-foreground text-sm">
            Acompanhe os pedidos pendentes e o histórico de entregas.
          </p>
        </div>

        <Suspense
          fallback={
            <Button disabled>
              <Plus className="mr-2 h-4 w-4" />
              Criar Pedido
            </Button>
          }
        >
          <CreateOrderHeaderButton params={params} />
        </Suspense>
      </div>

      <Suspense fallback={<OrderSkeletonGrid />}>
        <OrdersList params={params} />
      </Suspense>
    </main>
  );
}