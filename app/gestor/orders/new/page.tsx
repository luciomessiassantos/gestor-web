import { CreateOrderForm } from "@/components/template/order-form";
import { listAvailableOrderProductsService, listSelectableCustomersService } from "@/services/order.service";



export default async function NewOrderPage() {
  const productsPromise = listAvailableOrderProductsService();
  const customersPromise = listSelectableCustomersService();

  return (
    <main className="flex min-h-0 w-full flex-1 flex-col gap-6 overflow-y-auto p-6 md:p-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Criar Pedido</h1>
        <p className="text-muted-foreground text-sm">
          Selecione os produtos, defina o cliente e finalize o registro do
          pedido.
        </p>
      </div>

      <CreateOrderForm productsPromise={productsPromise} customersPromise={customersPromise} />
    </main>
  );
}