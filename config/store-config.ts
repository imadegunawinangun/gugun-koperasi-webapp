export type ProductCategory = "sembako" | "umkm" | "digital";

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  unit: string;
  desc: string;
}

export const STORE_CONFIG = {
  name: "Toko Gugun Koperasi",
  shortName: "GK",
  subtitle: "Patungan Grosir, Produk UMKM & Digital",
  botUsername: process.env.NEXT_PUBLIC_BOT_USERNAME || "gugunkoperasi_bot",
};

export const CATEGORIES: { id: "all" | ProductCategory; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "sembako", label: "Sembako & PO" },
  { id: "umkm", label: "Produk UMKM" },
  { id: "digital", label: "Produk Digital" },
];

// Contoh katalog awal — sesuaikan item dan harga sesuai kebutuhan.
export const PRODUCTS: Product[] = [
  {
    id: "telur-tray",
    name: "Telur Ayam 1 Tray (30 Butir)",
    category: "sembako",
    categoryLabel: "Sembako & PO",
    price: 50000,
    unit: "tray",
    desc: "Harga patungan grosir lebih hemat dibanding beli eceran.",
  },
  {
    id: "beras-5kg",
    name: "Beras Premium 5 Kg (PO)",
    category: "sembako",
    categoryLabel: "Sembako & PO",
    price: 72000,
    unit: "sak",
    desc: "Pulen, bersih, sistem pre-order patungan warga.",
  },
  {
    id: "minyak-2l",
    name: "Minyak Goreng 2 Liter",
    category: "sembako",
    categoryLabel: "Sembako & PO",
    price: 34000,
    unit: "pouch",
    desc: "Stok mingguan Pasar Murah Gugun Koperasi.",
  },
  {
    id: "sambal-umkm",
    name: "Sambal Roa Rumahan 200g",
    category: "umkm",
    categoryLabel: "Produk UMKM",
    price: 28000,
    unit: "botol",
    desc: "Produk olahan anggota UMKM lokal, tanpa pengawet.",
  },
  {
    id: "kopi-robusta",
    name: "Kopi Tubruk Robusta 250g",
    category: "umkm",
    categoryLabel: "Produk UMKM",
    price: 32000,
    unit: "pak",
    desc: "Sangrai segar dari kelompok tani mitra koperasi.",
  },
  {
    id: "kit-anti-poverty",
    name: "Kalkulator & Panduan Koperasi (Digital)",
    category: "digital",
    categoryLabel: "Produk Digital",
    price: 25000,
    unit: "akses",
    desc: "File otomatis dikirim lewat bot setelah pembayaran disetujui.",
  },
];
