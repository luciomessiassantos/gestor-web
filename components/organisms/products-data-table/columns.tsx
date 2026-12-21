"use client"

import { createColumnHelper } from "@tanstack/react-table"
 
import { type DataTableFeatures } from "./table-features"
import { ProductTableType } from "@/types"
import { Badge } from "../../ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "../../ui/dropdown-menu";
import { Button } from "../../ui/button";
import { ArrowUpDown, EditIcon, MoreHorizontal, Trash2Icon } from "lucide-react";
import { ProductRowActions } from "./product-actions";


const columnHelper = createColumnHelper<DataTableFeatures, ProductTableType>();

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
});

function formatBRL(value: number) {
    return currencyFormatter.format(value);
}

function sortableHeader(label: string) {
    return ({ column }: { column: { toggleSorting: (desc?: boolean) => void; getIsSorted: () => false | "asc" | "desc" } }) => (
        <Button
            variant="ghost"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        >
            {label}
            <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
    );
}

export const prouductTabelColumns = columnHelper.columns([

    columnHelper.accessor("name", {
        header: "Nome",
    }),

    columnHelper.accessor("purchasePrice", {
        header: sortableHeader("Preço de Compra"),
        cell: ({ getValue }) => (
            <div className="text-center">{formatBRL(getValue<number>())}</div>
        ),
    }),

    columnHelper.accessor("salePrice", {
        header: sortableHeader("Preço de Venda"),
        cell: ({ getValue }) => (
            <div className="text-center">{formatBRL(getValue<number>())}</div>
        ),
    }),

    columnHelper.accessor("active", {
        header: "Status",
        cell: ({ getValue }) => {
            const v = getValue<boolean>();

            if (v) {
                return (
                    <Badge className="bg-green-600 text-white hover:bg-green-600/90 p-1 rounded">
                        Disponível
                    </Badge>
                );
            } else {
                return (
                    <Badge variant="destructive" className="bg-red-600 text-white hover:bg-red-600/90 p-1 rounded">
                        Indisponível
                    </Badge>
                );
            }
        }
    }),

    columnHelper.accessor("stockQuantity", {
        header: sortableHeader("Estoque"),
        cell: ({ getValue }) => (
            <div className="text-center">{getValue<number>()}</div>
        ),
    }),

    columnHelper.display({
        id: "actions",
        cell: ({ row }) => {
            return(
                <ProductRowActions productId={row.original.id} productName={row.original.name} />
            )
        }
    })
])

