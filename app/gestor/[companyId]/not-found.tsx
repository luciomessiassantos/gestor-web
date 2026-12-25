// app/gestor/[companyId]/not-found.tsx
import Link from "next/link";
import { Building2 } from "lucide-react";

export default function CompanyNotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <Building2 className="mb-3 h-10 w-10 text-muted-foreground" />
      <h2 className="text-lg font-semibold">Distribuidora não encontrada</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Esta unidade não existe ou você não tem permissão para acessá-la.
      </p>
      <Link
        href="/gestor"
        className="mt-5 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
      >
        Voltar para minhas distribuidoras
      </Link>
    </div>
  );
}