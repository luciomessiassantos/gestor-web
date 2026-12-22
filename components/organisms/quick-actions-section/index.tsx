"use client"
import { ClipboardList, FilePlus2, PackagePlus } from "lucide-react";
import {
  QuickActionCard,
  type QuickActionCardProps,
} from "@/components/molecules/quick-action-card";
import { cn } from "@/lib/utils";

const QUICK_ACTIONS: QuickActionCardProps[] = [
  {
    title: "Adicionar produto",
    description: "Cadastre um novo produto do estoque",
    href: "/gestor/products/new",
    icon: PackagePlus,
  },
  {
    title: "Criar pedido",
    description: "Crie um novo pedido",
    href: "/gestor/orders/new",
    icon: FilePlus2,
  },
  {
    title: "Visualizar pedidos",
    description: "Veja sua lista de pedidos",
    href: "/gestor/orders",
    icon: ClipboardList,
  },
];

type QuickActionsSectionProps = {
  className?: string;
};

export function QuickActionsSection({ className }: QuickActionsSectionProps) {
  return (
    <section
      aria-labelledby="quick-actions-heading"
      className={cn("w-full max-w-5xl space-y-4", className)}
    >
      <div className="space-y-1 text-center sm:text-left ">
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
        {QUICK_ACTIONS.map((action) => (
          <QuickActionCard key={action.title} {...action} />
        ))}
      </div>
    </section>
  );
}