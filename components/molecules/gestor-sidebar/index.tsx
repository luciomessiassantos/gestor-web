"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeftRight,
  Boxes,
  ChevronsUpDown,
  ClipboardList,
  Home,
  Package,
  // Settings,
  // UserCog,
  type LucideIcon,
} from "lucide-react";
import type { CompanyRecord, CompanyRole } from "@/drizzle/schema";
import type { CompanyMembership } from "@/types";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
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
  currentCompany: CompanyRecord;
  role: CompanyRole;
  memberships: CompanyMembership[];
};

function buildOperationalItems(basePath: string): NavItem[] {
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

function buildAdminItems(_basePath: string): NavItem[] {
  return [
    // {
    //   title: "Equipe & Acessos",
    //   url: `${_basePath}/team`,
    //   icon: UserCog,
    // },
    // {
    //   title: "Configurações",
    //   url: `${_basePath}/settings`,
    //   icon: Settings,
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

export function AppSidebar({
  currentCompany,
  role,
  memberships,
  ...props
}: AppSidebarProps) {
  const pathname = usePathname();
  const basePath = `/gestor/${currentCompany.id}`;
  const isAdmin = role === "admin";

  const operationalItems = buildOperationalItems(basePath);
  const adminItems = buildAdminItems(basePath);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <SidebarMenuButton
                    size="lg"
                    tooltip={currentCompany.name}
                    className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
                  />
                }
              >
                <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 shrink-0 items-center justify-center rounded-lg">
                  <Boxes className="size-4" />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    {currentCompany.name}
                  </span>
                  <span className="text-muted-foreground truncate text-xs">
                    {isAdmin ? "Administrador" : "Operador"}
                  </span>
                </div>
                <ChevronsUpDown className="ml-auto size-4 shrink-0" />
              </DropdownMenuTrigger>

                <DropdownMenuContent
                align="start"
                side="bottom"
                sideOffset={4}
                className="w-64 rounded-lg"
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="text-muted-foreground text-xs">
                    Distribuidoras
                  </DropdownMenuLabel>
                  {memberships.map((item) => (
                    <DropdownMenuItem
                      key={item.company.id}
                      render={
                        <Link
                          href={`/gestor/${item.company.id}`}
                          className="flex w-full items-center justify-between gap-2"
                        />
                      }
                    >
                      <span className="truncate">{item.company.name}</span>
                      <Badge
                        variant={item.role === "admin" ? "default" : "outline"}
                        className="shrink-0 text-[10px]"
                      >
                        {item.role === "admin" ? "Admin" : "Operador"}
                      </Badge>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href="/gestor" />}>
                  Ver todas as unidades
                </DropdownMenuItem>
              </DropdownMenuContent>

            </DropdownMenu>



          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {operationalItems.map((item) => {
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

        {isAdmin && adminItems.length > 0 && (
          <SidebarGroup>
            <SidebarGroupLabel>Administração</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.url}>
                    <SidebarMenuButton
                      tooltip={item.title}
                      isActive={isRouteActive(pathname, item.url, basePath)}
                      render={<Link href={item.url} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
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