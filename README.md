# BayarKita — Aplikasi Pembayaran Tagihan & Pengisian Pulsa

> **Repository GitHub:** [https://github.com/Mukrillo/bayarkita-uaspw2](https://github.com/Mukrillo/bayarkita-uaspw2)  
> **Nama / NIM:** Muhammad Fikri Rahmatulloh (`231011401081` — NIM Ganjil, Fokus Desktop)

**BayarKita** adalah aplikasi web frontend (*client-side SPA*) bertema **pastel** yang mensimulasikan proses pembayaran berbagai tagihan rutin masyarakat Indonesia, cicilan biaya kuliah (SPP), serta pengisian pulsa dan paket data. Aplikasi ini dibuat untuk memenuhi tugas **Pemrograman Web 2**.

---

## Cara Menjalankan Aplikasi

Aplikasi ini dibangun menggunakan HTML5, Tailwind CSS (via CDN), dan Vanilla JavaScript (ES6+) tanpa memerlukan build tools atau backend server.

1. Unduh atau clone folder proyek ini.
2. Klik dua kali file `index.html` untuk membukanya langsung di browser (Chrome / Edge / Firefox).
3. *(Opsional)* Bisa juga dijalankan melalui ekstensi **Live Server** di VS Code.

---

## Daftar Fitur yang Diimplementasikan

### 1. Dashboard / Beranda
- Ringkasan **Saldo Simulasi** dengan tombol **Top-Up Saldo** instan.
- Kartu statistik cepat (jumlah transaksi & total pengeluaran).
- **Akses Cepat Layanan** (Listrik PLN, PDAM, Internet, Seminar, Biaya SPP, Pulsa & Data).
- Banner promo mahasiswa & daftar transaksi terakhir.

### 2. Bayar Tagihan Umum (`PLN`, `PDAM`, `Internet`, `Seminar/Event`)
- Validasi input real-time dan saat submit (8–12 digit angka, atau alfanumerik untuk Seminar).
- Tombol **Contoh Nomor Uji Coba** untuk pengisian cepat.
- Loading state simulasi & tampilan detail tagihan (nama, alamat/periode, pokok, denda, jatuh tempo, total).
- **3 Metode Pembayaran Wajib**:
  - **Virtual Account** (generate nomor VA otomatis untuk BCA, BNI, Mandiri, BRI).
  - **QRIS Dinamis** (generate QR code menggunakan `qrcode.js` + countdown timer 5 menit).
  - **Bayar di Teller / Kasir** (generate kode pembayaran + daftar lokasi gerai).

### 3. Fitur Unggulan: Biaya Kuliah / Cicilan SPP
- Mendukung pencarian via **NIM** (contoh: `231011401081`) maupun **Kode Tagihan** (contoh: `986248962486438`).
- Daftar cicilan semester (6–8 item) lengkap dengan status **Lunas** / **Belum Lunas**.
- **Multi-select checkbox**: Mahasiswa dapat mencentang beberapa cicilan sekaligus dan total pembayaran dihitung otomatis.
- Penanganan edge case: NIM tidak terdaftar, item sudah lunas tidak bisa dicentang, dan validasi sebelum bayar.

### 4. Isi Pulsa & Paket Data
- **Deteksi Provider Otomatis** berdasarkan prefix nomor HP Indonesia (`0812` Telkomsel, `0817` XL, `0856` Indosat, `0896` Tri, `0881` Smartfren, `0838` Axis).
- Pilihan nominal pulsa (`Rp10.000` – `Rp200.000`), **nominal custom**, dan tab **Paket Data**.
- Live preview sebelum pembayaran.

### 5. Riwayat Transaksi, Struk & Fitur Tambahan
- Penyimpanan otomatis seluruh transaksi, saldo, dan status cicilan di **LocalStorage**.
- **Grafik Pengeluaran** interaktif per kategori menggunakan **Chart.js**.
- Filter berdasarkan kategori, pencarian teks, dan tombol **Hapus Riwayat**.
- **Struk Pembayaran** dengan fitur **Cetak Struk** (`window.print()`) dan **Unduh PDF** (`jsPDF`).
- **Dark / Light Mode Toggle** yang tersimpan di LocalStorage.
- **Profil User (Fake Login)** & **Halaman Bantuan / FAQ**.

---

## Data Dummy untuk Pengujian

| Kategori | Contoh Nomor / Kode Uji Coba |
| :--- | :--- |
| **Listrik PLN** | `123456789012`, `234567890123`, `345678901234`, `456789012345`, `567890123456` |
| **Air PDAM** | `8800112233`, `8800445566`, `8800778899` |
| **Internet** | `112233445566`, `223344556677`, `334455667788` |
| **Seminar / Event** | `SEM2026WEB`, `DEVFEST2026`, `UIUXPASTEL` |
| **SPP (via NIM)** | `231011401081`, `231011401082`, `231011401083` |
| **SPP (via Kode)** | `986248962486438`, `775533119900112` |
| **Pulsa / Data** | `081234567890` (Tsel), `081712345678` (XL), `085612345678` (Indosat), `089612345678` (Tri) |

---

## Struktur Proyek

```text
bayarkita-uaspw2/
├── index.html          # Struktur utama SPA & modal
├── css/
│   └── styles.css      # Custom pastel CSS, animasi, dan print media query
├── js/
│   ├── data.js         # Data dummy tagihan, SPP, provider, dan FAQ
│   ├── utils.js        # Helper format Rupiah, tanggal, toast, dan loading
│   └── app.js          # Logika utama aplikasi, state, chart, dan PDF
└── README.md           # Dokumentasi proyek
```

---

## Teknologi yang Digunakan
- **HTML5 & CSS3**
- **Tailwind CSS** (CDN)
- **Vanilla JavaScript (ES6+)**
- **Font Awesome 6** (CDN)
- **QRCode.js** (CDN)
- **jsPDF** (CDN)
- **Chart.js** (CDN)
