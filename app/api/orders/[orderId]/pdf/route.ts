import { NextResponse, type NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";
import { authOptions } from "@/lib/auth";
import { renderPdfFromBuilder } from "@/lib/pdf/printer";
import {
  DEFAULT_ORDER_PDF_TEMPLATE,
  ORDER_PDF_TEMPLATES,
  type OrderPdfTemplateId,
} from "@/lib/pdf/registry";
import { TenantContextError, getAuthorizedCompany, requireCompanyId } from "@/lib/tenant";
import { getOrderByIdService } from "@/services/order.service";

type RouteContext = {
  params: Promise<{ orderId: string }>;
};

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { orderId } = await params;
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }

  if (!z.uuid().safeParse(orderId).success) {
    return NextResponse.json({ message: "UUID inválido." }, { status: 400 });
  }

  const companyIdParam =
    request.nextUrl.searchParams.get("companyId") ?? undefined;

  if (companyIdParam && !z.uuid().safeParse(companyIdParam).success) {
    return NextResponse.json(
      { message: "ID da distribuidora inválido." },
      { status: 400 }
    );
  }

  let companyId: string;

  try {
    companyId = await requireCompanyId(companyIdParam);
  } catch (error) {
    if (error instanceof TenantContextError) {
      return NextResponse.json({ message: error.message }, { status: 403 });
    }
    throw error;
  }



  const templateParam = request.nextUrl.searchParams.get("template");
  const templateId: OrderPdfTemplateId =
    templateParam && templateParam in ORDER_PDF_TEMPLATES
      ? (templateParam as OrderPdfTemplateId)
      : DEFAULT_ORDER_PDF_TEMPLATE;

  const order = await getOrderByIdService(companyId, orderId);

  if (!order) {
    return NextResponse.json(
      { message: "Pedido não encontrado." },
      { status: 404 }
    );
  }

  const membership = await getAuthorizedCompany(companyId);
  if (!membership) {
    return NextResponse.json(
      { message: "Distribuidora não encontrada." },
      { status: 404 }
    );
  }

  const template = ORDER_PDF_TEMPLATES[templateId];
  const pdfBuffer = await renderPdfFromBuilder((ctx) =>
    template.build(ctx, order, membership.company)
  );


  const shortId = order.id.slice(0, 8);

  return new Response(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="pedido-${shortId}-${template.id}.pdf"`,
      "Cache-Control": "no-store",
      "X-Frame-Options": "SAMEORIGIN",
      "Content-Security-Policy": "frame-ancestors 'self'",
    },
  });
}