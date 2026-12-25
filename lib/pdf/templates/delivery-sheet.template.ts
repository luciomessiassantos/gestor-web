import { PageSizes, rgb, type PDFPage } from "pdf-lib";
import {
  drawCenterText,
  drawRightText,
  sanitizeWinAnsi,
  wrapText,
  type PdfContext,
} from "@/lib/pdf/printer";
import type { Order } from "@/types";

export type OrderPdfCompany = {
  name: string;
  cnpj?: string | null;
  ie?: string | null;
  street?: string | null;
  number?: string | null;
  complement?: string | null;
  district?: string | null;
  cep?: string | null;
  zipCode?: string | null;
  city?: string | null;
  state?: string | null;
  phone?: string | null;
  email?: string | null;
};

const DEFAULT_COMPANY_HEADER = {
  name: "DISTRIBUIDORA LOCAL",
  subtitle: "CNPJ: 00.000.000/0001-00 - IE: 000000000",
  address: "Rua Exemplo, 100 - Centro - 58840-000 - Pombal - PB",
  contact: "Fone: (83) 99999-0000",
};


const currency = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const shortDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
});

const fullDate = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "full",
});

function buildCompanyHeaderLines(company?: OrderPdfCompany | null): {
  title: string;
  lines: string[];
} {
  if (!company) {
    return {
      title: DEFAULT_COMPANY_HEADER.name,
      lines: [
        DEFAULT_COMPANY_HEADER.subtitle,
        DEFAULT_COMPANY_HEADER.address,
        DEFAULT_COMPANY_HEADER.contact,
      ],
    };
  }

  const lines: string[] = [];

  const docParts = [
    company.cnpj ? `CNPJ: ${company.cnpj}` : null,
    company.ie ? `IE: ${company.ie}` : null,
  ].filter(Boolean);
  if (docParts.length > 0) {
    lines.push(docParts.join(" - "));
  }

  const streetPart = [
    company.street,
    company.number ? `nº ${company.number}` : null,
    company.complement ? `(${company.complement})` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const cep = company.cep ?? company.zipCode;
  const cityState =
    company.city && company.state
      ? `${company.city} - ${company.state}`
      : company.city || company.state || null;

  const addressParts = [
    streetPart || null,
    company.district || null,
    cep ? `CEP: ${cep}` : null,
    cityState,
  ].filter(Boolean);
  if (addressParts.length > 0) {
    lines.push(addressParts.join(" - "));
  }

  const contactParts = [
    company.phone ? `Fone: ${company.phone}` : null,
    company.email || null,
  ].filter(Boolean);
  if (contactParts.length > 0) {
    lines.push(contactParts.join(" - "));
  }

  return {
    title: company.name.toUpperCase(),
    lines,
  };
}

export function buildDeliverySheetPdf(
  ctx: PdfContext,
  order: Order,
  company?: OrderPdfCompany | null
): void {
  const { pdfDoc, fontRegular, fontBold } = ctx;
  const margin = 32;
  const black = rgb(0, 0, 0);
  const white = rgb(1, 1, 1);
  const muted = rgb(0.35, 0.35, 0.35);
  const border = rgb(0.75, 0.75, 0.75);
  const darkBanner = rgb(0.38, 0.38, 0.38);
  const lightFill = rgb(0.92, 0.92, 0.92);

  let page: PDFPage = pdfDoc.addPage(PageSizes.A4);
  const { width, height } = page.getSize();
  const contentWidth = width - margin * 2;
  const rightEdge = width - margin;
  let y = height - margin;

  // 1. Cabeçalho da Distribuidora (alinhado à direita como na folha original)
  const header = buildCompanyHeaderLines(company);
  drawRightText(page, header.title, rightEdge, y - 10, fontBold, 11, black);

  let headerY = y - 22;
  for (const line of header.lines) {
    drawRightText(page, line, rightEdge, headerY, fontRegular, 8, muted);
    headerY -= 11;
  }

  y = Math.min(y - 26, headerY - 2);
  page.drawLine({
    start: { x: margin, y },
    end: { x: rightEdge, y },
    thickness: 0.8,
    color: border,
  });
  y -= 14;

  // 2. Dados do Cliente e Endereço
  const customer = order.customer;
  const customerName = customer?.name ?? "Cliente não informado";
  const customerPhone = customer?.phone ?? "-";
  const zipPart =
    customer && "zipCode" in customer && customer.zipCode
      ? ` - CEP: ${customer.zipCode}`
      : "";
  const address = customer
    ? `${customer.street}, n: ${customer.number} - ${customer.district}${
        customer.complement ? ` (${customer.complement})` : ""
      }${zipPart}`
    : "Endereço não cadastrado";

  page.drawText(sanitizeWinAnsi(`Cliente: ${customerName}`), {
    x: margin,
    y,
    size: 9.5,
    font: fontBold,
    color: black,
  });
  y -= 13;

  page.drawText(sanitizeWinAnsi(`Fone: ${customerPhone}`), {
    x: margin,
    y,
    size: 9,
    font: fontRegular,
    color: black,
  });
  y -= 13;

  const addressLines = wrapText(
    `Endereço: ${address}`,
    fontRegular,
    9,
    contentWidth
  );
  for (const line of addressLines) {
    page.drawText(line, {
      x: margin,
      y,
      size: 9,
      font: fontRegular,
      color: black,
    });
    y -= 12;
  }

  y -= 6;

  // 3. Faixa Pedido / Data (estilo banner cinza escuro + sub-linha clara)
  const bannerH = 18;
  const subBannerH = 20;
  const halfW = contentWidth / 2;

  page.drawRectangle({
    x: margin,
    y: y - bannerH,
    width: contentWidth,
    height: bannerH,
    color: darkBanner,
  });
  drawCenterText(page, "Pedido:", margin + halfW / 2, y - 12.5, fontBold, 9, white);
  drawCenterText(
    page,
    "Data:",
    margin + halfW + halfW / 2,
    y - 12.5,
    fontBold,
    9,
    white
  );
  y -= bannerH;

  page.drawRectangle({
    x: margin,
    y: y - subBannerH,
    width: contentWidth,
    height: subBannerH,
    color: lightFill,
    borderColor: border,
    borderWidth: 0.6,
  });
  const createdAtDate = new Date(order.createdAt);
  drawCenterText(
    page,
    order.id.slice(0, 8).toUpperCase(),
    margin + halfW / 2,
    y - 13.5,
    fontBold,
    9.5,
    black
  );
  drawCenterText(
    page,
    shortDate.format(createdAtDate),
    margin + halfW + halfW / 2,
    y - 13.5,
    fontRegular,
    9.5,
    black
  );
  y -= subBannerH + 10;

  // 4. Tabela de Produtos e Serviços
  const colOkW = 24;
  const colUnitW = 68;
  const colQtyW = 42;
  const colSubW = 74;
  const colProdW = contentWidth - (colOkW + colUnitW + colQtyW + colSubW);

  const xOk = margin;
  const xProd = xOk + colOkW;
  const xUnit = xProd + colProdW;
  const xQty = xUnit + colUnitW;
  const xSub = xQty + colQtyW;

  const drawTableHeader = () => {
    const rowH = 19;
    page.drawRectangle({
      x: margin,
      y: y - rowH,
      width: contentWidth,
      height: rowH,
      color: darkBanner,
    });

    const textY = y - 13;
    drawCenterText(page, "OK", xOk + colOkW / 2, textY, fontBold, 8.5, white);
    page.drawText("Produtos e serviços", {
      x: xProd + 4,
      y: textY,
      size: 8.5,
      font: fontBold,
      color: white,
    });
    drawRightText(
      page,
      "Valor Un",
      xUnit + colUnitW - 6,
      textY,
      fontBold,
      8.5,
      white
    );
    drawCenterText(page, "Qtde", xQty + colQtyW / 2, textY, fontBold, 8.5, white);
    drawRightText(
      page,
      "Total",
      xSub + colSubW - 6,
      textY,
      fontBold,
      8.5,
      white
    );
    y -= rowH;
  };

  drawTableHeader();

  let totalVolumes = 0;

  order.items.forEach((item, index) => {
    totalVolumes += item.quantity;
    const productName = item.product?.name ?? "Produto removido";
    const prodLines = wrapText(productName, fontRegular, 8.5, colProdW - 10);
    const rowH = Math.max(19, prodLines.length * 11 + 7);

    if (y - rowH < margin + 120) {
      page = pdfDoc.addPage(PageSizes.A4);
      y = height - margin;
      drawTableHeader();
    }

    // Zebra sutil como na folha impressa
    if (index % 2 === 1) {
      page.drawRectangle({
        x: margin,
        y: y - rowH,
        width: contentWidth,
        height: rowH,
        color: rgb(0.97, 0.97, 0.97),
      });
    }

    // Caixa de conferência para o entregador marcar
    page.drawRectangle({
      x: xOk + colOkW / 2 - 4,
      y: y - 13.5,
      width: 8,
      height: 8,
      borderColor: black,
      borderWidth: 0.75,
    });

    prodLines.forEach((line, lineIdx) => {
      page.drawText(line, {
        x: xProd + 4,
        y: y - 12.5 - lineIdx * 11,
        size: 8.5,
        font: fontRegular,
        color: black,
      });
    });

    const unit = Number(item.product.salePrice ?? 0);
    const subtotal = unit * item.quantity;
    const textY = y - 12.5;

    drawRightText(
      page,
      currency.format(unit),
      xUnit + colUnitW - 6,
      textY,
      fontRegular,
      8.5
    );
    drawCenterText(
      page,
      String(item.quantity),
      xQty + colQtyW / 2,
      textY,
      fontRegular,
      8.5
    );
    drawRightText(
      page,
      currency.format(subtotal),
      xSub + colSubW - 6,
      textY,
      fontRegular,
      8.5
    );

    y -= rowH;
  });

  // Linha TOTAL GERAL DOS ITENS (com soma de volumes)
  const totalAmount = Number(order.total ?? 0);
  const totalRowH = 19;
  page.drawRectangle({
    x: margin,
    y: y - totalRowH,
    width: contentWidth,
    height: totalRowH,
    color: lightFill,
    borderColor: border,
    borderWidth: 0.6,
  });

  page.drawText("TOTAL GERAL DOS ITENS", {
    x: xProd + 4,
    y: y - 13,
    size: 8.5,
    font: fontBold,
    color: black,
  });
  drawCenterText(
    page,
    String(totalVolumes),
    xQty + colQtyW / 2,
    y - 13,
    fontBold,
    8.5,
    black
  );
  drawRightText(
    page,
    currency.format(totalAmount),
    xSub + colSubW - 6,
    y - 13,
    fontBold,
    8.5,
    black
  );
  y -= totalRowH + 16;

  // 5. Resumo Financeiro + Quadro "Valor total"
  if (y < margin + 105) {
    page = pdfDoc.addPage(PageSizes.A4);
    y = height - margin;
  }

  const summaryBoxW = 190;
  const summaryBoxH = 52;

  page.drawText("(*) Valor total em produtos:", {
    x: margin,
    y: y - 10,
    size: 8.5,
    font: fontRegular,
    color: black,
  });
  drawRightText(
    page,
    currency.format(totalAmount),
    margin + 240,
    y - 10,
    fontBold,
    8.5,
    black
  );

  page.drawText("(-) Desconto / Acréscimo:", {
    x: margin,
    y: y - 24,
    size: 8.5,
    font: fontRegular,
    color: black,
  });
  drawRightText(
    page,
    currency.format(0),
    margin + 240,
    y - 24,
    fontRegular,
    8.5,
    black
  );

  page.drawText("Condição:", {
    x: margin,
    y: y - 38,
    size: 8.5,
    font: fontRegular,
    color: black,
  });
  drawRightText(
    page,
    "01 - A RECEBER",
    margin + 240,
    y - 38,
    fontBold,
    8.5,
    black
  );

  // Quadro cinza destacado à direita
  page.drawRectangle({
    x: rightEdge - summaryBoxW,
    y: y - summaryBoxH,
    width: summaryBoxW,
    height: summaryBoxH,
    color: lightFill,
    borderColor: border,
    borderWidth: 0.6,
  });
  drawCenterText(
    page,
    "Valor total",
    rightEdge - summaryBoxW / 2,
    y - 18,
    fontRegular,
    10,
    muted
  );
  drawCenterText(
    page,
    currency.format(totalAmount),
    rightEdge - summaryBoxW / 2,
    y - 39,
    fontBold,
    14,
    black
  );

  y -= summaryBoxH + 22;

  // 6. Data por extenso e Assinatura com o nome do cliente
  page.drawText(sanitizeWinAnsi(fullDate.format(createdAtDate)), {
    x: margin,
    y,
    size: 8.5,
    font: fontRegular,
    color: black,
  });

  y -= 28;
  const centerPageX = margin + contentWidth / 2;
  drawCenterText(
    page,
    "_____________________________________________",
    centerPageX,
    y,
    fontRegular,
    9,
    black
  );
  drawCenterText(
    page,
    customerName.toUpperCase(),
    centerPageX,
    y - 13,
    fontBold,
    8.5,
    black
  );
}