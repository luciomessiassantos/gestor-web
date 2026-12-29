import { Suspense } from "react";
import { notFound } from "next/navigation";
import { QuickActionsSection } from "@/components/organisms/quick-actions-section";
import { getAuthorizedCompany } from "@/lib/tenant";

type CompanyDashboardPageProps = {
  params: Promise<{ companyId: string }>;
};

function DashboardSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6">
      <div className="space-y-2">
        <div className="bg-muted h-7 w-56 animate-pulse rounded" />
        <div className="bg-muted h-4 w-72 animate-pulse rounded" />
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="bg-muted/60 h-32 animate-pulse rounded-xl border"
          />
        ))}
      </div>
    </div>
  );
}

async function CompanyDashboardContent({
  params,
}: CompanyDashboardPageProps) {
  const { companyId } = await params;
  const membership = await getAuthorizedCompany(companyId);

  if (!membership) {
    notFound();
  }

  const { company } = membership;


  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6">
      <header className="space-y-1 text-center sm:text-left">
        <h1 className="text-2xl font-semibold tracking-tight">
          {company.name}
        </h1>
        <p className="text-muted-foreground text-sm">
          {company.street}, {company.number} — {company.district},{" "}
          {company.city}/{company.state}
        </p>
      </header>

      <QuickActionsSection companyId={company.id} />
    </main>
  );
}

export default function CompanyDashboardPage({
  params,
}: CompanyDashboardPageProps) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <CompanyDashboardContent params={params} />
    </Suspense>
  );
}