import { Pool } from "pg";

const globalForPg = globalThis as unknown as {
  pool: Pool | undefined;
};

function getConnectionString(): string {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) {
    throw new Error(
      "Environment variable DATABASE_URL atau POSTGRES_URL belum dikonfigurasi."
    );
  }
  return url;
}

export function getPool(): Pool {
  if (!globalForPg.pool) {
    const connectionString = getConnectionString();
    globalForPg.pool = new Pool({
      connectionString,
      ssl:
        process.env.NODE_ENV === "production" ||
        connectionString.includes("neon.tech") ||
        connectionString.includes("supabase")
          ? { rejectUnauthorized: false }
          : undefined,
      max: 5,
    });
  }
  return globalForPg.pool;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  created_at: string;
}

const MENU_AWAL_WEDANG = [
  {
    name: "Wedang Uwuh Keraton",
    price: 15000,
    description:
      "Racikan kayu secang, daun pala, cengkeh, kayu manis, kapulaga, dan jahe bakar khas Imogiri Jogja.",
  },
  {
    name: "Wedang Ronde Magelang",
    price: 16000,
    description:
      "Kuah jahe sereh hangat dengan bola ketan isi kacang sangrai, kolang-kaling, dan roti tawar.",
  },
  {
    name: "Wedang Bajigur Menoreh",
    price: 14000,
    description:
      "Perpaduan santan gurih, gula aren Perbukitan Menoreh Magelang, dan aroma daun pandan wangi.",
  },
  {
    name: "Wedang Secang Serai",
    price: 13000,
    description:
      "Minuman rempah merah alami dengan serai geprek, kayu manis, dan gula batu.",
  },
  {
    name: "Tempe Kemul & Pisang Goreng Gula Jawa",
    price: 12000,
    description:
      "Camilan pendamping wedang hangat dengan tepung berbumbu ketumbar kunyit dan saus gula aren.",
  },
];

export async function ensureProductsTable() {
  const pool = getPool();

  await pool.query(`
    CREATE TABLE IF NOT EXISTS products (
      id SERIAL PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      price INTEGER NOT NULL CHECK (price >= 0),
      description TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const countResult = await pool.query<{ total: string }>(
    "SELECT COUNT(*) AS total FROM products"
  );
  const total = Number(countResult.rows[0]?.total ?? 0);

  if (total === 0) {
    for (const item of MENU_AWAL_WEDANG) {
      await pool.query(
        "INSERT INTO products (name, price, description) VALUES ($1, $2, $3)",
        [item.name, item.price, item.description]
      );
    }
  }
}