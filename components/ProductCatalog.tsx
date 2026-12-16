"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import type { Product } from "@/lib/db";

interface ProductCatalogProps {
  initialProducts: Product[];
  dbError?: string | null;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export default function ProductCatalog({
  initialProducts,
  dbError,
}: ProductCatalogProps) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price: Number(price),
          description,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage({
          type: "error",
          text: data.error || "Terjadi kesalahan saat menyimpan produk.",
        });
        return;
      }

      setProducts((prev) => [data.product, ...prev]);
      setName("");
      setPrice("");
      setDescription("");
      setMessage({
        type: "success",
        text: `"${data.product.name}" berhasil disimpan ke database Postgres.`,
      });
      router.refresh();
    } catch {
      setMessage({
        type: "error",
        text: "Koneksi ke server gagal. Coba lagi.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF3E8] text-[#3B2314]">
      <div className="h-2 w-full bg-gradient-to-r from-[#5C2E14] via-[#C97B2A] to-[#5C2E14]" />

      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 rounded-2xl border border-[#E5D3B3] bg-gradient-to-br from-[#4A2511] via-[#633217] to-[#7D411D] p-6 text-[#FFF8EE] shadow-md sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#F5C57A]">
                Katalog Produk UMKM &bull; Khas Magelang &amp; Jogja
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Wedang DPR
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#F3DFC8] sm:text-base">
                <em>Djampi Pijer Rempah</em> &mdash; Sajian wedang tradisional hangat
                dengan rempah pilihan dari lereng Merapi-Menoreh Magelang dan
                racikan keraton Yogyakarta.
              </p>
              <p className="mt-2 inline-block rounded-full bg-[#F5C57A]/20 px-3 py-1 text-xs font-medium text-[#F5C57A]">
                Outlet Utama: Jl. Pemuda Magelang &bull; Cabang Malioboro Jogja
              </p>
            </div>
            <div className="rounded-xl border border-[#F5C57A]/30 bg-[#3B1D0D]/60 px-4 py-3 text-xs">
              <p className="font-semibold text-[#F5C57A]">Status Layanan</p>
              <p className="mt-1 text-[#FFF8EE]">
                Database:{" "}
                <span className="font-medium text-emerald-300">
                  {dbError ? "Menunggu Koneksi DB" : "Postgres Terhubung"}
                </span>
              </p>
              <a
                href="/health"
                target="_blank"
                rel="noreferrer"
                className="mt-1 inline-block underline decoration-[#F5C57A]/60 hover:text-[#F5C57A]"
              >
                Cek endpoint /health &rarr;
              </a>
            </div>
          </div>
        </header>

        {dbError && (
          <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>Info Database:</strong> {dbError}
          </div>
        )}

        <main className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <section className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E5D3B3] bg-[#FFFDF9] p-6 shadow-sm">
              <h2 className="text-lg font-bold text-[#4A2511]">
                Tambah Produk Wedang
              </h2>
              <p className="mt-1 text-xs text-[#8A6B52]">
                Data disimpan permanen ke database Postgres (Vercel Marketplace).
              </p>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="name"
                    className="block text-xs font-semibold text-[#5C3A21]"
                  >
                    Nama Produk
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Wedang Jahe Merah Susu"
                    className="mt-1.5 w-full rounded-lg border border-[#DEC9A8] bg-white px-3.5 py-2.5 text-sm text-[#3B2314] placeholder:text-[#B59E88] focus:border-[#A85A1F] focus:outline-none focus:ring-2 focus:ring-[#A85A1F]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="price"
                    className="block text-xs font-semibold text-[#5C3A21]"
                  >
                    Harga (Rp)
                  </label>
                  <input
                    id="price"
                    type="number"
                    min={0}
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="15000"
                    className="mt-1.5 w-full rounded-lg border border-[#DEC9A8] bg-white px-3.5 py-2.5 text-sm text-[#3B2314] placeholder:text-[#B59E88] focus:border-[#A85A1F] focus:outline-none focus:ring-2 focus:ring-[#A85A1F]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="block text-xs font-semibold text-[#5C3A21]"
                  >
                    Deskripsi Racikan
                  </label>
                  <textarea
                    id="description"
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Keterangan singkat komposisi rempah atau camilan"
                    className="mt-1.5 w-full rounded-lg border border-[#DEC9A8] bg-white px-3.5 py-2.5 text-sm text-[#3B2314] placeholder:text-[#B59E88] focus:border-[#A85A1F] focus:outline-none focus:ring-2 focus:ring-[#A85A1F]/20"
                  />
                </div>

                {message && (
                  <div
                    className={`rounded-lg px-3.5 py-2.5 text-xs font-medium ${
                      message.type === "success"
                        ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border border-red-200 bg-red-50 text-red-800"
                    }`}
                  >
                    {message.text}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full cursor-pointer rounded-lg bg-[#5C2E14] px-4 py-2.5 text-sm font-semibold text-[#FFF8EE] transition hover:bg-[#7A3E1C] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? "Menyimpan ke Postgres..." : "Simpan Produk"}
                </button>
              </form>
            </div>
          </section>

          <section className="lg:col-span-7">
            <div className="rounded-2xl border border-[#E5D3B3] bg-[#FFFDF9] p-6 shadow-sm">
              <div className="flex items-center justify-between border-b border-[#EFE2CE] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#4A2511]">
                    Daftar Menu &amp; Produk
                  </h2>
                  <p className="text-xs text-[#8A6B52]">
                    Hangat, alami, dan diracik segar setiap hari
                  </p>
                </div>
                <span className="rounded-full bg-[#F5E6D0] px-3 py-1 text-xs font-semibold text-[#6E3B1B]">
                  {products.length} produk
                </span>
              </div>

              {products.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#8A6B52]">
                  Belum ada produk di database. Silakan tambahkan lewat formulir.
                </p>
              ) : (
                <ul className="divide-y divide-[#EFE2CE]">
                  {products.map((product) => (
                    <li
                      key={product.id}
                      className="flex items-start justify-between gap-4 py-4 transition hover:bg-[#FAF3E8]/50"
                    >
                      <div>
                        <h3 className="text-sm font-bold text-[#3B2314]">
                          {product.name}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#7A5E47]">
                          {product.description}
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg bg-[#FAF0E1] px-2.5 py-1 text-sm font-bold text-[#8B4513]">
                        {formatRupiah(product.price)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </main>

        <footer className="mt-10 flex flex-col items-center justify-between gap-2 border-t border-[#E5D3B3] pt-5 text-xs text-[#7A5E47] sm:flex-row">
          <p className="font-medium text-[#4A2511]">
            Dibuat oleh <strong>DUWI PRASETIO</strong>, NIM{" "}
            <strong>241011700092</strong>
          </p>
          <p>Tugas Cloud Computing &bull; Di-deploy di PaaS Vercel</p>
        </footer>
      </div>
    </div>
  );
}