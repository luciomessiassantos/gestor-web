import { GestorHeader } from "@/components/molecules/gestor-header";
import { AppSidebar } from "@/components/molecules/gestor-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import { authOptions } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";


async function GestorAuthGuard({ children }: { children: React.ReactNode }) {
  await connection();
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  return <>{children}</>;
}




export default async function GestorLayout({ children }: LayoutProps<"/">) {



  return (
    <Suspense
      fallback={
        <div className="text-muted-foreground font-heading flex min-h-screen items-center justify-center text-sm">
          Verificando sessão...
        </div>
      }
    >
      <GestorAuthGuard> 
        <SidebarProvider>
            <div className="flex h-svh w-full overflow-hidden">
                <AppSidebar />
                <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                <GestorHeader />
                <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
                    {children}
                </main>
                </div>
            </div>
        </SidebarProvider>
      </GestorAuthGuard>
    </Suspense>
  );
}