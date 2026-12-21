"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Plus, Search, X } from "lucide-react"
import { useTable, type ColumnDef } from "@tanstack/react-table"

import { CreateProductForm } from "@/components/template/product-form"
import { ToggleEditProductDetails } from "@/components/organisms/product-details"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { features, type DataTableFeatures } from "./table-features"
import { ProductTableType } from "@/types"
import { Skeleton } from "../../ui/skeleton"

interface ProductDataTableProps {
  columns: ColumnDef<DataTableFeatures, ProductTableType>[]
  data: ProductTableType[]
}

function normalizeText(text: string) {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
}

export function ProductsDataTable({
  columns,
  data,
}: ProductDataTableProps) {
  const router = useRouter()
  const [search, setSearch] = useState("")
  const [selectedProduct, setSelectedProduct] = useState<ProductTableType | null>(null)

  const filteredData = useMemo(() => {
    const query = normalizeText(search.trim())
    if (!query) return data
    return data.filter((product) =>
      normalizeText(product.name).includes(query)
    )
  }, [data, search])

  const table = useTable({
    features,
    data: filteredData,
    columns,
  })

  return (
    <div className="flex flex-col rounded border h-full">
      <header className="w-full h-1/12 border-b flex items-center p-4">
        <h1 className="text-headings font-semibold text-2xl">Produtos</h1>
      </header>
        <header className="flex w-full h-16 shrink-0 items-center justify-between border-b px-4">
          <InputGroup className="max-w-sm">
            <InputGroupAddon align="inline-start">
              <Search />
            </InputGroupAddon>
            <InputGroupInput
              placeholder="Pesquisar produto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  aria-label="Limpar pesquisa"
                  onClick={() => setSearch("")}
                >
                  <X />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>

              <Button onClick={() => router.push("products/new")}>
                <Plus className="mr-2 h-4 w-4" />
                Adicionar produto
              </Button>
        </header>
      <div className="flex-1 overflow-y-auto pb-8">
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-background">
          {table.getHeaderGroups().map((headerGroup) => (
            <TableRow key={headerGroup.id}>
              {headerGroup.headers.map((header) => {
                return (
                  <TableHead key={header.id}>
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header}  />
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows?.length ? (
            table.getRowModel().rows.map((row) => (
              <TableRow
                key={row.id}
                data-state={row.getIsSelected() && "selected"}
                onClick={() => setSelectedProduct(row.original)}
                className="cursor-pointer"
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    onClick={
                      cell.column.id === "actions"
                        ? (e) => e.stopPropagation()
                        : undefined
                    }
                  >
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={columns.length} className="h-24 text-center">
                    <span className="font-heading font-semibold text-muted-foreground">Sem produtos</span>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      </div>

      <Dialog
        open={Boolean(selectedProduct)}
        onOpenChange={(open) => {
          if (!open) setSelectedProduct(null)
        }}
      >
        <DialogContent className="sm:max-w-6xl  max-h-[90vh] overflow-y-auto p-8\\">
          <DialogHeader className="">
            <DialogTitle className={"text-lg font-semibold"}>Detalhes do produto</DialogTitle>
          </DialogHeader>
          {selectedProduct && (
            <ToggleEditProductDetails
              key={selectedProduct.id}
              product={selectedProduct}
              onCancel={() => setSelectedProduct(null)}
              onSuccess={() => {
                setSelectedProduct(null)
                router.refresh()
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

interface ProductsDataTableSkeletonProps {
  rows?: number;
}

export function ProductsDataTableSkeleton({
  rows = 8,
}: ProductsDataTableSkeletonProps) {
  return (
    <div className="flex h-full flex-col rounded">
      <header className="flex h-1/12 w-full items-center border-b p-4">
        <Skeleton className="h-7 w-28" />
      </header>

      <header className="flex h-16 w-full shrink-0 items-center justify-between gap-4 border-b px-4">
        <Skeleton className="h-9 w-full max-w-sm rounded-md" />
        <Skeleton className="h-9 w-44 shrink-0 rounded-md" />
      </header>

      <div className="flex-1 overflow-y-auto">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-background">
            <TableRow>
              <TableHead className="w-[40%]">
                <Skeleton className="h-4 w-20" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-16" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-16" />
              </TableHead>
              <TableHead>
                <Skeleton className="h-4 w-14" />
              </TableHead>
              <TableHead className="text-right">
                <Skeleton className="ml-auto h-4 w-12" />
              </TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {Array.from({ length: rows }).map((_, index) => (
              <TableRow key={index}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-10 w-10 shrink-0 rounded-md" />
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-20" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-4 w-12" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-16 rounded-full" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="ml-auto h-8 w-8 rounded-md" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}