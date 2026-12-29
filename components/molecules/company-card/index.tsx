import Link from "next/link";
import {
  ArrowRight,
  Building2,
  MapPin,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import type { CompanyMembership } from "@/types";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

function formatCnpj(cnpj: string): string {
  const digits = cnpj.replace(/\D/g, "");
  if (digits.length !== 14) return cnpj;

  return digits.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5"
  );
}

export type CompanyCardProps = CompanyMembership;

export function CompanyCard({ company, role }: CompanyCardProps) {
  const isAdmin = role === "admin";

  return (
    <Card className="flex flex-col justify-between transition-colors hover:border-primary/50">
      <CardHeader className="gap-3">
        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:justify-between sm:gap-3">
          <div className="flex min-w-0 flex-1 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground sm:h-10 sm:w-10">
              <Building2 className="h-4 w-4" />
            </div>

            <div className="min-w-0 flex-1">
              <CardTitle className="line-clamp-2 text-base leading-snug sm:truncate font-semibold">
                {company.name}
              </CardTitle>
              <p className="mt-0.5 text-xs text-muted-foreground">
                CNPJ {formatCnpj(company.cnpj)}
              </p>
            </div>
          </div>

          <Badge
            variant={isAdmin ? "default" : "secondary"}
            className="shrink-0 self-start"
          >
            {isAdmin ? (
              <ShieldCheck className="mr-1 h-4 w-4" />
            ) : (
              <UserCheck className="mr-1 h-4 w-4" />
            )}
            {isAdmin ? "Administrador" : "Operador"}
          </Badge>
        </div>

        <CardDescription className="flex items-center gap-1.5 text-xs">
          <MapPin className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">
            {company.district} • {company.city}/{company.state}
          </span>
        </CardDescription>
      </CardHeader>

      <CardContent className="pt-0">
        <Link
          href={`/gestor/${company.id}`}
          className={cn(
            buttonVariants({ variant: "default" }),
            "h-10 w-full justify-between sm:w-auto sm:min-w-52"
          )}
        >
          <span>Acessar Distribuidora</span>
          <ArrowRight className="h-4 w-4 shrink-0" />
        </Link>
      </CardContent>
    </Card>
  );
}

export function CompanyCardSkeleton() {
  return (
    <Card className="flex flex-col justify-between">
      <CardHeader className="gap-3">
        <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:justify-between sm:gap-3">
          <div className="flex w-full min-w-0 flex-1 items-center gap-2.5">
            <Skeleton className="h-9 w-9 shrink-0 rounded-md sm:h-10 sm:w-10" />
            <div className="flex-1 space-y-1.5">
              <Skeleton className="h-4 w-40 max-w-full" />
              <Skeleton className="h-3 w-32" />
            </div>
          </div>

          <Skeleton className="h-5 w-24 shrink-0 rounded-full" />
        </div>

        <div className="flex items-center gap-1.5">
          <Skeleton className="h-3.5 w-3.5 shrink-0 rounded-full" />
          <Skeleton className="h-3 w-44 max-w-full" />
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <Skeleton className="h-10 w-full rounded-md sm:w-52" />
      </CardContent>
    </Card>
  );
}