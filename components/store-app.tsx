"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Minus, Plus, Search, ShoppingBag, X } from "lucide-react";
import {
  CATEGORIES,
  PRODUCTS,
  STORE_CONFIG,
  type Product,
  type ProductCategory,
} from "@/config/store-config";

interface TelegramWebApp {
  initData?: string;
  initDataUnsafe?: {
    user?: {
      first_name?: string;
      last_name?: string;
    };
  };
  ready: () => void;
  expand: () => void;
  sendData: (data: string) => void;
}

declare global {
  interface Window {
    Telegram?: {
      WebApp?: TelegramWebApp;
    };
  }
}

function formatRupiah(num: number): string {
  return "Rp " + num.toLocaleString("id-ID");
}

export function StoreApp() {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [activeCategory, setActiveCategory] = useState<"all" | ProductCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [buyerName, setBuyerName] = useState("");
  const [buyerNote, setBuyerNote] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [isInsideTelegram, setIsInsideTelegram] = useState(false);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (tg) {
      tg.ready();
      tg.expand();
      if (tg.initData) {
        setIsInsideTelegram(true);
        const user = tg.initDataUnsafe?.user;
        if (user) {
          const fullName = [user.first_name, user.last_name].filter(Boolean).join(" ");
          if (fullName) setBuyerName(fullName);
        }
      }
    }
  }, []);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      const matchCategory = activeCategory === "all" || p.category === activeCategory;
      const matchSearch =
        !q || p.name.toLowerCase().includes(q) || p.desc.toLowerCase().includes(q);
      return matchCategory && matchSearch;
    });
  }, [activeCategory, searchQuery]);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .map(([id, qty]) => {
        const product = PRODUCTS.find((p) => p.id === id);
        return product ? { ...product, qty, subtotal: product.price * qty } : null;
      })
      .filter((item): item is Product & { qty: number; subtotal: number } => item !== null);
  }, [cart]);

  const totalQty = useMemo(
    () => cartEntries.reduce((sum, item) => sum + item.qty, 0),
    [cartEntries]
  );

  const totalAmount = useMemo(
    () => cartEntries.reduce((sum, item) => sum + item.subtotal, 0),
    [cartEntries]
  );

  const updateQty = (id: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[id] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: next };
    });
  };

  const buildOrderPayload = () => ({
    type: "order",
    buyerName: buyerName.trim() || "Pembeli",
    note: buyerNote.trim() || "-",
    total: totalAmount,
    items: cartEntries.map((e) => ({
      id: e.id,
      name: e.name,
      category: e.category,
      qty: e.qty,
      price: e.price,
      subtotal: e.subtotal,
    })),
  });

  const formatOrderText = () => {
    const payload = buildOrderPayload();
    const lines = payload.items.map(
      (i) => `- ${i.name} x${i.qty} = ${formatRupiah(i.subtotal)}`
    );
    return [
      "Halo Gugun Koperasi, saya mau pesan:",
      ...lines,
      `Total: ${formatRupiah(payload.total)}`,
      `Nama: ${payload.buyerName}`,
      `Catatan: ${payload.note}`,
    ].join("\n");
  };

  const handleSubmitOrder = () => {
    const payload = buildOrderPayload();
    if (!payload.items.length) return;

    const tg = window.Telegram?.WebApp;
    if (isInsideTelegram && tg) {
      tg.sendData(JSON.stringify(payload));
      setStatusMsg("Pesanan dikirim ke bot Telegram...");
    } else {
      const text = encodeURIComponent(formatOrderText());
      window.open(`https://t.me/${STORE_CONFIG.botUsername}?text=${text}`, "_blank");
      setStatusMsg("Mengarahkan ke chat bot Telegram...");
    }
  };

  const handleCopyOrder = async () => {
    try {
      await navigator.clipboard.writeText(formatOrderText());
      setStatusMsg("Ringkasan pesanan disalin! Tinggal tempel di Telegram/WA.");
    } catch {
      setStatusMsg("Gagal menyalin otomatis. Silakan salin manual.");
    }
  };

  return (
    <>
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 bg-[var(--primary)] px-4 py-3.5 text-white shadow-sm">
        <div className="flex items-center gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[var(--accent)] text-sm font-extrabold">
            {STORE_CONFIG.shortName}
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight">{STORE_CONFIG.name}</h1>
            <p className="text-xs opacity-85">{STORE_CONFIG.subtitle}</p>
          </div>
        </div>
        <span className="whitespace-nowrap rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-medium">
          {isInsideTelegram ? "Telegram Mini App" : "Web Browser"}
        </span>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-3.5">
        <section className="mb-3 rounded-xl border border-[#f3d5a5] bg-[#fff8ed] px-3 py-2.5 text-xs text-[#7c4a03]">
          <strong>Contoh Katalog Awal:</strong> Harga &amp; item di bawah bisa langsung
          disesuaikan sebelum dibuka ke pembeli.
        </section>

        <section className="mb-3.5 flex flex-col gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--muted-foreground)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari telur, beras, kopi, panduan..."
              aria-label="Cari produk"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--card)] py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[var(--primary)]"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-0.5" role="tablist">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`cursor-pointer whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "border-[var(--primary)] bg-[var(--primary)] text-white"
                      : "border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </section>

        <section
          className="grid grid-cols-[repeat(auto-fill,minmax(165px,1fr))] gap-3"
          aria-live="polite"
        >
          {filteredProducts.length === 0 ? (
            <p className="col-span-full text-sm text-[var(--muted-foreground)]">
              Produk tidak ditemukan.
            </p>
          ) : (
            filteredProducts.map((p) => {
              const qty = cart[p.id] || 0;
              const isDigital = p.category === "digital";
              return (
                <article
                  key={p.id}
                  className="flex flex-col justify-between gap-2.5 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--card)] p-3 shadow-xs"
                >
                  <div>
                    <span
                      className={`mb-1.5 inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        isDigital
                          ? "bg-[#fdebd8] text-[#8c3f0c]"
                          : "bg-[#e7efe9] text-[var(--primary)]"
                      }`}
                    >
                      {p.categoryLabel}
                    </span>
                    <h3 className="mb-1 text-sm font-bold leading-snug">{p.name}</h3>
                    <p className="text-xs text-[var(--muted-foreground)]">{p.desc}</p>
                  </div>

                  <div>
                    <div className="text-[15px] font-bold text-[var(--primary)]">
                      {formatRupiah(p.price)}{" "}
                      <span className="text-xs font-normal text-[var(--muted-foreground)]">
                        / {p.unit}
                      </span>
                    </div>

                    <div className="mt-2">
                      {qty === 0 ? (
                        <button
                          type="button"
                          onClick={() => updateQty(p.id, 1)}
                          className="w-full cursor-pointer rounded-xl bg-[var(--accent)] px-3 py-2 text-xs font-bold text-white transition-opacity hover:opacity-95"
                        >
                          + Tambah
                        </button>
                      ) : (
                        <div className="flex w-full items-center justify-between rounded-xl bg-[#f3efe6] px-1.5 py-1">
                          <button
                            type="button"
                            onClick={() => updateQty(p.id, -1)}
                            aria-label="Kurangi"
                            className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-[var(--primary)] text-white"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="text-sm font-bold">{qty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(p.id, 1)}
                            aria-label="Tambah"
                            className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg bg-[var(--primary)] text-white"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </section>
      </main>

      {totalQty > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 bg-[var(--primary)] px-4 py-3 text-white shadow-[0_-4px_16px_rgba(0,0,0,0.14)]">
          <div className="flex flex-col">
            <span className="text-xs opacity-85">{totalQty} item di keranjang</span>
            <strong className="text-base">{formatRupiah(totalAmount)}</strong>
          </div>
          <button
            type="button"
            onClick={() => {
              setStatusMsg("");
              setIsModalOpen(true);
            }}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 py-2.5 text-xs font-bold text-white"
          >
            <ShoppingBag className="h-4 w-4" />
            Lihat Keranjang
          </button>
        </div>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div
            className="absolute inset-0 bg-black/45"
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative z-10 max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-t-2xl bg-[var(--card)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 id="modal-title" className="text-base font-bold">
                Ringkasan Pesanan
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup"
                className="cursor-pointer p-1 text-[var(--muted-foreground)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-3.5 flex flex-col gap-2">
              {cartEntries.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between border-b border-[var(--border)] pb-2 text-sm"
                >
                  <span>
                    {item.name} &times; {item.qty}
                  </span>
                  <strong>{formatRupiah(item.subtotal)}</strong>
                </div>
              ))}
            </div>

            <div className="mb-2.5">
              <label
                htmlFor="buyer-name"
                className="mb-1 block text-xs font-semibold"
              >
                Nama Pemesan
              </label>
              <input
                id="buyer-name"
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Nama lengkap Anda"
                className="w-full rounded-lg border border-[var(--border)] px-2.5 py-2 text-sm outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="mb-2.5">
              <label
                htmlFor="buyer-note"
                className="mb-1 block text-xs font-semibold"
              >
                Catatan / Alamat / No. WA
              </label>
              <textarea
                id="buyer-note"
                rows={2}
                value={buyerNote}
                onChange={(e) => setBuyerNote(e.target.value)}
                placeholder="Contoh: Ambil di pos koperasi / kirim ke Jl. Melati No. 5"
                className="w-full rounded-lg border border-[var(--border)] px-2.5 py-2 text-sm outline-none focus:border-[var(--primary)]"
              />
            </div>

            <div className="my-3 flex items-center justify-between text-base">
              <span>Total Bayar</span>
              <strong>{formatRupiah(totalAmount)}</strong>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={handleSubmitOrder}
                className="w-full cursor-pointer rounded-xl bg-[var(--accent)] px-3 py-2.5 text-sm font-bold text-white"
              >
                Pesan Sekarang
              </button>
              <button
                type="button"
                onClick={handleCopyOrder}
                className="w-full cursor-pointer rounded-xl bg-[var(--muted)] px-3 py-2.5 text-sm font-semibold text-[var(--foreground)]"
              >
                Salin Format Pesanan
              </button>
            </div>

            {statusMsg && (
              <p className="mt-2 text-center text-xs text-[var(--primary)]">
                {statusMsg}
              </p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
