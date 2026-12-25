"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { Eye, Loader2, PrinterIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { usePdfPrint } from "@/hooks/use-pdf-print";
import {
  DEFAULT_ORDER_PDF_TEMPLATE,
  ORDER_PDF_TEMPLATES,
  type OrderPdfTemplateId,
} from "@/lib/pdf/registry";

export type OrderPrintCardProps = {
  orderId: string;
  companyId?: string;
};

export function OrderPrintCard({ orderId, companyId }: OrderPrintCardProps) {
  const params = useParams<{ companyId?: string }>();
  const [selectedTemplate, setSelectedTemplate] = useState<OrderPdfTemplateId>(
    DEFAULT_ORDER_PDF_TEMPLATE
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const { printPdf, isPrinting } = usePdfPrint();

  const activeCompanyId = companyId ?? params?.companyId;
  const templates = Object.values(ORDER_PDF_TEMPLATES);
  const currentTemplateMeta = ORDER_PDF_TEMPLATES[selectedTemplate];

  const searchParams = new URLSearchParams({ template: selectedTemplate });
  if (activeCompanyId) {
    searchParams.set("companyId", activeCompanyId);
  }
  const pdfUrl = `/api/orders/${orderId}/pdf?${searchParams.toString()}`;

  return (
    <>
      <Card className="flex w-full flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center">
        <section className="flex items-center gap-3">
          <div className="bg-primary/10 text-primary border-primary/50 shrink-0 rounded-lg border p-2.5">
            <PrinterIcon size={16} />
          </div>
          <div>
            <h2 className="text-base font-semibold">Imprimir</h2>
            <p className="text-muted-foreground text-xs">
              Imprima ou visualize esse pedido como documento
            </p>
          </div>
        </section>

        <section className="flex flex-wrap items-center gap-2 sm:justify-end">
          <Select
            value={selectedTemplate}
            onValueChange={(value) => {
              if (value) setSelectedTemplate(value as OrderPdfTemplateId);
            }}
          >
            <SelectTrigger className="h-9 w-48 text-xs">
              <SelectValue placeholder="Modelo de folha">
                {currentTemplateMeta.label}
              </SelectValue>
            </SelectTrigger>
            <SelectContent align="end">
              {templates.map((tpl) => (
                <SelectItem key={tpl.id} value={tpl.id} className="text-xs">
                  {tpl.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setPreviewOpen(true)}
          >
            <Eye className="mr-1.5 h-3.5 w-3.5" />
            Visualizar
          </Button>

          <Button
            type="button"
            size="sm"
            disabled={isPrinting}
            onClick={() => printPdf(pdfUrl)}
          >
            {isPrinting ? (
              <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
            ) : (
              <PrinterIcon className="mr-1.5 h-3.5 w-3.5" />
            )}
            Imprimir
          </Button>
        </section>
      </Card>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="flex h-[85vh] max-w-4xl flex-col gap-3">
          <DialogHeader className="flex-row items-center justify-between space-y-0 pr-6">
            <div>
              <DialogTitle className="text-base">
                {currentTemplateMeta.label}
              </DialogTitle>
              <DialogDescription className="text-xs">
                {currentTemplateMeta.description}
              </DialogDescription>
            </div>

            <Button
              type="button"
              size="sm"
              disabled={isPrinting}
              onClick={() => printPdf(pdfUrl)}
            >
              <PrinterIcon className="mr-1.5 h-3.5 w-3.5" />
              Imprimir agora
            </Button>
          </DialogHeader>

          <div className="bg-muted/40 min-h-0 flex-1 overflow-hidden rounded-md border">
            {previewOpen && (
              <iframe
                src={pdfUrl}
                title={`Pré-visualização - ${currentTemplateMeta.label}`}
                className="h-full w-full border-0"
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}