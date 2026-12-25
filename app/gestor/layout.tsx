import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getServerSession } from "next-auth";
import { Toaster } from "@/components/ui/sonner";
import { authOptions } from "@/lib/auth";

async function GestorAuthGuard({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  return <>{children}</>;
}

export default function GestorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="text-muted-foreground font-heading flex min-h-screen items-center justify-center text-sm">
          Verificando sessão...
        </div>
      }
    >
      <GestorAuthGuard>
        {children}
        <Toaster />
      </GestorAuthGuard>
    </Suspense>
  );
}