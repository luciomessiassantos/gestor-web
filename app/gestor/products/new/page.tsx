import { CreateProductForm } from "@/components/template/product-form";
import { Separator } from "@/components/ui/separator";
import { PackagePlusIcon } from "lucide-react";


export default function CreateProduct() {
    return(
        <main className="w-full h-full p-6 ">
            <section className="w-full max-h-11/12 border rounded p-6 overflow-y-auto space-y-4">
                <h1 className="text-2xl font-semibold flex items-center gap-3">
                    <div className="p-3 bg-primary/5 text-primary rounded">
                        <PackagePlusIcon />
                    </div>
                    Novo Produto
                </h1>
                <Separator />
                <CreateProductForm />
            </section>
        </main>
    )
}