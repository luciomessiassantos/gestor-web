"use client";

import { Fragment } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { SidebarTrigger } from "@/components/ui/sidebar";

export type BreadcrumbEntry = {
  label: string;
  href: string;
  isCurrent: boolean;
};

interface GestorHeaderProps {
  companyId?: string;
  companyName?: string;
}

const ROUTE_LABELS_PT: Record<string, string> = {
  gestor: "Gestor",
  products: "Produtos",
  orders: "Pedidos",
  customers: "Clientes",
  finance: "Financeiro",
  note: "Nota Fiscal",
  team: "Equipe",
  settings: "Configurações",
  new: "Novo",
  edit: "Editar",
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function translateSegment(
  segment: string,
  companyId?: string,
  companyName?: string
): string {
  if (companyId && segment === companyId) {
    return companyName ?? "Painel";
  }

  if (ROUTE_LABELS_PT[segment]) {
    return ROUTE_LABELS_PT[segment];
  }

  if (UUID_REGEX.test(segment)) {
    return "Detalhes";
  }

  return segment.charAt(0).toUpperCase() + segment.slice(1);
}

function buildBreadcrumbsFromPath(
  pathname: string,
  companyId?: string,
  companyName?: string
): BreadcrumbEntry[] {
  const segments = pathname.split("/").filter(Boolean);

  return segments.map((segment, index) => ({
    label: translateSegment(segment, companyId, companyName),
    href: `/${segments.slice(0, index + 1).join("/")}`,
    isCurrent: index === segments.length - 1,
  }));
}

export function GestorHeader({ companyId, companyName }: GestorHeaderProps) {
  const pathname = usePathname();
  const items = buildBreadcrumbsFromPath(pathname, companyId, companyName);

  return (
    <header className="flex h-1/12 min-h-14 w-full shrink-0 items-center gap-2 border-b px-4 md:px-6">
      <div className="flex h-full w-12 items-center border-r">
        <SidebarTrigger />
      </div>

      <Breadcrumb>
        <BreadcrumbList>
          {items.map((item) => (
            <Fragment key={item.href}>
              <BreadcrumbItem>
                {item.isCurrent ? (
                  <BreadcrumbPage>{item.label}</BreadcrumbPage>
                ) : (
                  <BreadcrumbLink render={<Link href={item.href} prefetch={false} />}>
                    {item.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>

              {!item.isCurrent && <BreadcrumbSeparator />}
            </Fragment>
          ))}
        </BreadcrumbList>
      </Breadcrumb>
    </header>
  );
}