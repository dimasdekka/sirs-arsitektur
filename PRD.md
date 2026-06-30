# Product Requirement Document (PRD)
## Sistem Informasi Rumah Sakit Terintegrasi (SIRS) — RSU Harapan Sehat

---

## 1. Pendahuluan
Dokumen PRD ini mendefinisikan persyaratan fungsional, arsitektur database, peran pengguna, dan alur kerja untuk prototipe **Sistem Informasi Rumah Sakit Terintegrasi (SIRS)** di **RSU Harapan Sehat**. Prototipe ini dirancang sebagai simulasi arsitektur IT rumah sakit modern untuk melacak alur data klinis dan keuangan pasien secara real-time dari pendaftaran hingga kasir.

---

## 2. Spesifikasi Teknologi (Tech Stack)
*   **Frontend & Backend**: Next.js 13.5.6 (App Router)
*   **Gaya (Styling)**: Tailwind CSS v4 & PostCSS
*   **Database ORM**: Prisma Client v5.20.0
*   **Database**: SQLite (`dev.db` untuk simulasi lokal)
*   **Autentikasi**: Custom Cookie-based Session Auth dengan hashing password berbasis `pbkdf2`
*   **Validasi Data**: Zod + React Hook Form
*   **Visualisasi Data**: Recharts (AreaChart, BarChart, PieChart)

---

## 3. Arsitektur Database (Prisma Schema)
Model data dirancang untuk menjaga integritas relasi 1-ke-N dan 1-ke-1 guna merefleksikan alur pelayanan klinis sesungguhnya:

1.  **User**: Menyimpan data akun staf rumah sakit (email, nama, password hash, dan role).
2.  **Pasien**: Menyimpan profil pasien beserta **Nomor Rekam Medis (No RM)** yang unik (`RM-XXXXXX`).
3.  **Kunjungan**: Menghubungkan pasien dengan jenis kunjungan (`rajal` / rawat jalan, `ranap` / rawat inap, `igd` / gawat darurat) serta status penanganan (`antrean`, `diperiksa`, `selesai`).
4.  **RekamMedis**: Menyimpan catatan medis elektronik (RME) pasien seperti anamnesis, diagnosis, dan catatan dokter (relasi 1-to-1 dengan Kunjungan).
5.  **RujukanPenunjang**: Melacak rujukan laboratorium atau radiologi yang dipicu dari RME dokter.
6.  **Resep & ResepItem**: Melacak obat-obatan yang diresepkan oleh dokter untuk kunjungan tertentu.
7.  **Obat**: Master data obat, melacak stok sisa dan harga satuan obat.
8.  **Tagihan & TagihanItem**: Melacak biaya administrasi (jasa dokter, obat, penunjang) dan status pembayaran (`pending`, `lunas`).

---

## 4. Matriks Peran Pengguna & Hak Akses
Sistem ini menggunakan *Role-Based Access Control (RBAC)* dengan 7 peran yang memiliki akses menu tersendiri:

| Peran (Role) | Hak Akses Fitur Utama | Menu Halaman yang Diakses |
| :--- | :--- | :--- |
| **admin_pendaftaran** | Mendaftarkan pasien baru, membuat kunjungan medis, dan mencetak No RM. | `/pendaftaran`, `/dashboard` |
| **perawat** | Mengisi anamnesis (keluhan, tanda-tanda vital) di awal pemeriksaan. | `/rekam-medis/antrean`, `/rekam-medis/[kunjunganId]`, `/dashboard` |
| **dokter** | Mengisi diagnosis, catatan medis, resep obat, dan rujukan penunjang. | `/rekam-medis/antrean`, `/rekam-medis/[kunjunganId]`, `/dashboard` |
| **apoteker** | Memvalidasi resep dokter, menyerahkan obat, dan mengelola stok obat. | `/farmasi/resep`, `/farmasi/obat`, `/dashboard` |
| **kasir** | Memproses transaksi checkout pembayaran tagihan pasien. | `/billing`, `/billing/[kunjunganId]`, `/dashboard` |
| **manajemen** | Memantau kinerja klinis dan pendapatan rumah sakit melalui grafik analitis. | `/laporan`, `/dashboard` |
| **superadmin** | Mengelola seluruh akun staf (membuat, menghapus, atau mengedit user). | `/admin/users`, `/dashboard`, dan akses ke seluruh menu di atas |

---

## 5. Alur Kerja Terintegrasi (Patient Journey)

```mermaid
sequenceDiagram
    autonumber
    actor Pasien
    actor Admin Pendaftaran
    actor Perawat
    actor Dokter
    actor Apoteker
    actor Kasir

    Pasien->>Admin Pendaftaran: Daftar / Cek RM
    Admin Pendaftaran->>Admin Pendaftaran: Registrasi Pasien & Buat Kunjungan
    Admin Pendaftaran->>Kasir: Trigger Tagihan Awal (Jasa Dokter)
    Note over Perawat, Dokter: Antrean Rekam Medis
    Perawat->>Perawat: Input Anamnesis (Status: Diperiksa)
    Dokter->>Dokter: Input Diagnosis & Catatan Medis
    Dokter->>Apoteker: Resepkan Obat (Status Resep: Pending)
    Dokter->>Kasir: Tambah Item Tagihan (Resep & Penunjang)
    Dokter->>Dokter: Selesaikan Pemeriksaan (Status Kunjungan: Selesai)
    Apoteker->>Apoteker: Dispense Obat (Kurangi Stok)
    Kasir->>Pasien: Tampilkan Rincian Checkout
    Pasien->>Kasir: Bayar (Tunai / BPJS / Asuransi)
    Kasir->>Kasir: Update Status Tagihan (Lunas)
```

---

## 6. Spesifikasi Fitur & Detail Halaman

### A. Portal Login Staf (`/login`)
*   **Deskripsi**: Gerbang masuk aman bagi staf rumah sakit.
*   **Fitur**:
    *   Form email dan sandi dengan enkripsi hash di sisi server.
    *   **Pintasan Login Demo (1-Click)**: Tombol instan untuk masuk ke masing-masing peran staf guna mempermudah simulasi pengujian.

### B. Dashboard Terintegrasi (`/dashboard`)
*   **Deskripsi**: Halaman beranda yang menyajikan informasi ringkas yang disesuaikan secara dinamis berdasarkan peran staf yang masuk.
*   **Widget Ringkasan**:
    *   *Pendaftaran*: Statistik kunjungan hari ini dan total pasien terdaftar.
    *   *Medis*: Jumlah pasien dalam antrean dan pasien yang sedang diperiksa.
    *   *Apotek*: Resep pending yang perlu segera disiapkan.
    *   *Keuangan*: Pendapatan kumulatif hari ini yang siap ditagih/lunas.

### C. Portal Pendaftaran (`/pendaftaran`)
*   **Deskripsi**: Pendaftaran pasien baru dan pembuatan tiket kunjungan.
*   **Fitur**:
    *   Pencarian pasien terdaftar berdasarkan NIK atau Nama.
    *   Formulir pendaftaran pasien baru (Nama, NIK 16 digit, Tanggal Lahir, Jenis Kelamin, Alamat, Nomor BPJS).
    *   Pembuatan Nomor RM otomatis: Menggunakan format `RM-XXXXXX` yang berurutan.
    *   Pembuatan Kunjungan Baru: Memilih jenis instalasi (Rawat Jalan, IGD, Rawat Inap) dan otomatis menunjuk dokter spesialis yang bertugas.
    *   *Otomatisasi Billing*: Pembuatan tiket kunjungan secara otomatis membuat draf tagihan baru di kasir dengan item default "Jasa Konsultasi Dokter Spesialis" sebesar Rp50.000.

### D. Antrean & Rekam Medis Elektronik (`/rekam-medis/antrean` & `/rekam-medis/[kunjunganId]`)
*   **Deskripsi**: Modul pelayanan klinis kolaboratif antara Perawat dan Dokter.
*   **Halaman Antrean**: Daftar pasien dengan status `antrean` (menunggu perawat), `diperiksa` (menunggu dokter), dan `selesai` (pemeriksaan tuntas).
*   **Halaman Pemeriksaan**:
    *   **Akses Perawat**: Form input Anamnesis (keluhan utama dan TTV). Setelah disimpan, status kunjungan berubah menjadi `diperiksa`.
    *   **Akses Dokter**:
        *   Membaca anamnesis perawat.
        *   Form input Diagnosis (ICD-10 standar) dan Catatan Dokter.
        *   Form pembuatan Resep Obat: Dokter dapat memilih obat dari daftar stok master dan menentukan kuantitasnya.
        *   Opsi rujukan penunjang (Laboratorium / Radiologi).
        *   *Otomatisasi Integrasi*: Menyimpan pemeriksaan dokter akan langsung memperbarui status kunjungan menjadi `selesai`, menambahkan item obat/penunjang ke modul billing/tagihan kasir, dan mengirim draf resep ke modul apotek.

### E. Modul Farmasi & Obat (`/farmasi/resep` & `/farmasi/obat`)
*   **Deskripsi**: Pengelolaan obat dan penyerahan resep kepada pasien.
*   **Manajemen Resep (`/farmasi/resep`)**:
    *   Menampilkan daftar resep masuk dengan status `pending` atau `diserahkan`.
    *   Fitur **Dispense (Serahkan Obat)**: Memeriksa ketersediaan stok obat terlebih dahulu. Jika stok cukup, apoteker dapat memvalidasi penyerahan obat yang secara otomatis memotong stok obat di database. Jika stok kurang, sistem akan memblokir tindakan dengan notifikasi peringatan.
*   **Manajemen Obat (`/farmasi/obat`)**:
    *   Tabel stok master obat (Nama, Satuan, Sisa Stok, Harga Jual).
    *   Fitur Tambah Obat Baru dan Perbarui Stok/Harga.

### F. Kasir & Pembayaran (`/billing` & `/billing/[kunjunganId]`)
*   **Deskripsi**: Penyelesaian transaksi administrasi pasien.
*   **Halaman Tagihan (`/billing`)**: Daftar tagihan berstatus `pending` (belum bayar) dan `lunas`.
*   **Halaman Pembayaran (`/billing/[kunjunganId]`)**:
    *   Rincian tagihan lengkap (Jasa Dokter + Rincian Obat yang diresepkan + Layanan Penunjang).
    *   Formulir pilihan Metode Pembayaran (Tunai, BPJS, Asuransi).
    *   Tombol "Proses Pembayaran" yang akan mengubah status tagihan menjadi `lunas`.

### G. Laporan Manajemen & BOR (`/laporan`)
*   **Deskripsi**: Dashboard analisis bisnis eksekutif untuk Direktur/Manajemen.
*   **Analitik Visual**:
    *   **Tren Kunjungan**: Grafik area (AreaChart) yang melacak jumlah kunjungan pasien selama 7 hari terakhir.
    *   **Grafik Pendapatan**: Grafik batang (BarChart) kumulatif pendapatan rumah sakit (dalam Rupiah).
    *   **Metode Penjaminan**: Grafik lingkaran (PieChart) distribusi klaim pembayaran (BPJS vs Tunai vs Asuransi).
    *   **Simulasi BOR (Bed Occupancy Ratio)**: Bar progres interaktif yang menyimulasikan okupansi tempat tidur per kelas rawat inap (VIP, Kelas I, Kelas II, Kelas III) sesuai standar Kemenkes RI (ideal 60%-85%).

---

## 7. Aturan Bisnis Khusus (Business Rules)
1.  **Integritas Stok Obat**: Stok obat tidak boleh bernilai negatif. Apoteker tidak dapat melakukan penyerahan obat (dispense) jika kuantitas resep melebihi stok fisik obat saat itu.
2.  **Keamanan Sesi**: Akses ke seluruh halaman di bawah `/admin`, `/pendaftaran`, `/rekam-medis`, `/farmasi`, `/billing`, dan `/laporan` dilindungi oleh middleware. Pengguna yang belum login akan langsung dialihkan ke `/login`.
3.  **Konsistensi Tagihan**: Setiap ada penambahan resep obat oleh dokter atau penunjukan rujukan penunjang, tagihan di kasir harus bertambah secara otomatis berdasarkan harga satuan dikalikan kuantitas.
