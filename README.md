# Toko Gugun Koperasi — Web App & Telegram Mini App

Aplikasi toko online ringan berbasis **Next.js 16 + Tailwind CSS v4** yang berfungsi ganda sebagai **Telegram Mini App** (`/newapp`) sekaligus **Web Store** di browser biasa.

## Fitur Utama
- Pencarian produk dan filter kategori (**Sembako & PO**, **Produk UMKM**, **Produk Digital**).
- Keranjang belanja dengan hitung total otomatis.
- **Mode Telegram Mini App:** Mengisi nama pemesan otomatis dan mengirim data pesanan langsung ke bot (`tg.sendData`).
- **Mode Browser Luar:** Mengarahkan pesanan ke chat bot Telegram atau menyalin format pesanan.

## Kustomisasi Katalog
Ubah daftar produk, harga, atau `botUsername` di [`config/store-config.ts`](./config/store-config.ts) (atau atur environment variable `NEXT_PUBLIC_BOT_USERNAME` di Vercel).

## Deploy ke Vercel
1. Hubungkan repositori ini di [Vercel](https://vercel.com/new).
2. Klik **Deploy** (tidak perlu pengaturan tambahan).
3. Salin URL HTTPS hasil deploy untuk dipasang di `@BotFather` (`/newapp`) dan variabel `WEBAPP_URL` pada bot Telegram.
