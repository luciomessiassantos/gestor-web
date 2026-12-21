"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { ArrowLeft, Loader2, Lock, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setIsLoading(false);

    if (!result || result.error) {
      setError("E-mail ou senha inválidos.");
      return;
    }

    router.push("/gestor");
    router.refresh();
  }

  return (
    <main className="bg-muted/30 flex min-h-screen flex-col items-center justify-center p-4">
      <div className="mb-4 w-full max-w-sm">
        <Button variant="ghost" size="sm" className="px-2 ">
          <Link href="/" className="flex flex-row items-center gap-2">
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            Voltar ao início
          </Link>
        </Button>
      </div>

      <Card className="w-full max-w-sm p-4 py-6">
        <CardHeader className="space-y-2 text-center">
          <div className="bg-primary/10 text-primary border-primary/30 mx-auto flex h-11 w-11 items-center justify-center rounded-xl border">
            <PackageCheck className="h-5 w-5" />
          </div>
          <CardTitle className="text-xl">Acesso ao Painel</CardTitle>
          <CardDescription>
            Entre com suas credenciais para gerenciar pedidos e entregas
          </CardDescription>
        </CardHeader>

        <CardContent className="p-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="gestor@distribuidora.local"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Senha</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="text-destructive bg-destructive/10 rounded-md px-3 py-2 text-xs font-medium">
                {error}
              </p>
            )}

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Lock className="mr-2 h-4 w-4" />
              )}
              Entrar no sistema
            </Button>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}