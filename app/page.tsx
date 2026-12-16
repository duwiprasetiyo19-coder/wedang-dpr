import ProductCatalog from "@/components/ProductCatalog";
import { ensureProductsTable, getPool, type Product } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let products: Product[] = [];
  let dbError: string | null = null;

  try {
    await ensureProductsTable();
    const pool = getPool();
    const result = await pool.query<Product>(
      "SELECT id, name, price, description, created_at FROM products ORDER BY id DESC"
    );
    products = result.rows;
  } catch (error) {
    console.error("Gagal memuat produk di HomePage:", error);
    dbError =
      error instanceof Error
        ? error.message
        : "Gagal terhubung ke database Postgres.";
  }

  return <ProductCatalog initialProducts={products} dbError={dbError} />;
}