import type { PdfContext } from "./printer";
import { buildDeliverySheetPdf, OrderPdfCompany } from "./templates/delivery-sheet.template";
import type { Order } from "@/types";

export type OrderPdfTemplateId = "delivery-sheet";

export type OrderPdfTemplateMeta = {
  id: OrderPdfTemplateId;
  label: string;
  description: string;
  build: (ctx: PdfContext, order: Order, company?: OrderPdfCompany | null) => void;
};

export const ORDER_PDF_TEMPLATES: Record<
  OrderPdfTemplateId,
  OrderPdfTemplateMeta
> = {
  "delivery-sheet": {
    id: "delivery-sheet",
    label: "Folha de Entrega (A4)",
    description: "Lista completa com preços, conferência e assinatura",
    build: buildDeliverySheetPdf,
  },
};

export const DEFAULT_ORDER_PDF_TEMPLATE: OrderPdfTemplateId = "delivery-sheet";