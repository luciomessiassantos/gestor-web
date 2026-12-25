import { NextResponse } from "next/server";
import { listProductsService } from "@/services/products.service";

export async function GET() {
  try {
    const products = await listProductsService();
    return NextResponse.json(products, { status: 200 });
  } catch (error) {
    console.error("[GET /api/products]:", error);
    return NextResponse.json(
      { message: "Erro interno ao listar os produtos." },
      { status: 500 }
    );
  }
}
