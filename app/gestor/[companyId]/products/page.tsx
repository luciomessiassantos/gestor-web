import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  ProductsDataTable,
  ProductsDataTableSkeleton,
} from "@/components/organisms/products-data-table";
import { prouductTabelColumns } from "@/components/organisms/products-data-table/columns";
import { getAuthorizedCompany } from "@/lib/tenant";
import { listProductsService } from "@/services/products.service";

async function ProductsTable({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  const { companyId } = await params;
  const membership = await getAuthorizedCompany(companyId);

  if (!membership) {
    notFound();
  }

  const products = await listProductsService(membership.company.id);

  const tableData = products.map((product) => ({
    ...product,
    purchasePrice: Number(product.purchasePrice),
    salePrice: Number(product.salePrice),
  }));

  return <ProductsDataTable columns={prouductTabelColumns} data={tableData} />;
}

export default function ProductsPage({
  params,
}: {
  params: Promise<{ companyId: string }>;
}) {
  return (
    <main className="h-screen w-full space-y-4 p-4">
      <div className="h-full w-full pb-4">
        <Suspense
          fallback={
            <div className="h-full w-full rounded border text-sm text-muted-foreground">
              <ProductsDataTableSkeleton />
            </div>
          }
        >
          <ProductsTable params={params} />
        </Suspense>
      </div>
    </main>
  );
}