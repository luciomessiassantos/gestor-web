import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GestorHeader } from "@/components/molecules/gestor-header";
import { AppSidebar } from "@/components/molecules/gestor-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { getAuthorizedCompany } from "@/lib/tenant";

type CompanyGestorLayoutProps = {
  children: React.ReactNode;
  params: Promise<{ companyId: string }>;
};

async function CompanyWorkspaceShell({
  children,
  params,
}: CompanyGestorLayoutProps) {
  const { companyId } = await params;
  const company = await getAuthorizedCompany(companyId);

  if (!company) {
    notFound();
  }

  return (
    <SidebarProvider>
      <div className="flex h-svh w-full overflow-hidden">
        <AppSidebar company={{ id: company.id, name: company.name }} />
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
          <GestorHeader />
          <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

export default function CompanyGestorLayout({
  children,
  params,
}: CompanyGestorLayoutProps) {
  return (
    <Suspense
      fallback={
        <div className="text-muted-foreground font-heading flex min-h-screen items-center justify-center text-sm">
          Carregando distribuidora...
        </div>
      }
    >
      <CompanyWorkspaceShell params={params}>{children}</CompanyWorkspaceShell>
    </Suspense>
  );
}