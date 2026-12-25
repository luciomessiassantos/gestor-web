"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Boxes,
  ClipboardList,
  Home,
  Package,
  type LucideIcon,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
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

type AppSidebarProps = React.ComponentProps<typeof Sidebar> & {
  company: {
    id: string;
    name: string;
  };
};

function buildNavItems(basePath: string): NavItem[] {
  return [
    {
      title: "Página inicial",
      url: basePath,
      icon: Home,
    },
    {
      title: "Produtos",
      url: `${basePath}/products`,
      icon: Package,
      items: [
        {
          title: "Tabela",
          url: `${basePath}/products`,
          exclude: [`${basePath}/products/new`],
        },
        {
          title: "Criar Produto",
          url: `${basePath}/products/new`,
        },
      ],
    },
    {
      title: "Pedidos",
      url: `${basePath}/orders`,
      icon: ClipboardList,
      items: [
        {
          title: "Lista",
          url: `${basePath}/orders`,
          exclude: [`${basePath}/orders/new`],
        },
        {
          title: "Criar Pedido",
          url: `${basePath}/orders/new`,
        },
      ],
    },
    // {
    //   title: "Financeiro",
    //   url: `${basePath}/finance`,
    //   icon: DollarSignIcon,
    //   items: [
    //     {
    //       title: "Nota Fiscal",
    //       url: `${basePath}/finance/note`,
    //     },
    //   ],
    // },
  ];
}

function isRouteActive(
  pathname: string,
  url: string,
  basePath: string,
  exclude?: string[]
): boolean {
  const normalizedPath =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;

  if (normalizedPath === url) {
    return true;
  }

  if (url === basePath) {
    return false;
  }

  if (exclude?.includes(normalizedPath)) {
    return false;
  }

  return normalizedPath.startsWith(`${url}/`);
}

export function AppSidebar({ company, ...props }: AppSidebarProps) {
  const pathname = usePathname();
  const basePath = `/gestor/${company.id}`;
  const navItems = buildNavItems(basePath);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              tooltip={company.name}
              render={<Link href={basePath} />}
            >
              <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg">
                <Boxes className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-semibold">Gestor</span>
                <span className="text-muted-foreground truncate text-xs">
                  {company.name}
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
                      isRouteActive(pathname, sub.url, basePath, sub.exclude)
                    )
                  : isRouteActive(pathname, item.url, basePath);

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
                                basePath,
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

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              tooltip="Trocar distribuidora"
              render={<Link href="/gestor" />}
            >
              <ArrowLeftRight />
              <span>Trocar distribuidora</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}