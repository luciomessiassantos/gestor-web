import Link from "next/link";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { ArrowRight, Building2, MapPin } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { listCompaniesByUserIdService } from "@/services/company.service";

function formatCnpj(digits: string): string {
  return digits.replace(
    /^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/,
    "$1.$2.$3/$4-$5"
  );
}

export default async function GestorCompaniesPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const companies = await listCompaniesByUserIdService(session.user.id);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Suas Distribuidoras
          </h1>
          <p className="text-sm text-muted-foreground">
            Selecione uma unidade para gerenciar estoque, clientes e pedidos.
          </p>
        </div>

        {/* Acione aqui seu modal/formulário com createCompanyAction */}
      </header>

      {companies.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-12 text-center">
          <Building2 className="mb-3 h-10 w-10 text-muted-foreground" />
          <h2 className="text-base font-medium">
            Nenhuma distribuidora cadastrada
          </h2>
          <p className="mt-1 max-w-md text-sm text-muted-foreground">
            Cadastre sua primeira distribuidora para começar a controlar
            produtos e entregas.
          </p>
        </div>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((company) => (
            <Link
              key={company.id}
              href={`/gestor/${company.id}`}
              className="group flex flex-col justify-between rounded-xl border bg-card p-5 transition-colors hover:border-primary/60 hover:bg-accent/30"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Building2 className="h-5 w-5" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </div>

                <div>
                  <h2 className="font-semibold leading-snug text-foreground">
                    {company.name}
                  </h2>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    CNPJ {formatCnpj(company.cnpj)}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex items-center gap-1.5 border-t pt-3 text-xs text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {company.street}, {company.number} — {company.district}
                </span>
              </div>
            </Link>
          ))}
        </section>
      )}
    </main>
  );
}