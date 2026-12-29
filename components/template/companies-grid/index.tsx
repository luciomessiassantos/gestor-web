
import { CompanyCard, CompanyCardSkeleton } from "@/components/molecules/company-card";
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { CompanyMembership } from "@/types";

interface CompaniesGridProps {
  memberships: CompanyMembership[];
  emptyAction?: React.ReactNode;
}

export function CompaniesGrid({
  memberships,
  emptyAction,
}: CompaniesGridProps) {
  if (memberships.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Nenhuma distribuidora vinculada</CardTitle>
          <CardDescription>
            Cadastre uma nova distribuidora ou solicite vínculo ao administrador
            da unidade.
          </CardDescription>
        </CardHeader>
        {emptyAction && <CardFooter>{emptyAction}</CardFooter>}
      </Card>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {memberships.map((membership) => (
        <CompanyCard
          key={membership.company.id}
          company={membership.company}
          role={membership.role}
        />
      ))}
    </div>
  );
}

interface CompaniesGridSkeletonProps {
  count?: number;
}

export function CompaniesGridSkeleton({
  count = 2,
}: CompaniesGridSkeletonProps) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2" aria-busy="true">
      {Array.from({ length: count }).map((_, index) => (
        <CompanyCardSkeleton key={index} />
      ))}
    </div>
  );
}