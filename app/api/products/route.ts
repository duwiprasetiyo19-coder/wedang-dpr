import { NextResponse } from "next/server";
import { ensureProductsTable, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureProductsTable();
    const pool = getPool();
    const result = await pool.query(
      "SELECT id, name, price, description, created_at FROM products ORDER BY id DESC"
    );
    return NextResponse.json({ products: result.rows }, { status: 200 });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar produk dari database." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim();
    const price = Number(body.price);

    if (!name) {
      return NextResponse.json(
        { error: "Nama produk wajib diisi." },
        { status: 400 }
      );
    }

    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json(
        { error: "Harga produk harus berupa angka valid (>= 0)." },
        { status: 400 }
      );
    }

    await ensureProductsTable();
    const pool = getPool();
    const result = await pool.query(
      `INSERT INTO products (name, price, description)
       VALUES ($1, $2, $3)
       RETURNING id, name, price, description, created_at`,
      [name, Math.round(price), description || "Racikan rempah khas Wedang DPR."]
    );

    return NextResponse.json({ product: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan produk ke database." },
      { status: 500 }
    );
  }
}