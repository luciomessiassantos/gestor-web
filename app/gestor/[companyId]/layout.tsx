import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getAuthorizedCompany } from "@/lib/tenant";
import { getUserCompaniesService } from "@/services/company.service";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/molecules/gestor-sidebar";
import { GestorHeader } from "@/components/molecules/gestor-header";


interface CompanyWorkspaceLayoutProps {
  children: React.ReactNode;
  params: Promise<{ companyId: string }>;
}

export default async function CompanyWorkspaceLayout({
  children,
  params,
}: CompanyWorkspaceLayoutProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const { companyId } = await params;
  const membership = await getAuthorizedCompany(companyId);

  if (!membership) {
    redirect("/gestor");
  }

  const allMemberships = await getUserCompaniesService(session.user.id);

  return (
    <SidebarProvider className="h-dvh overflow-hidden">
      <AppSidebar
        currentCompany={membership.company}
        role={membership.role}
        memberships={allMemberships}
      />
      <SidebarInset className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <GestorHeader
          companyId={membership.company.id}
          companyName={membership.company.name}
        />
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}