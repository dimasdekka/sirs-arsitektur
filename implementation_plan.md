# Implementation Plan - Sistem Informasi Rumah Sakit (SIRS) RSU Harapan Sehat

Implementasi prototipe web Sistem Informasi Rumah Sakit (SIRS) RSU Harapan Sehat menggunakan Next.js 14 (App Router) dengan TypeScript, Tailwind CSS, Prisma, dan SQLite (default untuk kemudahan demo mandiri, dengan opsi migrasi mudah ke PostgreSQL/Supabase).

## User Review Required

> [!IMPORTANT]
> **Pilihan Database**: Secara default, kami akan mengonfigurasi Prisma menggunakan **SQLite** (file lokal) agar prototipe dapat langsung dijalankan secara offline dan mandiri tanpa membutuhkan setup database PostgreSQL eksternal atau akun Supabase. Jika Anda ingin langsung menggunakan **PostgreSQL (Supabase)**, mohon siapkan file `.env` dengan `DATABASE_URL` yang mengarah ke instance database Anda, dan kami akan menyesuaikan provider Prisma ke `postgresql`.
>
> **Mekanisme Autentikasi**: Untuk mempermudah pengujian dan keselarasan dengan arsitektur role-based, kami akan mengimplementasikan **Custom Cookie-Based Session Auth** (menggunakan cookies Next.js dan token JWT terenkripsi sederhana/simulasi). Ini mempermudah login cepat untuk berbagai role (`admin_pendaftaran`, `dokter`, `perawat`, `apoteker`, `kasir`, `manajemen`, `superadmin`) dari satu halaman login tanpa memerlukan registrasi pihak ketiga.

## Proposed Changes

Proyek Next.js baru akan diinisialisasi langsung di workspace directory. 

### 1. Fondasi Proyek & Konfigurasi

#### [NEW] [package.json](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/package.json)
Inisialisasi dependencies: Next.js 14, React 18, TypeScript, Tailwind CSS, Prisma, Zod, React Hook Form, Lucide React, Recharts, dan Tailwind-merge.

#### [NEW] [tsconfig.json](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/tsconfig.json)
Konfigurasi compiler TypeScript dengan mode `"strict": true` sesuai aturan Type Safety.

#### [NEW] [tailwind.config.js](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/tailwind.config.js)
Konfigurasi tema UI premium (palette warna HSL modern, glassmorphism, micro-animations, dan fonts).

#### [NEW] [prisma/schema.prisma](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/prisma/schema.prisma)
Skema data relasional sesuai rancangan PRD:
- `User`: Kelola kredensial & role.
- `Pasien`: Data master pasien (RM, NIK, dll).
- `Kunjungan`: Catatan pendaftaran masuk pasien.
- `RekamMedis`: Catatan klinis dokter.
- `RujukanPenunjang`: Status rujukan lab/radiologi.
- `Resep` & `ResepItem`: Resep obat yang diajukan dokter.
- `Obat`: Data stok & harga obat.
- `Tagihan` & `TagihanItem`: Rincian pembayaran kasir.

### 2. Mekanisme Keamanan & Auth (RBAC)

#### [NEW] [src/lib/auth.ts](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/lib/auth.ts)
Utilitas untuk mengenkripsi/menandatangani token sesi, menyimpan sesi di HTTP-only cookie, dan mengambil data user serta role dari server-side.

#### [NEW] [src/middleware.ts](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/middleware.ts)
Middleware Next.js untuk memproteksi routes berdasarkan role pengguna:
- `/pendaftaran` -> hanya `admin_pendaftaran`, `superadmin`
- `/rekam-medis` -> hanya `dokter`, `perawat`, `superadmin`
- `/farmasi` -> hanya `apoteker`, `superadmin`
- `/billing` -> hanya `kasir`, `superadmin`
- `/laporan` -> hanya `manajemen`, `superadmin`
- `/admin` -> hanya `superadmin`

### 3. Struktur Layout & UI Premium

#### [NEW] [src/app/layout.tsx](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/app/layout.tsx)
Root layout dengan font Outfit/Inter dari Google Fonts, layout sidebar responsif, dan efek glassmorphic modern.

#### [NEW] [src/app/login/page.tsx](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/app/login/page.tsx)
Halaman login yang indah dengan tombol pintas "Demo Login" untuk masing-masing role agar memudahkan penguji berpindah-pindah role secara instan.

### 4. Modul Fungsionalitas Utama

#### [NEW] [src/app/pendaftaran/page.tsx](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/app/pendaftaran/page.tsx)
Modul untuk Petugas Pendaftaran: registrasi pasien baru, pencarian pasien lama, pembuatan kunjungan, dan pencetakan nomor antrean (simulasi).

#### [NEW] [src/app/rekam-medis/antrean/page.tsx](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/app/rekam-medis/antrean/page.tsx)
Daftar antrean pasien aktif bagi dokter dan perawat untuk melakukan triage atau pemeriksaan.

#### [NEW] [src/app/rekam-medis/[kunjunganId]/page.tsx](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/app/rekam-medis/kunjunganId/page.tsx)
Lembar Rekam Medis Elektronik (RME): anamnesis oleh perawat, diagnosis dan catatan medis oleh dokter, input resep obat (pencarian obat langsung dari DB), serta rujukan pemeriksaan laboratorium/radiologi.

#### [NEW] [src/app/farmasi/resep/page.tsx](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/app/farmasi/resep/page.tsx)
Antrean resep masuk. Apoteker dapat melihat detail item obat, memvalidasi ketersediaan stok, memprosesnya, dan menyerahkannya ke pasien (otomatis memotong stok obat).

#### [NEW] [src/app/farmasi/obat/page.tsx](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/app/farmasi/obat/page.tsx)
Manajemen inventaris obat sederhana (stok, satuan, harga, tambah/edit obat).

#### [NEW] [src/app/billing/page.tsx](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/app/billing/page.tsx)
Daftar tagihan pasien aktif. Kasir dapat memproses billing yang di-generate otomatis berdasarkan jenis kunjungan (Rajal/IGD/Ranap), obat yang diambil, dan tindakan.

#### [NEW] [src/app/laporan/page.tsx](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/app/laporan/page.tsx)
Dashboard analitis untuk Pimpinan Manajemen (grafik kunjungan harian, pendapatan kumulatif, presentasi metode pembayaran BPJS vs Tunai, dan status okupansi tempat tidur menggunakan Recharts).

#### [NEW] [src/app/admin/users/page.tsx](file:///c:/Users/Unicodes/Documents/Developments/Project/SIMRS-ARSITEKTUR/src/app/admin/users/page.tsx)
Dashboard kelola user dan role bagi Superadmin (CRUD Akun Staf).

## Verification Plan

### Automated Verification
- Melakukan build project Next.js (`npm run build` atau `pnpm build`) untuk memastikan tidak ada kesalahan TypeScript atau sintaksis.
- Menjalankan seed script (`prisma db seed`) untuk mengisi data awal pasien, obat, dan user demo.

### Manual Verification
- Skenario pengujian end-to-end (E2E):
  1. Login sebagai `admin_pendaftaran` -> Daftarkan pasien baru -> Buat Kunjungan (Rawat Jalan / Dokter Spesialis).
  2. Login sebagai `dokter` -> Lihat antrean -> Pilih pasien -> Isi Rekam Medis, resep obat (misal: Paracetamol 10 pcs), dan diagnosa -> Submit.
  3. Login sebagai `apoteker` -> Verifikasi resep -> Serahkan obat (memotong stok obat).
  4. Login sebagai `kasir` -> Lihat rincian tagihan ter-generate -> Pilih metode bayar (Tunai/BPJS) -> Bayar tagihan.
  5. Login sebagai `manajemen` -> Pastikan statistik pendapatan dan jumlah kunjungan terupdate secara real-time pada diagram laporan.
