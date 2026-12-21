import { Suspense } from "react";
import { ProductsDataTable, ProductsDataTableSkeleton } from "@/components/organisms/products-data-table";
import { prouductTabelColumns } from "@/components/organisms/products-data-table/columns";
import { listProductsService } from "@/services/products.service";

async function ProductsTable() {
  
  const products = await listProductsService();

  const tableData = products.map((product) => ({
    ...product,
    purchasePrice: Number(product.purchasePrice),
    salePrice: Number(product.salePrice),
  }));

  return <ProductsDataTable columns={prouductTabelColumns} data={tableData} />;
}

export default function ProductsPage() {
  return (
    <main className="w-full h-screen p-4 space-y-4">
      <main className="w-full h-full pb-4">
        <Suspense
          fallback={
            <div className="w-full h-full rounded border text-sm text-muted-foreground">
              <ProductsDataTableSkeleton />
            </div>
          }
        >
          <ProductsTable />
        </Suspense>
      </main>
    </main>
  );
}
