# Ketring Kantor — Frontend (React + Vite)

Antarmuka pengguna **Ketring Kantor** bernuansa hijau khas Keraton Yogyakarta yang terhubung langsung dengan Gateway (BFF) pada `http://localhost:8000`.

## Cara Menjalankan Secara Lokal

1. Pastikan backend microservices (Gateway di port `8000` beserta `catalog`, `order`, `payment`, `notification`, dan `recommendation`) sudah aktif.
2. Masuk ke direktori `frontend`:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
3. Buka browser pada alamat `http://localhost:5173`.

## Fitur Utama Sesuai Kontrak OpenAPI

- **Autentikasi JWT (`POST /auth/login`)**: Pemisahan otomatis navigasi & hak akses antara role **Karyawan** dan **Admin / UMKM**.
- **Portal Karyawan**:
  - **Beranda Komposit (`GET /api/v1/dashboard`)**: Jadwal pengantaran Senin–Jumat, saran menu, dan notifikasi pesanan.
  - **Katalog 12 Menu (`GET /api/v1/menus` & `GET /api/v1/availability`)**: Pencarian menu, filter kategori/tag, serta cek sisa kuota harian.
  - **Pemesanan Paket Senin–Jumat (`POST /api/v1/orders` & `GET /api/v1/weekly-plan/suggest`)**: Validasi hari kerja Senin–Jumat, minimal pemesanan H-1, kuantitas 1–10 porsi, slot waktu (`11:30-12:00`, `12:00-12:30`, `12:30-13:00`), serta metode simulasi pembayaran (`qris`, `virtual_account`, `credit_card`, `simulate_fail`).
  - **Riwayat & Detail Pesanan (`GET /api/v1/orders`, `GET /api/v1/orders/{order_id}`, `POST /api/v1/orders/{order_id}/cancel`)**: Pemantauan jejak Saga Orchestration dan pembatalan maksimal H-1.
- **Portal Admin / UMKM**:
  - **Dashboard Produksi Dapur (`GET /api/v1/admin/kitchen`)**: Rekap produksi porsi harian per menu, daftar pengantaran per slot waktu, status sisa stok harian (`GET /api/v1/availability`), dan kesiapan layanan hilir (`GET /ready`).
