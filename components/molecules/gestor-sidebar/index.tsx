"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Boxes,
  ClipboardList,
  DollarSignIcon,
  Home,
  Package,
  ReceiptText,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";

type NavSubItem = {
  title: string;
  url: string;
  exclude?: string[];
};

type NavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  items?: NavSubItem[];
};

const navItems: NavItem[] = [
  {
    title: "Página inicial",
    url: "/gestor",
    icon: Home,
  },
  {
    title: "Produtos",
    url: "/gestor/products",
    icon: Package,
    items: [
      {
        title: "Tabela",
        url: "/gestor/products",
        exclude: ["/gestor/products/new"],
      },
      {
        title: "Criar Produto",
        url: "/gestor/products/new",
      },
    ],
  },
  {
    title: "Pedidos",
    url: "/gestor/orders",
    icon: ClipboardList,
    items: [
      {
        title: "Lista",
        url: "/gestor/orders",
        exclude: ["/gestor/orders/new"],
      },
      {
        title: "Criar Pedido",
        url: "/gestor/orders/new",
      },
    ],
  },
  // {
  //   title: "Financeiro",
  //   url: "/gestor/finance",
  //   icon: DollarSignIcon,
  //   items: [
  //     {
  //       title: "Nota Fiscal",
  //       url: "/gestor/finance/note",
  //     },
  //   ],
  // },
];

function isRouteActive(
  pathname: string,
  url: string,
  exclude?: string[]
): boolean {
  const normalizedPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  if (normalizedPath === url) {
    return true;
  }

  if (url === "/gestor") {
    return false;
  }

  if (exclude?.includes(normalizedPath)) {
    return false;
  }

  return normalizedPath.startsWith(`${url}/`);
}

export function AppSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip="Gestor"
              render={<Link href="/gestor" />}
            >
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg">
                <Boxes className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Gestor</span>
                <span className="text-muted-foreground truncate text-xs">
                  Distribuidora
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const hasSubItems = Boolean(item.items?.length);
                const isItemActive = hasSubItems
                  ? item.items!.some((sub) =>
                      isRouteActive(pathname, sub.url, sub.exclude)
                    )
                  : isRouteActive(pathname, item.url);

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      tooltip={item.title}
                      isActive={isItemActive}
                      render={<Link href={item.url} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>

                    {hasSubItems && (
                      <SidebarMenuSub>
                        {item.items!.map((subItem) => (
                          <SidebarMenuSubItem key={subItem.url}>
                            <SidebarMenuSubButton
                              isActive={isRouteActive(
                                pathname,
                                subItem.url,
                                subItem.exclude
                              )}
                              render={<Link href={subItem.url} />}
                            >
                              <span>{subItem.title}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}