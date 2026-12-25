"use client";

import { useParams } from "next/navigation";
import { ClipboardList, FilePlus2, PackagePlus } from "lucide-react";
import {
  QuickActionCard,
  type QuickActionCardProps,
} from "@/components/molecules/quick-action-card";
import { cn } from "@/lib/utils";

type QuickActionsSectionProps = {
  companyId?: string;
  className?: string;
};

export function QuickActionsSection({
  companyId: companyIdProp,
  className,
}: QuickActionsSectionProps) {
  const params = useParams<{ companyId?: string }>();
  const companyId = companyIdProp ?? params?.companyId;
  const basePath = companyId ? `/gestor/${companyId}` : "/gestor";

  const quickActions: QuickActionCardProps[] = [
    {
      title: "Adicionar produto",
      description: "Cadastre um novo produto do estoque",
      href: `${basePath}/products/new`,
      icon: PackagePlus,
    },
    {
      title: "Criar pedido",
      description: "Crie um novo pedido",
      href: `${basePath}/orders/new`,
      icon: FilePlus2,
    },
    {
      title: "Visualizar pedidos",
      description: "Veja sua lista de pedidos",
      href: `${basePath}/orders`,
      icon: ClipboardList,
    },
  ];

  return (
    <section
      aria-labelledby="quick-actions-heading"
      className={cn("w-full max-w-5xl space-y-4", className)}
    >
      <div className="space-y-1 text-center sm:text-left">
        <h2
          id="quick-actions-heading"
          className="text-lg font-semibold tracking-tight"
        >
          Ações rápidas
        </h2>
        <p className="text-muted-foreground text-sm">
          Acesse diretamente os principais fluxos da operação
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
        {quickActions.map((action) => (
          <QuickActionCard key={action.title} {...action} />
        ))}
      </div>
    </section>
  );
}