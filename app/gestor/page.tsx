import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import {
  CompaniesGrid,
  CompaniesGridSkeleton,
} from "@/components/template/companies-grid";
import { authOptions } from "@/lib/auth";
import { getUserCompaniesService } from "@/services/company.service";

async function UserCompaniesSection() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const memberships = await getUserCompaniesService(session.user.id);

  return <CompaniesGrid memberships={memberships} />;
}

export default function GestorSelectorPage() {
  return (
    <main className="mx-auto flex min-h-screen w-full md:w-8/12 flex-col gap-6 p-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight">
          Suas Distribuidoras
        </h1>
        <p className="text-sm text-muted-foreground">
          Selecione uma unidade para acessar pedidos, estoque e clientes.
        </p>
      </div>

      <Suspense fallback={<CompaniesGridSkeleton />}>
        <UserCompaniesSection />
      </Suspense>
    </main>
  );
}