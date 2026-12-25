import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function OrderNotFound() {
  return (
    <div className="flex w-full flex-1 items-center justify-center p-6 md:p-8">
      <Card className="w-full max-w-md">
        <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
          <div className="bg-muted text-muted-foreground flex h-12 w-12 items-center justify-center rounded-full">
            <FileQuestion className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Pedido não encontrado</h2>
            <p className="text-muted-foreground text-sm">
              O identificador informado não corresponde a nenhum pedido
              registrado.
            </p>
          </div>
          <Button variant="outline" size="sm">
            <Link href="/gestor/orders">Voltar para pedidos</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}