import { NextResponse } from "next/server";
import { ensureProductsTable, getPool } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await ensureProductsTable();
    const pool = getPool();
    const result = await pool.query<{ db_time: string; total_products: string }>(
      "SELECT NOW() AS db_time, (SELECT COUNT(*) FROM products) AS total_products"
    );

    return NextResponse.json(
      {
        status: "healthy",
        umkm: "Wedang DPR - Magelang & Jogja",
        mahasiswa: {
          nama: "DUWI PRASETIO",
          nim: "241011700092",
        },
        database: {
          connected: true,
          server_time: result.rows[0]?.db_time,
          total_products: Number(result.rows[0]?.total_products ?? 0),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Health check gagal:", error);
    return NextResponse.json(
      {
        status: "unhealthy",
        umkm: "Wedang DPR - Magelang & Jogja",
        database: {
          connected: false,
          error:
            error instanceof Error
              ? error.message
              : "Tidak dapat terhubung ke database Postgres.",
        },
      },
      { status: 500 }
    );
  }
}