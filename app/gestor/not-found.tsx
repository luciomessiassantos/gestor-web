import Link from "next/link";
import { ClipboardList, FileSearch, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function GestorNotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center p-4">
      <Card className="w-full max-w-md text-center">
        <CardContent className="flex flex-col items-center gap-4 pt-8 pb-8">
          <div className="bg-primary/10 text-primary border-primary/30 rounded-xl border p-3">
            <FileSearch className="h-6 w-6" />
          </div>

          <div className="space-y-1.5">
            <p className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
              Erro 404 • Área do Gestor
            </p>
            <h1 className="text-xl font-semibold">
              Registro ou página não encontrada
            </h1>
            <p className="text-muted-foreground text-sm">
              O pedido, cliente ou seção que você tentou acessar não existe ou
              foi removido.
            </p>
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
            <Button variant="outline" size="sm">
              <Link href="/gestor">
                <LayoutDashboard className="mr-1.5 h-4 w-4" />
                Início do painel
              </Link>
            </Button>
            <Button size="sm">
              <Link href="/gestor/orders">
                <ClipboardList className="mr-1.5 h-4 w-4" />
                Ver pedidos
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}