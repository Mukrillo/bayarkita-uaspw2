/**
 * ============================================================================
 * data.js - Data Simulasi (Dummy Data) untuk Aplikasi BayarKita
 * ============================================================================
 * Berisi data tagihan PLN, PDAM, Internet, Seminar, SPP Mahasiswa (NIM & Kode),
 * Provider & Prefix HP, Paket Data, Lokasi Teller, dan FAQ.
 */

const BILL_DATA = {
  pln: {
    "123456789012": {
      name: "Fikri Rahmatulloh",
      address: "Jl. Melati Pastel No. 12, Tangerang Selatan",
      period: "Desember 2026 (900 VA)",
      amount: 245000,
      fine: 0,
      dueDate: "20 Desember 2026"
    },
    "234567890123": {
      name: "Siti Aminah",
      address: "Perum Griya Indah Blok B4, Depok",
      period: "Desember 2026 (1300 VA)",
      amount: 387500,
      fine: 15000,
      dueDate: "20 Desember 2026"
    },
    "345678901234": {
      name: "Budi Santoso",
      address: "Jl. Kenanga Raya No. 88, Jakarta Selatan",
      period: "Desember 2026 (2200 VA)",
      amount: 612000,
      fine: 0,
      dueDate: "20 Desember 2026"
    },
    "456789012345": {
      name: "Nadia Putri",
      address: "Komp. Lavender Asri No. 5, Bekasi",
      period: "Desember 2026 (1300 VA)",
      amount: 198000,
      fine: 5000,
      dueDate: "20 Desember 2026"
    },
    "567890123456": {
      name: "Rizky Pratama",
      address: "Jl. Cendana No. 21, Bandung",
      period: "Desember 2026 (3500 VA)",
      amount: 845000,
      fine: 25000,
      dueDate: "20 Desember 2026"
    }
  },
  pdam: {
    "8800112233": {
      name: "Fikri Rahmatulloh",
      address: "PDAM Tirta Kerta Raharja - Tangsel",
      period: "Desember 2026 (24 m³)",
      amount: 86500,
      fine: 0,
      dueDate: "25 Desember 2026"
    },
    "8800445566": {
      name: "Dewi Lestari",
      address: "PAM Jaya - Jakarta Pusat",
      period: "Desember 2026 (31 m³)",
      amount: 112000,
      fine: 5000,
      dueDate: "25 Desember 2026"
    },
    "8800778899": {
      name: "Hendra Wijaya",
      address: "PDAM Tirta Bhagasasi - Bekasi",
      period: "Desember 2026 (18 m³)",
      amount: 64000,
      fine: 0,
      dueDate: "25 Desember 2026"
    }
  },
  internet: {
    "112233445566": {
      name: "Fikri Rahmatulloh (IndiHome 50Mbps)",
      address: "Pamulang, Tangerang Selatan",
      period: "Desember 2026",
      amount: 345000,
      fine: 0,
      dueDate: "22 Desember 2026"
    },
    "223344556677": {
      name: "Alya Zahra (Biznet Home 100Mbps)",
      address: "Kemang, Jakarta Selatan",
      period: "Desember 2026",
      amount: 425000,
      fine: 10000,
      dueDate: "22 Desember 2026"
    },
    "334455667788": {
      name: "Dimas Anggara (MyRepublic 50Mbps)",
      address: "BSD City, Tangerang",
      period: "Desember 2026",
      amount: 299000,
      fine: 0,
      dueDate: "22 Desember 2026"
    }
  },
  seminar: {
    "SEM2026WEB": {
      name: "National Web Engineering Summit 2026",
      address: "Auditorium Universitas Pamulang / Online",
      period: "Tiket Reguler + E-Sertifikat",
      amount: 75000,
      fine: 0,
      dueDate: "28 Desember 2026"
    },
    "DEVFEST2026": {
      name: "GDG DevFest Indonesia 2026",
      address: "ICE BSD Hall 3, Tangerang",
      period: "Workshop & Conference Pass",
      amount: 150000,
      fine: 0,
      dueDate: "30 Desember 2026"
    },
    "UIUXPASTEL": {
      name: "Pastel UI/UX Design Bootcamp",
      address: "Zoom Live Interactive",
      period: "Early Bird Ticket",
      amount: 50000,
      fine: 0,
      dueDate: "29 Desember 2026"
    }
  }
};

// Data Biaya Kuliah / Cicilan SPP per NIM (minimal 3 NIM dengan 6-8 cicilan)
const SPP_DATA_DEFAULT = {
  "231011401081": {
    name: "Fikri Rahmatulloh",
    prodi: "Teknik Informatika (S1) — Semester Ganjil 2025/2026",
    installments: [
      { id: 1, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 850000, status: "paid" },
      { id: 2, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 850000, status: "paid" },
      { id: 3, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 850000, status: "unpaid" },
      { id: 4, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-4 (UTS)", amount: 900000, status: "unpaid" },
      { id: 5, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-5", amount: 850000, status: "unpaid" },
      { id: 6, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-6 (UAS)", amount: 900000, status: "unpaid" },
      { id: 7, desc: "Biaya Praktikum Pemrograman Web 2", amount: 350000, status: "unpaid" }
    ]
  },
  "231011401082": {
    name: "Aulia Rahmawati",
    prodi: "Sistem Informasi (S1) — Semester Ganjil 2025/2026",
    installments: [
      { id: 1, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 800000, status: "paid" },
      { id: 2, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 800000, status: "paid" },
      { id: 3, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 800000, status: "paid" },
      { id: 4, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-4", amount: 800000, status: "unpaid" },
      { id: 5, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-5", amount: 800000, status: "unpaid" },
      { id: 6, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-6", amount: 800000, status: "unpaid" }
    ]
  },
  "231011401083": {
    name: "Bagas Adi Nugroho",
    prodi: "Teknik Informatika (S1) — Semester Ganjil 2025/2026",
    installments: [
      { id: 1, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-1", amount: 850000, status: "paid" },
      { id: 2, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-2", amount: 850000, status: "unpaid" },
      { id: 3, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-3", amount: 850000, status: "unpaid" },
      { id: 4, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-4", amount: 850000, status: "unpaid" },
      { id: 5, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-5", amount: 850000, status: "unpaid" },
      { id: 6, desc: "SPP Semester Ganjil 2025/2026 - Cicilan ke-6", amount: 850000, status: "unpaid" },
      { id: 7, desc: "Biaya Lab Jaringan Komputer", amount: 300000, status: "unpaid" },
      { id: 8, desc: "Biaya Kemahasiswaan", amount: 150000, status: "paid" }
    ]
  }
};

// Data Kode Tagihan Langsung (Contoh dari spesifikasi tugas)
const SPP_CODE_DATA_DEFAULT = {
  "986248962486438": {
    code: "986248962486438",
    name: "Fikri Rahmatulloh (NIM: 231011401081)",
    prodi: "Semester 20252",
    installments: [
      { id: 101, desc: "Tagihan UTS — Semester 20252", amount: 900000, status: "unpaid" }
    ]
  },
  "775533119900112": {
    code: "775533119900112",
    name: "Aulia Rahmawati (NIM: 231011401082)",
    prodi: "Semester 20252",
    installments: [
      { id: 102, desc: "Tagihan UAS — Semester 20252", amount: 950000, status: "unpaid" }
    ]
  }
};

// Provider Pulsa & Mapping Prefix Nomor HP
const PROVIDERS = [
  {
    id: "telkomsel",
    name: "Telkomsel",
    badgeClass: "bg-rose-100 text-rose-700 dark:bg-rose-900/50 dark:text-rose-200",
    prefixes: ["0811", "0812", "0813", "0821", "0822", "0823", "0851", "0852", "0853"]
  },
  {
    id: "xl",
    name: "XL Axiata",
    badgeClass: "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-200",
    prefixes: ["0817", "0818", "0819", "0859", "0877", "0878"]
  },
  {
    id: "indosat",
    name: "Indosat Ooredoo",
    badgeClass: "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
    prefixes: ["0814", "0815", "0816", "0855", "0856", "0857", "0858"]
  },
  {
    id: "tri",
    name: "Tri (3)",
    badgeClass: "bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-200",
    prefixes: ["0895", "0896", "0897", "0898", "0899"]
  },
  {
    id: "smartfren",
    name: "Smartfren",
    badgeClass: "bg-pink-100 text-pink-700 dark:bg-pink-900/50 dark:text-pink-200",
    prefixes: ["0881", "0882", "0883", "0884", "0885", "0886", "0887", "0888", "0889"]
  },
  {
    id: "axis",
    name: "Axis",
    badgeClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200",
    prefixes: ["0831", "0832", "0833", "0838"]
  }
];

const PULSA_NOMINALS = [
  { nominal: 10000, price: 11500 },
  { nominal: 25000, price: 26500 },
  { nominal: 50000, price: 51000 },
  { nominal: 100000, price: 100500 },
  { nominal: 200000, price: 199500 }
];

const DATA_PACKAGES = [
  { id: "pkg-1", name: "Hemat 5 GB / 7 Hari", desc: "Kuota Utama Nasional 24 Jam", price: 22000 },
  { id: "pkg-2", name: "Seru 15 GB / 30 Hari", desc: "10 GB Utama + 5 GB Aplikasi", price: 55000 },
  { id: "pkg-3", name: "Max 35 GB / 30 Hari", desc: "Full Kuota Utama + Gratis Nelpon", price: 98000 },
  { id: "pkg-4", name: "Unlimited Sultan / 30 Hari", desc: "FUP 100 GB Kecepatan Penuh", price: 149000 }
];

const BANK_LIST = [
  { id: "BCA", name: "Bank BCA", prefix: "3901" },
  { id: "BNI", name: "Bank BNI", prefix: "8808" },
  { id: "Mandiri", name: "Bank Mandiri", prefix: "8950" },
  { id: "BRI", name: "Bank BRI", prefix: "7712" }
];

const TELLER_LOCATIONS = [
  "Kantor Layanan BayarKita Pusat — Jl. Surya Kencana No. 1, Pamulang",
  "Gerai Indomaret / Alfamart Terdekat (Sebutkan Kode Pembayaran)",
  "Loket Keuangan Kampus — Gedung A Lantai 1"
];

const FAQ_LIST = [
  {
    q: "Apakah transaksi di BayarKita menggunakan uang sungguhan?",
    a: "Tidak. BayarKita adalah aplikasi simulasi frontend (client-side) untuk keperluan tugas Pemrograman Web 2. Semua saldo, nomor Virtual Account, QRIS, dan transaksi hanya simulasi yang disimpan di LocalStorage browser kamu."
  },
  {
    q: "Bagaimana cara menguji fitur Biaya Kuliah / SPP?",
    a: "Masuk ke menu Biaya Kuliah / SPP, lalu masukkan NIM 12 digit seperti 231011401081 (atau klik tombol contoh uji coba). Kamu bisa memilih beberapa cicilan sekaligus dan totalnya akan dihitung otomatis."
  },
  {
    q: "Apa saja metode pembayaran yang tersedia?",
    a: "Tersedia 3 metode pembayaran wajib: Virtual Account (BCA, BNI, Mandiri, BRI), QRIS Dinamis (dengan QR Code dan hitung mundur 5 menit), serta Bayar di Teller / Kasir."
  },
  {
    q: "Bagaimana cara mencetak atau menyimpan struk pembayaran?",
    a: "Setelah pembayaran berhasil, akan muncul modal Struk Pembayaran. Kamu bisa klik 'Cetak Struk' untuk mencetak atau 'Unduh PDF' untuk menyimpan file PDF ke perangkatmu. Struk juga bisa dibuka ulang dari menu Riwayat Transaksi."
  },
  {
    q: "Bagaimana jika saldo simulasi saya habis?",
    a: "Klik tombol saldo di pojok kanan atas atau di halaman Beranda/Profil untuk melakukan Top-Up Saldo Simulasi secara instan."
  }
];
