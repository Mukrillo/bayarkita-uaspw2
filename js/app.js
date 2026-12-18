/**
 * ============================================================================
 * app.js - Main Application Logic & State Management (BayarKita)
 * ============================================================================
 */

const STORAGE_KEYS = {
  STATE: "bayarkita_state_v1",
  SPP: "bayarkita_spp_v1",
  SPP_CODE: "bayarkita_spp_code_v1",
  THEME: "bayarkita_theme_v1",
  SIDEBAR: "bayarkita_sidebar_v1"
};

// State Utama Aplikasi
let appState = {
  user: {
    name: "Fikri Rahmatulloh",
    nim: "231011401081",
    email: "fikri.rahmatulloh@bayarkita.id"
  },
  balance: 5000000,
  transactions: []
};

let sppDatabase = {};
let sppCodeDatabase = {};

// State UI sementara per fitur
let currentView = "dashboard";
let currentBillCat = "pln";
let activeBillResult = null;

let sppMode = "nim"; // "nim" | "kode"
let activeSppRecord = null;
let selectedSppIds = new Set();

let pulsaState = {
  phone: "",
  providerId: "telkomsel",
  tab: "pulsa", // "pulsa" | "data"
  nominal: 25000,
  price: 26500,
  itemLabel: "Pulsa Rp 25.000",
  packageId: null
};

// State Metode Pembayaran per context ("bill", "spp", "pulsa")
const paymentSelections = {
  bill: { method: null, bank: "BCA", vaNumber: "", payCode: "" },
  spp: { method: null, bank: "BCA", vaNumber: "", payCode: "" },
  pulsa: { method: null, bank: "BCA", vaNumber: "", payCode: "" }
};

let qrisTimers = {};
let activeReceiptTx = null;
let spendingChartInstance = null;

// ============================================================================
// INISIALISASI APLIKASI
// ============================================================================
document.addEventListener("DOMContentLoaded", () => {
  loadFromStorage();
  initTheme();
  initSidebarToggle();
  bindNavigation();
  bindBillEvents();
  bindSppEvents();
  bindPulsaEvents();
  bindHistoryEvents();
  bindProfileEvents();
  renderFaq();

  // Render awal
  updateUserUI();
  renderDashboard();
  setBillCategory("pln");
  renderSppDummyChips();
  renderPulsaProviders();
  renderPulsaNominals();
  renderDataPackages();
  updatePulsaPreview();
  renderPaymentBox("pulsa", "pulsa-payment-box", () => handlePulsaPay());
});

function loadFromStorage() {
  try {
    const savedState = localStorage.getItem(STORAGE_KEYS.STATE);
    if (savedState) {
      appState = JSON.parse(savedState);
    }
    const savedSpp = localStorage.getItem(STORAGE_KEYS.SPP);
    sppDatabase = savedSpp ? JSON.parse(savedSpp) : JSON.parse(JSON.stringify(SPP_DATA_DEFAULT));

    const savedSppCode = localStorage.getItem(STORAGE_KEYS.SPP_CODE);
    sppCodeDatabase = savedSppCode ? JSON.parse(savedSppCode) : JSON.parse(JSON.stringify(SPP_CODE_DATA_DEFAULT));
  } catch (e) {
    sppDatabase = JSON.parse(JSON.stringify(SPP_DATA_DEFAULT));
    sppCodeDatabase = JSON.parse(JSON.stringify(SPP_CODE_DATA_DEFAULT));
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEYS.STATE, JSON.stringify(appState));
  localStorage.setItem(STORAGE_KEYS.SPP, JSON.stringify(sppDatabase));
  localStorage.setItem(STORAGE_KEYS.SPP_CODE, JSON.stringify(sppCodeDatabase));
}

// ============================================================================
// TEMA (DARK / LIGHT MODE)
// ============================================================================
function initTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = savedTheme ? savedTheme === "dark" : prefersDark;
  applyTheme(isDark);

  const toggleBtn = document.getElementById("theme-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const nowDark = !document.documentElement.classList.contains("dark");
      applyTheme(nowDark);
      localStorage.setItem(STORAGE_KEYS.THEME, nowDark ? "dark" : "light");
      if (currentView === "riwayat") renderSpendingChart();
    });
  }
}

function applyTheme(isDark) {
  document.documentElement.classList.toggle("dark", isDark);
  const icon = document.getElementById("theme-icon");
  if (icon) {
    icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }
}

// ============================================================================
// SIDEBAR MINIMIZE / MAXIMIZE (DESKTOP)
// ============================================================================
function initSidebarToggle() {
  const isCollapsed = localStorage.getItem(STORAGE_KEYS.SIDEBAR) === "collapsed";
  document.body.classList.toggle("sidebar-collapsed", isCollapsed);

  const toggleBtn = document.getElementById("sidebar-toggle");
  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const nowCollapsed = !document.body.classList.contains("sidebar-collapsed");
      document.body.classList.toggle("sidebar-collapsed", nowCollapsed);
      localStorage.setItem(STORAGE_KEYS.SIDEBAR, nowCollapsed ? "collapsed" : "expanded");
    });
  }
}

// ============================================================================
// NAVIGASI SPA
// ============================================================================
const VIEW_META = {
  dashboard: { title: "Beranda", sub: "Ringkasan saldo, akses cepat layanan, dan promo terbaru" },
  tagihan: { title: "Bayar Tagihan", sub: "Listrik PLN, PDAM, Internet, dan Tiket Seminar/Event" },
  spp: { title: "Biaya Kuliah / SPP", sub: "Cek & bayar beberapa cicilan semester sekaligus" },
  pulsa: { title: "Isi Pulsa & Paket Data", sub: "Semua operator Indonesia dengan deteksi prefix otomatis" },
  riwayat: { title: "Riwayat Transaksi", sub: "Pantau pengeluaran dan cetak ulang struk pembayaran" },
  profil: { title: "Profil & Saldo", sub: "Kelola akun simulasi dan isi ulang saldo BayarKita" },
  bantuan: { title: "Bantuan / FAQ", sub: "Panduan penggunaan dan tanya jawab umum" }
};

function bindNavigation() {
  document.querySelectorAll("[data-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.getAttribute("data-view");
      switchView(target);
    });
  });
}

function switchView(viewName) {
  if (!VIEW_META[viewName]) return;
  currentView = viewName;

  // Toggle sections
  document.querySelectorAll(".view-section").forEach((sec) => sec.classList.add("hidden"));
  const targetSec = document.getElementById(`view-${viewName}`);
  if (targetSec) targetSec.classList.remove("hidden");

  // Update desktop sidebar active state
  document.querySelectorAll(".nav-item").forEach((el) => {
    el.classList.toggle("active", el.getAttribute("data-view") === viewName);
  });

  // Update mobile bottom nav active state
  document.querySelectorAll(".mobile-nav-btn").forEach((el) => {
    const active = el.getAttribute("data-view") === viewName;
    el.classList.toggle("text-teal-600", active);
    el.classList.toggle("font-bold", active);
    el.classList.toggle("text-slate-500", !active);
  });

  // Update header title
  const titleEl = document.getElementById("page-title");
  const subEl = document.getElementById("page-subtitle");
  if (titleEl) titleEl.textContent = VIEW_META[viewName].title;
  if (subEl) subEl.textContent = VIEW_META[viewName].sub;

  if (viewName === "dashboard") renderDashboard();
  if (viewName === "riwayat") renderHistory();
  if (viewName === "profil") fillProfileForm();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function goToTagihan(category) {
  switchView("tagihan");
  setBillCategory(category);
}

// ============================================================================
// UI USER & DASHBOARD
// ============================================================================
function updateUserUI() {
  const { name, nim } = appState.user;
  const initials = getInitials(name);
  const firstName = name.split(" ")[0] || name;

  const mappings = {
    "sidebar-avatar": initials,
    "header-avatar": initials,
    "profile-avatar-lg": initials,
    "sidebar-username": name,
    "header-username": firstName,
    "dash-greeting-name": name,
    "profile-display-name": name,
    "sidebar-nim": `NIM: ${nim}`,
    "profile-display-nim": `NIM: ${nim}`,
    "header-balance": formatRupiah(appState.balance),
    "dash-balance": formatRupiah(appState.balance),
    "profile-balance": formatRupiah(appState.balance)
  };

  Object.entries(mappings).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  });
}

function renderDashboard() {
  updateUserUI();
  const totalTx = appState.transactions.length;
  const totalSpent = appState.transactions.reduce((acc, tx) => acc + tx.amount, 0);

  const txCountEl = document.getElementById("dash-total-tx");
  const spentEl = document.getElementById("dash-total-spent");
  if (txCountEl) txCountEl.textContent = totalTx;
  if (spentEl) spentEl.textContent = formatRupiah(totalSpent);

  const listEl = document.getElementById("dash-recent-list");
  if (!listEl) return;

  if (totalTx === 0) {
    listEl.innerHTML = `
      <div class="text-center py-8 text-xs text-slate-400">
        <i class="fa-regular fa-folder-open text-2xl mb-2 block"></i>
        Belum ada transaksi. Yuk coba bayar tagihan atau isi pulsa!
      </div>
    `;
    return;
  }

  const recent = appState.transactions.slice(0, 4);
  listEl.innerHTML = recent.map((tx) => `
    <div class="flex items-center justify-between p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 hover:bg-purple-50/70 dark:hover:bg-slate-800 transition cursor-pointer" onclick="openReceiptById('${tx.id}')">
      <div class="flex items-center gap-3 min-w-0">
        <div class="w-10 h-10 rounded-xl bg-pastel-mint/60 text-teal-800 flex items-center justify-center shrink-0">
          <i class="fa-solid ${getCategoryIcon(tx.category)}"></i>
        </div>
        <div class="min-w-0">
          <p class="text-sm font-bold truncate">${tx.title}</p>
          <p class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${tx.date} • ${tx.methodLabel}</p>
        </div>
      </div>
      <div class="text-right shrink-0 ml-3">
        <p class="text-sm font-extrabold text-slate-800 dark:text-white">-${formatRupiah(tx.amount)}</p>
        <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Sukses</span>
      </div>
    </div>
  `).join("");
}

function getCategoryIcon(cat) {
  const map = {
    PLN: "fa-bolt",
    PDAM: "fa-droplet",
    Internet: "fa-wifi",
    Seminar: "fa-ticket",
    SPP: "fa-graduation-cap",
    Pulsa: "fa-mobile-screen-button"
  };
  return map[cat] || "fa-receipt";
}

// ============================================================================
// KOMPONEN METODE PEMBAYARAN (VA, QRIS + COUNTDOWN, TELLER)
// ============================================================================
function renderPaymentBox(contextKey, containerId, onPayCallback) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const sel = paymentSelections[contextKey];

  container.innerHTML = `
    <div>
      <h4 class="text-base font-extrabold">Pilih Metode Pembayaran</h4>
      <p class="text-xs text-slate-500 dark:text-slate-400">Wajib pilih salah satu metode sebelum membayar</p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
      <button type="button" data-pay-ctx="${contextKey}" data-method="va" class="selectable-card ${sel.method === "va" ? "selected" : ""} rounded-2xl p-3 text-left">
        <i class="fa-solid fa-building-columns text-sky-500 text-lg mb-1.5 block"></i>
        <p class="text-xs font-extrabold">Virtual Account</p>
        <p class="text-[10px] text-slate-500 dark:text-slate-400">BCA, BNI, Mandiri, BRI</p>
      </button>

      <button type="button" data-pay-ctx="${contextKey}" data-method="qris" class="selectable-card ${sel.method === "qris" ? "selected" : ""} rounded-2xl p-3 text-left">
        <i class="fa-solid fa-qrcode text-purple-500 text-lg mb-1.5 block"></i>
        <p class="text-xs font-extrabold">QRIS</p>
        <p class="text-[10px] text-slate-500 dark:text-slate-400">Scan QR Instan</p>
      </button>

      <button type="button" data-pay-ctx="${contextKey}" data-method="teller" class="selectable-card ${sel.method === "teller" ? "selected" : ""} rounded-2xl p-3 text-left">
        <i class="fa-solid fa-store text-amber-500 text-lg mb-1.5 block"></i>
        <p class="text-xs font-extrabold">Teller / Kasir</p>
        <p class="text-[10px] text-slate-500 dark:text-slate-400">Bayar di Gerai/Loket</p>
      </button>
    </div>

    <div id="${contextKey}-pay-detail" class="hidden p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-purple-100 dark:border-slate-700 space-y-3"></div>

    <button type="button" id="${contextKey}-pay-btn" class="w-full py-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-sky-400 hover:opacity-95 text-slate-900 font-extrabold text-sm shadow-md transition flex items-center justify-center gap-2">
      <i class="fa-solid fa-lock"></i> Bayar Sekarang
    </button>
  `;

  // Bind pilih metode
  container.querySelectorAll(`[data-pay-ctx="${contextKey}"]`).forEach((btn) => {
    btn.addEventListener("click", () => {
      const method = btn.getAttribute("data-method");
      sel.method = method;

      // Update active UI
      container.querySelectorAll(`[data-pay-ctx="${contextKey}"]`).forEach((b) => {
        b.classList.toggle("selected", b.getAttribute("data-method") === method);
      });

      renderPaymentMethodDetail(contextKey);
    });
  });

  if (sel.method) {
    renderPaymentMethodDetail(contextKey);
  }

  document.getElementById(`${contextKey}-pay-btn`).addEventListener("click", onPayCallback);
}

function renderPaymentMethodDetail(contextKey) {
  const detailEl = document.getElementById(`${contextKey}-pay-detail`);
  if (!detailEl) return;

  const sel = paymentSelections[contextKey];
  detailEl.classList.remove("hidden");

  // Clear existing QRIS timer if switching away
  if (qrisTimers[contextKey]) {
    clearInterval(qrisTimers[contextKey]);
    delete qrisTimers[contextKey];
  }

  if (sel.method === "va") {
    const bankObj = BANK_LIST.find((b) => b.id === sel.bank) || BANK_LIST[0];
    if (!sel.vaNumber || !sel.vaNumber.startsWith(bankObj.prefix)) {
      sel.vaNumber = generateVANumber(bankObj.prefix);
    }

    detailEl.innerHTML = `
      <div class="flex flex-wrap items-center justify-between gap-2">
        <span class="text-xs font-bold">Pilih Bank Virtual Account:</span>
        <div class="flex gap-1.5">
          ${BANK_LIST.map((b) => `
            <button type="button" onclick="selectVaBank('${contextKey}', '${b.id}')" class="px-2.5 py-1 rounded-lg text-xs font-bold transition ${sel.bank === b.id ? "bg-sky-500 text-white" : "bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-200"}">${b.id}</button>
          `).join("")}
        </div>
      </div>
      <div class="p-3 rounded-xl bg-white dark:bg-slate-900/70 flex items-center justify-between">
        <div>
          <p class="text-[11px] text-slate-400">Nomor Virtual Account (${bankObj.name})</p>
          <p class="text-base font-extrabold tracking-wider text-sky-600 dark:text-sky-400">${sel.vaNumber}</p>
        </div>
        <button type="button" onclick="copyText('${sel.vaNumber}')" class="text-xs font-bold px-3 py-1.5 rounded-lg bg-sky-50 dark:bg-slate-800 text-sky-600 hover:bg-sky-100">Salin</button>
      </div>
      <p class="text-[11px] text-slate-500 dark:text-slate-400">Instruksi: Buka m-Banking ${bankObj.name} &rarr; Transfer &rarr; Virtual Account &rarr; Masukkan nomor di atas.</p>
    `;
  } else if (sel.method === "qris") {
    const qrContainerId = `${contextKey}-qris-canvas`;
    const timerId = `${contextKey}-qris-timer`;
    detailEl.innerHTML = `
      <div class="flex flex-col sm:flex-row items-center gap-4">
        <div id="${qrContainerId}" class="p-2.5 bg-white rounded-2xl shadow-sm shrink-0"></div>
        <div class="space-y-1.5 text-center sm:text-left">
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[11px] font-bold">QRIS Nasional (Simulasi)</span>
          <p class="text-xs font-semibold">Scan QR Code menggunakan Dana, GoPay, OVO, atau Mobile Banking.</p>
          <p class="text-xs text-rose-500 font-bold">Berlaku selama: <span id="${timerId}">05:00</span></p>
        </div>
      </div>
    `;

    // Generate QR Code via qrcode.js
    const qrEl = document.getElementById(qrContainerId);
    if (qrEl && typeof QRCode !== "undefined") {
      qrEl.innerHTML = "";
      new QRCode(qrEl, {
        text: `BAYARKITA-QRIS-${contextKey.toUpperCase()}-${Date.now()}`,
        width: 110,
        height: 110,
        colorDark: "#1e293b",
        colorLight: "#ffffff"
      });
    }

    // Countdown Timer 5 menit
    let secondsLeft = 300;
    qrisTimers[contextKey] = setInterval(() => {
      secondsLeft--;
      const timerEl = document.getElementById(timerId);
      if (!timerEl || secondsLeft <= 0) {
        clearInterval(qrisTimers[contextKey]);
        if (timerEl) timerEl.textContent = "Kadaluarsa";
        return;
      }
      const m = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
      const s = String(secondsLeft % 60).padStart(2, "0");
      timerEl.textContent = `${m}:${s}`;
    }, 1000);
  } else if (sel.method === "teller") {
    if (!sel.payCode) {
      sel.payCode = `TLR-${Math.floor(10000000 + Math.random() * 90000000)}`;
    }
    detailEl.innerHTML = `
      <div class="p-3 rounded-xl bg-white dark:bg-slate-900/70 flex items-center justify-between">
        <div>
          <p class="text-[11px] text-slate-400">Kode Pembayaran Teller / Kasir</p>
          <p class="text-base font-extrabold tracking-wider text-amber-600 dark:text-amber-400">${sel.payCode}</p>
        </div>
        <button type="button" onclick="copyText('${sel.payCode}')" class="text-xs font-bold px-3 py-1.5 rounded-lg bg-amber-50 dark:bg-slate-800 text-amber-700 hover:bg-amber-100">Salin</button>
      </div>
      <div class="text-[11px] text-slate-500 dark:text-slate-400 space-y-1">
        <p class="font-bold text-slate-600 dark:text-slate-300">Lokasi Pembayaran Tersedia:</p>
        <ul class="list-disc pl-4 space-y-0.5">
          ${TELLER_LOCATIONS.map((loc) => `<li>${loc}</li>`).join("")}
        </ul>
      </div>
    `;
  }
}

function selectVaBank(contextKey, bankId) {
  paymentSelections[contextKey].bank = bankId;
  const bankObj = BANK_LIST.find((b) => b.id === bankId);
  paymentSelections[contextKey].vaNumber = generateVANumber(bankObj.prefix);
  renderPaymentMethodDetail(contextKey);
}

function copyText(text) {
  if (navigator.clipboard) {
    navigator.clipboard.writeText(text);
  }
  showToast(`Disalin: ${text}`, "info");
}

function getMethodLabel(contextKey) {
  const sel = paymentSelections[contextKey];
  if (sel.method === "va") return `Virtual Account (${sel.bank})`;
  if (sel.method === "qris") return "QRIS Instan";
  if (sel.method === "teller") return `Teller / Kasir (${sel.payCode})`;
  return "-";
}

// ============================================================================
// FITUR 1: BAYAR TAGIHAN UMUM (PLN, PDAM, INTERNET, SEMINAR)
// ============================================================================
const BILL_CAT_META = {
  pln: { title: "Cek Tagihan Listrik (PLN)", desc: "Masukkan 8–12 digit nomor meter / ID pelanggan.", label: "PLN Pascabayar", badge: "bg-amber-100 text-amber-800" },
  pdam: { title: "Cek Tagihan Air (PDAM)", desc: "Masukkan 8–12 digit nomor sambungan PDAM.", label: "Air PDAM", badge: "bg-sky-100 text-sky-800" },
  internet: { title: "Cek Tagihan Internet & TV", desc: "Masukkan 8–12 digit nomor pelanggan IndiHome/Biznet/MyRepublic.", label: "Internet & TV", badge: "bg-rose-100 text-rose-800" },
  seminar: { title: "Cek Tiket Seminar / Event", desc: "Masukkan 8–12 karakter kode referensi (huruf & angka diperbolehkan).", label: "Seminar / Event", badge: "bg-teal-100 text-teal-800" }
};

function bindBillEvents() {
  document.querySelectorAll(".bill-cat-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      setBillCategory(btn.getAttribute("data-bill-cat"));
    });
  });

  const input = document.getElementById("bill-customer-id");
  const errorEl = document.getElementById("bill-input-error");

  // Real-time validation
  input.addEventListener("input", () => {
    validateBillInput(input.value.trim(), errorEl);
  });

  document.getElementById("bill-check-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = input.value.trim().toUpperCase();
    if (!validateBillInput(val, errorEl)) return;

    await simulateLoading("Mengecek data tagihan...", 850);

    const record = BILL_DATA[currentBillCat]?.[val];
    if (!record) {
      showToast("Nomor pelanggan / referensi tidak ditemukan dalam data simulasi.", "error");
      return;
    }

    activeBillResult = {
      category: currentBillCat,
      customerId: val,
      ...record,
      total: record.amount + (record.fine || 0)
    };

    displayBillResult();
    showToast("Tagihan ditemukan!", "success");
  });
}

function setBillCategory(cat) {
  currentBillCat = cat;
  activeBillResult = null;

  document.querySelectorAll(".bill-cat-btn").forEach((btn) => {
    const isActive = btn.getAttribute("data-bill-cat") === cat;
    btn.className = `bill-cat-btn flex-1 min-w-[120px] py-3 px-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition ${
      isActive
        ? "bg-teal-100 text-teal-900 dark:bg-teal-900/60 dark:text-teal-100 shadow-sm"
        : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
    }`;
  });

  const meta = BILL_CAT_META[cat];
  document.getElementById("bill-form-title").textContent = meta.title;
  document.getElementById("bill-form-desc").textContent = meta.desc;
  document.getElementById("bill-customer-id").value = "";
  document.getElementById("bill-input-error").classList.add("hidden");
  document.getElementById("bill-empty-state").classList.remove("hidden");
  document.getElementById("bill-result-container").classList.add("hidden");

  // Render dummy chips
  const chipsContainer = document.getElementById("bill-dummy-chips");
  const keys = Object.keys(BILL_DATA[cat] || {});
  chipsContainer.innerHTML = keys.map((k) => `
    <button type="button" onclick="fillBillId('${k}')" class="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-50 dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-slate-700 text-purple-700 dark:text-purple-200 transition">${k}</button>
  `).join("");
}

function fillBillId(id) {
  const input = document.getElementById("bill-customer-id");
  input.value = id;
  document.getElementById("bill-input-error").classList.add("hidden");
}

function validateBillInput(val, errorEl) {
  if (!val) {
    errorEl.textContent = "Nomor pelanggan wajib diisi.";
    errorEl.classList.remove("hidden");
    return false;
  }
  const regex = currentBillCat === "seminar" ? /^[A-Za-z0-9]{8,12}$/ : /^\d{8,12}$/;
  if (!regex.test(val)) {
    errorEl.textContent = currentBillCat === "seminar"
      ? "Kode seminar harus 8–12 karakter alfanumerik (huruf/angka)."
      : "Nomor pelanggan harus 8–12 digit angka.";
    errorEl.classList.remove("hidden");
    return false;
  }
  errorEl.classList.add("hidden");
  return true;
}

function displayBillResult() {
  if (!activeBillResult) return;
  const meta = BILL_CAT_META[activeBillResult.category];

  document.getElementById("bill-empty-state").classList.add("hidden");
  document.getElementById("bill-result-container").classList.remove("hidden");

  const badgeEl = document.getElementById("bill-res-badge");
  badgeEl.textContent = meta.label;
  badgeEl.className = `text-[11px] font-bold px-2.5 py-1 rounded-full ${meta.badge}`;

  document.getElementById("bill-res-name").textContent = activeBillResult.name;
  document.getElementById("bill-res-due").textContent = activeBillResult.dueDate;
  document.getElementById("bill-res-id").textContent = activeBillResult.customerId;
  document.getElementById("bill-res-period").textContent = `${activeBillResult.address} • ${activeBillResult.period}`;
  document.getElementById("bill-res-base").textContent = formatRupiah(activeBillResult.amount);
  document.getElementById("bill-res-fine").textContent = formatRupiah(activeBillResult.fine || 0);
  document.getElementById("bill-res-total").textContent = formatRupiah(activeBillResult.total);

  paymentSelections.bill.method = null;
  renderPaymentBox("bill", "bill-payment-box", handleBillPay);
}

async function handleBillPay() {
  if (!activeBillResult) return;
  if (!paymentSelections.bill.method) {
    showToast("Pilih metode pembayaran terlebih dahulu!", "error");
    return;
  }
  if (appState.balance < activeBillResult.total) {
    showToast("Saldo simulasi tidak mencukupi. Silakan Top-Up saldo dulu!", "error");
    return;
  }

  await simulateLoading("Memproses pembayaran...", 1100);

  const catLabelMap = { pln: "PLN", pdam: "PDAM", internet: "Internet", seminar: "Seminar" };
  const tx = recordTransaction({
    category: catLabelMap[activeBillResult.category],
    title: `${BILL_CAT_META[activeBillResult.category].label} - ${activeBillResult.name}`,
    target: activeBillResult.customerId,
    amount: activeBillResult.total,
    methodLabel: getMethodLabel("bill"),
    details: [
      { label: "Nama Pelanggan", value: activeBillResult.name },
      { label: "ID Pelanggan", value: activeBillResult.customerId },
      { label: "Periode / Info", value: activeBillResult.period },
      { label: "Tagihan Pokok", value: formatRupiah(activeBillResult.amount) },
      { label: "Denda", value: formatRupiah(activeBillResult.fine || 0) }
    ]
  });

  showReceiptModal(tx);
  activeBillResult = null;
  document.getElementById("bill-result-container").classList.add("hidden");
  document.getElementById("bill-empty-state").classList.remove("hidden");
}

// ============================================================================
// FITUR 2: BIAYA KULIAH / CICILAN SPP (FITUR UNGGULAN)
// ============================================================================
function bindSppEvents() {
  const input = document.getElementById("spp-input");
  const errorEl = document.getElementById("spp-input-error");

  input.addEventListener("input", () => validateSppInput(input.value.trim(), errorEl));

  document.getElementById("spp-check-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const val = input.value.trim();
    if (!validateSppInput(val, errorEl)) return;

    await simulateLoading("Mengambil data tagihan kuliah...", 900);

    const record = sppMode === "nim" ? sppDatabase[val] : sppCodeDatabase[val];
    if (!record) {
      showToast(sppMode === "nim" ? "NIM tidak terdaftar dalam sistem!" : "Kode tagihan tidak ditemukan!", "error");
      document.getElementById("spp-result-container").classList.add("hidden");
      return;
    }

    activeSppRecord = { key: val, mode: sppMode, data: record };
    selectedSppIds.clear();
    renderSppTable();
    document.getElementById("spp-result-container").classList.remove("hidden");

    paymentSelections.spp.method = null;
    renderPaymentBox("spp", "spp-payment-box", handleSppPay);
    showToast("Data tagihan kuliah berhasil dimuat!", "success");
  });
}

function setSppMode(mode) {
  sppMode = mode;
  document.getElementById("spp-mode-nim").className = `px-4 py-2 rounded-xl text-xs font-bold transition ${mode === "nim" ? "bg-purple-500 text-white" : "text-slate-600 dark:text-slate-300"}`;
  document.getElementById("spp-mode-kode").className = `px-4 py-2 rounded-xl text-xs font-bold transition ${mode === "kode" ? "bg-purple-500 text-white" : "text-slate-600 dark:text-slate-300"}`;

  const label = document.getElementById("spp-input-label");
  const input = document.getElementById("spp-input");
  const btnText = document.getElementById("spp-btn-text");

  if (mode === "nim") {
    label.textContent = "Nomor Induk Mahasiswa (NIM - 12 Digit)";
    input.placeholder = "Contoh: 231011401081";
    btnText.textContent = "Lihat Tagihan Semester";
  } else {
    label.textContent = "Kode Tagihan Kuliah (15 Digit)";
    input.placeholder = "Contoh: 986248962486438";
    btnText.textContent = "Cek Kode Tagihan";
  }

  input.value = "";
  document.getElementById("spp-input-error").classList.add("hidden");
  document.getElementById("spp-result-container").classList.add("hidden");
  renderSppDummyChips();
}

function renderSppDummyChips() {
  const container = document.getElementById("spp-dummy-chips");
  const keys = sppMode === "nim" ? Object.keys(sppDatabase) : Object.keys(sppCodeDatabase);
  container.innerHTML = keys.map((k) => `
    <button type="button" onclick="fillSppInput('${k}')" class="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-purple-50 dark:bg-slate-800 hover:bg-purple-100 dark:hover:bg-slate-700 text-purple-700 dark:text-purple-200 transition">${k}</button>
  `).join("");
}

function fillSppInput(val) {
  document.getElementById("spp-input").value = val;
  document.getElementById("spp-input-error").classList.add("hidden");
}

function validateSppInput(val, errorEl) {
  if (!val) {
    errorEl.textContent = sppMode === "nim" ? "NIM wajib diisi." : "Kode tagihan wajib diisi.";
    errorEl.classList.remove("hidden");
    return false;
  }
  const regex = sppMode === "nim" ? /^\d{9,12}$/ : /^\d{10,18}$/;
  if (!regex.test(val)) {
    errorEl.textContent = sppMode === "nim" ? "Format NIM harus berupa 9–12 digit angka." : "Kode tagihan harus berupa 10–18 digit angka.";
    errorEl.classList.remove("hidden");
    return false;
  }
  errorEl.classList.add("hidden");
  return true;
}

function renderSppTable() {
  if (!activeSppRecord) return;
  const { key, mode, data } = activeSppRecord;

  document.getElementById("spp-student-name").textContent = data.name;
  document.getElementById("spp-student-info").textContent = mode === "nim" ? `NIM: ${key} • ${data.prodi}` : `Kode: ${key} • ${data.prodi}`;

  const tbody = document.getElementById("spp-table-body");
  tbody.innerHTML = data.installments.map((item, idx) => {
    const isPaid = item.status === "paid";
    const isChecked = selectedSppIds.has(item.id);

    return `
      <tr class="${isPaid ? "opacity-60 bg-slate-50/50 dark:bg-slate-800/30" : "hover:bg-purple-50/40 dark:hover:bg-slate-800/50"} transition">
        <td class="py-3 pr-2">
          <input type="checkbox" ${isPaid ? "disabled" : ""} ${isChecked ? "checked" : ""} onchange="toggleSppItem(${item.id})" class="w-4 h-4 accent-purple-500 rounded cursor-pointer disabled:cursor-not-allowed" aria-label="Pilih ${item.desc}" />
        </td>
        <td class="py-3 px-2 font-semibold">${idx + 1}</td>
        <td class="py-3 px-2 font-medium">${item.desc}</td>
        <td class="py-3 px-2 text-right font-bold whitespace-nowrap">${formatRupiah(item.amount)}</td>
        <td class="py-3 pl-2 text-center whitespace-nowrap">
          <span class="inline-block whitespace-nowrap text-[11px] font-bold px-2.5 py-1 rounded-full ${isPaid ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}">
            ${isPaid ? "Lunas" : "Belum Lunas"}
          </span>
        </td>
      </tr>
    `;
  }).join("");

  updateSppSummary();
}

function toggleSppItem(id) {
  if (selectedSppIds.has(id)) {
    selectedSppIds.delete(id);
  } else {
    selectedSppIds.add(id);
  }
  updateSppSummary();
}

function selectAllUnpaidSpp() {
  if (!activeSppRecord) return;
  const unpaid = activeSppRecord.data.installments.filter((i) => i.status === "unpaid");
  if (unpaid.length === 0) {
    showToast("Semua tagihan sudah lunas!", "info");
    return;
  }
  unpaid.forEach((i) => selectedSppIds.add(i.id));
  renderSppTable();
}

function updateSppSummary() {
  if (!activeSppRecord) return;
  const selectedItems = activeSppRecord.data.installments.filter((i) => selectedSppIds.has(i.id));
  const total = selectedItems.reduce((sum, i) => sum + i.amount, 0);

  document.getElementById("spp-selected-count").textContent = selectedItems.length;
  document.getElementById("spp-selected-total").textContent = formatRupiah(total);
}

async function handleSppPay() {
  if (!activeSppRecord) return;
  if (selectedSppIds.size === 0) {
    showToast("Centang minimal satu cicilan yang belum lunas!", "error");
    return;
  }
  if (!paymentSelections.spp.method) {
    showToast("Pilih metode pembayaran terlebih dahulu!", "error");
    return;
  }

  const selectedItems = activeSppRecord.data.installments.filter((i) => selectedSppIds.has(i.id));
  const total = selectedItems.reduce((sum, i) => sum + i.amount, 0);

  if (appState.balance < total) {
    showToast("Saldo simulasi tidak mencukupi. Silakan Top-Up saldo dulu!", "error");
    return;
  }

  await simulateLoading("Memproses pembayaran SPP...", 1150);

  // Tandai item sebagai Lunas
  selectedItems.forEach((item) => {
    item.status = "paid";
  });
  selectedSppIds.clear();

  const tx = recordTransaction({
    category: "SPP",
    title: `Biaya Kuliah (${selectedItems.length} Item) - ${activeSppRecord.data.name}`,
    target: activeSppRecord.key,
    amount: total,
    methodLabel: getMethodLabel("spp"),
    details: [
      { label: "Nama Mahasiswa", value: activeSppRecord.data.name },
      { label: activeSppRecord.mode === "nim" ? "NIM" : "Kode Tagihan", value: activeSppRecord.key },
      { label: "Item Dibayar", value: selectedItems.map((i) => i.desc).join(", ") }
    ]
  });

  renderSppTable();
  showReceiptModal(tx);
}

// ============================================================================
// FITUR 3: ISI PULSA & PAKET DATA
// ============================================================================
function bindPulsaEvents() {
  const phoneInput = document.getElementById("pulsa-phone");
  const errorEl = document.getElementById("pulsa-phone-error");

  phoneInput.addEventListener("input", () => {
    const val = phoneInput.value.replace(/\D/g, "");
    phoneInput.value = val;
    pulsaState.phone = val;

    validatePhoneInput(val, errorEl);
    autoDetectProvider(val);
    updatePulsaPreview();
  });

  const customInput = document.getElementById("pulsa-custom-nominal");
  customInput.addEventListener("input", () => {
    const val = parseInt(customInput.value, 10);
    if (!isNaN(val) && val >= 5000) {
      pulsaState.nominal = val;
      pulsaState.price = val + 1500;
      pulsaState.itemLabel = `Pulsa Custom ${formatRupiah(val)}`;
      document.querySelectorAll(".pulsa-nom-btn").forEach((b) => b.classList.remove("selected"));
      updatePulsaPreview();
    }
  });
}

function fillPhone(num) {
  const phoneInput = document.getElementById("pulsa-phone");
  phoneInput.value = num;
  phoneInput.dispatchEvent(new Event("input"));
}

function validatePhoneInput(val, errorEl) {
  if (!val) {
    errorEl.textContent = "Nomor HP wajib diisi.";
    errorEl.classList.remove("hidden");
    return false;
  }
  if (!/^08\d{8,11}$/.test(val)) {
    errorEl.textContent = "Nomor HP harus diawali '08' dan berjumlah 10–13 digit.";
    errorEl.classList.remove("hidden");
    return false;
  }
  errorEl.classList.add("hidden");
  return true;
}

function autoDetectProvider(phone) {
  const badge = document.getElementById("pulsa-detected-badge");
  if (phone.length < 4) {
    badge.classList.add("hidden");
    return;
  }
  const prefix = phone.slice(0, 4);
  const found = PROVIDERS.find((p) => p.prefixes.includes(prefix));
  if (found) {
    pulsaState.providerId = found.id;
    badge.textContent = `Terdeteksi: ${found.name}`;
    badge.classList.remove("hidden");
    renderPulsaProviders();
  } else {
    badge.classList.add("hidden");
  }
}

function renderPulsaProviders() {
  const grid = document.getElementById("provider-grid");
  grid.innerHTML = PROVIDERS.map((p) => `
    <button type="button" onclick="selectProvider('${p.id}')" class="selectable-card ${pulsaState.providerId === p.id ? "selected" : ""} rounded-2xl p-3 flex items-center gap-2.5 text-left">
      <span class="w-8 h-8 rounded-xl ${p.badgeClass} flex items-center justify-center font-extrabold text-xs shrink-0">${p.name.slice(0, 2).toUpperCase()}</span>
      <span class="text-xs font-bold truncate">${p.name}</span>
    </button>
  `).join("");
}

function selectProvider(id) {
  pulsaState.providerId = id;
  renderPulsaProviders();
  updatePulsaPreview();
}

function setPulsaTab(tab) {
  pulsaState.tab = tab;
  document.getElementById("tab-pulsa-reg").className = `px-4 py-2 rounded-xl text-xs font-bold transition ${tab === "pulsa" ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 dark:text-slate-300"}`;
  document.getElementById("tab-pulsa-data").className = `px-4 py-2 rounded-xl text-xs font-bold transition ${tab === "data" ? "bg-white dark:bg-slate-700 shadow-sm" : "text-slate-500 dark:text-slate-300"}`;

  document.getElementById("panel-pulsa-reg").classList.toggle("hidden", tab !== "pulsa");
  document.getElementById("panel-pulsa-data").classList.toggle("hidden", tab !== "data");

  if (tab === "data" && !pulsaState.packageId) {
    selectDataPackage(DATA_PACKAGES[0].id);
  } else if (tab === "pulsa") {
    selectPulsaNominal(25000, 26500);
  }
}

function renderPulsaNominals() {
  const grid = document.getElementById("pulsa-nominal-grid");
  grid.innerHTML = PULSA_NOMINALS.map((n) => `
    <button type="button" onclick="selectPulsaNominal(${n.nominal}, ${n.price})" class="pulsa-nom-btn selectable-card ${pulsaState.tab === "pulsa" && pulsaState.nominal === n.nominal ? "selected" : ""} rounded-2xl p-3.5 text-left">
      <p class="text-sm font-extrabold">${formatRupiah(n.nominal)}</p>
      <p class="text-[11px] text-slate-500 dark:text-slate-400">Harga: ${formatRupiah(n.price)}</p>
    </button>
  `).join("");
}

function selectPulsaNominal(nominal, price) {
  pulsaState.nominal = nominal;
  pulsaState.price = price;
  pulsaState.itemLabel = `Pulsa ${formatRupiah(nominal)}`;
  document.getElementById("pulsa-custom-nominal").value = "";
  renderPulsaNominals();
  updatePulsaPreview();
}

function renderDataPackages() {
  const grid = document.getElementById("panel-pulsa-data");
  grid.innerHTML = DATA_PACKAGES.map((pkg) => `
    <button type="button" onclick="selectDataPackage('${pkg.id}')" class="selectable-card ${pulsaState.packageId === pkg.id ? "selected" : ""} rounded-2xl p-4 text-left space-y-1">
      <div class="flex items-center justify-between gap-2">
        <p class="text-sm font-extrabold">${pkg.name}</p>
        <span class="text-xs font-extrabold text-pink-500">${formatRupiah(pkg.price)}</span>
      </div>
      <p class="text-[11px] text-slate-500 dark:text-slate-400">${pkg.desc}</p>
    </button>
  `).join("");
}

function selectDataPackage(pkgId) {
  const pkg = DATA_PACKAGES.find((p) => p.id === pkgId);
  if (!pkg) return;
  pulsaState.packageId = pkg.id;
  pulsaState.price = pkg.price;
  pulsaState.itemLabel = pkg.name;
  renderDataPackages();
  updatePulsaPreview();
}

function updatePulsaPreview() {
  const prov = PROVIDERS.find((p) => p.id === pulsaState.providerId);
  document.getElementById("prev-pulsa-phone").textContent = pulsaState.phone || "-";
  document.getElementById("prev-pulsa-provider").textContent = prov ? prov.name : "-";
  document.getElementById("prev-pulsa-item").textContent = pulsaState.itemLabel || "-";
  document.getElementById("prev-pulsa-price").textContent = formatRupiah(pulsaState.price);
}

async function handlePulsaPay() {
  const errorEl = document.getElementById("pulsa-phone-error");
  if (!validatePhoneInput(pulsaState.phone, errorEl)) {
    showToast("Periksa kembali nomor HP tujuan!", "error");
    return;
  }
  if (pulsaState.price <= 0) {
    showToast("Pilih nominal pulsa atau paket data!", "error");
    return;
  }
  if (!paymentSelections.pulsa.method) {
    showToast("Pilih metode pembayaran terlebih dahulu!", "error");
    return;
  }
  if (appState.balance < pulsaState.price) {
    showToast("Saldo simulasi tidak mencukupi. Silakan Top-Up saldo dulu!", "error");
    return;
  }

  await simulateLoading("Mengirim pulsa/paket data...", 1000);

  const prov = PROVIDERS.find((p) => p.id === pulsaState.providerId);
  const tx = recordTransaction({
    category: "Pulsa",
    title: `${prov.name} — ${pulsaState.itemLabel}`,
    target: pulsaState.phone,
    amount: pulsaState.price,
    methodLabel: getMethodLabel("pulsa"),
    details: [
      { label: "Nomor Tujuan", value: pulsaState.phone },
      { label: "Provider", value: prov.name },
      { label: "Produk", value: pulsaState.itemLabel }
    ]
  });

  showReceiptModal(tx);
}

// ============================================================================
// PENCATATAN TRANSAKSI & STRUK (PRINT + PDF)
// ============================================================================
function recordTransaction({ category, title, target, amount, methodLabel, details }) {
  appState.balance = Math.max(0, appState.balance - amount);
  const tx = {
    id: generateTxId("BK"),
    date: formatDateID(),
    category,
    title,
    target,
    amount,
    methodLabel,
    status: "Sukses",
    details
  };
  appState.transactions.unshift(tx);
  saveState();
  updateUserUI();
  return tx;
}

function openReceiptById(id) {
  const tx = appState.transactions.find((t) => t.id === id);
  if (tx) showReceiptModal(tx);
}

function showReceiptModal(tx) {
  activeReceiptTx = tx;
  const body = document.getElementById("receipt-body");
  body.innerHTML = `
    <div class="flex justify-between text-xs text-slate-500 dark:text-slate-400">
      <span>ID Transaksi</span>
      <span class="font-bold text-slate-800 dark:text-white">${tx.id}</span>
    </div>
    <div class="flex justify-between text-xs text-slate-500 dark:text-slate-400">
      <span>Waktu</span>
      <span class="font-semibold">${tx.date}</span>
    </div>
    <div class="flex justify-between text-xs text-slate-500 dark:text-slate-400">
      <span>Metode Bayar</span>
      <span class="font-semibold">${tx.methodLabel}</span>
    </div>
    <div class="border-t border-dashed border-slate-200 dark:border-slate-700 my-2 pt-2 space-y-1.5">
      ${(tx.details || []).map((d) => `
        <div class="flex justify-between gap-4 text-xs">
          <span class="text-slate-500 dark:text-slate-400 shrink-0">${d.label}</span>
          <span class="font-bold text-right">${d.value}</span>
        </div>
      `).join("")}
    </div>
    <div class="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 flex justify-between items-center font-extrabold text-sm">
      <span>Total Dibayar</span>
      <span class="text-emerald-600 dark:text-emerald-400 text-base">${formatRupiah(tx.amount)}</span>
    </div>
  `;

  document.getElementById("receipt-modal").classList.remove("hidden");
  showToast("Pembayaran berhasil! Struk siap dicetak/diunduh.", "success");
}

function closeReceiptModal() {
  document.getElementById("receipt-modal").classList.add("hidden");
}

function printReceipt() {
  window.print();
}

function downloadReceiptPDF() {
  if (!activeReceiptTx) return;
  if (!window.jspdf || !window.jspdf.jsPDF) {
    showToast("Library jsPDF belum termuat.", "error");
    return;
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ unit: "mm", format: "a5" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("BayarKita - Struk Pembayaran", 15, 20);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`ID Transaksi : ${activeReceiptTx.id}`, 15, 32);
  doc.text(`Tanggal      : ${activeReceiptTx.date}`, 15, 38);
  doc.text(`Kategori     : ${activeReceiptTx.category}`, 15, 44);
  doc.text(`Metode       : ${activeReceiptTx.methodLabel}`, 15, 50);
  doc.line(15, 55, 133, 55);

  let y = 63;
  (activeReceiptTx.details || []).forEach((d) => {
    const lines = doc.splitTextToSize(`${d.label}: ${d.value}`, 115);
    doc.text(lines, 15, y);
    y += lines.length * 6;
  });

  doc.line(15, y + 2, 133, y + 2);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.text(`TOTAL DIBAYAR: ${formatRupiah(activeReceiptTx.amount)}`, 15, y + 12);

  doc.setFont("helvetica", "italic");
  doc.setFontSize(9);
  doc.text("Terima kasih telah menggunakan BayarKita (Simulasi).", 15, y + 24);

  doc.save(`Struk-${activeReceiptTx.id}.pdf`);
  showToast("Struk PDF berhasil diunduh!", "success");
}

// ============================================================================
// FITUR 4: RIWAYAT TRANSAKSI & CHART.JS
// ============================================================================
function bindHistoryEvents() {
  document.getElementById("history-search").addEventListener("input", renderHistory);
  document.getElementById("history-filter-cat").addEventListener("change", renderHistory);
}

function renderHistory() {
  const query = document.getElementById("history-search").value.trim().toLowerCase();
  const cat = document.getElementById("history-filter-cat").value;

  const filtered = appState.transactions.filter((tx) => {
    const matchCat = cat === "all" || tx.category === cat;
    const matchQuery = !query || tx.id.toLowerCase().includes(query) || tx.title.toLowerCase().includes(query) || tx.target.toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  document.getElementById("hist-count").textContent = filtered.length;
  document.getElementById("hist-sum").textContent = formatRupiah(filtered.reduce((s, t) => s + t.amount, 0));

  const tbody = document.getElementById("history-table-body");
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" class="py-8 text-center text-xs text-slate-400">Tidak ada transaksi yang cocok.</td></tr>`;
  } else {
    tbody.innerHTML = filtered.map((tx) => `
      <tr class="hover:bg-purple-50/40 dark:hover:bg-slate-800/50 transition">
        <td class="py-3 px-2 font-bold text-xs">${tx.id}</td>
        <td class="py-3 px-2 text-xs text-slate-500 dark:text-slate-400">${tx.date}</td>
        <td class="py-3 px-2"><span class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200">${tx.category}</span></td>
        <td class="py-3 px-2 font-medium text-xs max-w-[220px] truncate">${tx.title}</td>
        <td class="py-3 px-2 text-xs">${tx.methodLabel}</td>
        <td class="py-3 px-2 text-right font-extrabold text-xs">${formatRupiah(tx.amount)}</td>
        <td class="py-3 px-2 text-center">
          <button onclick="openReceiptById('${tx.id}')" class="px-2.5 py-1 rounded-lg bg-sky-100 hover:bg-sky-200 text-sky-800 text-xs font-bold transition">Struk</button>
        </td>
      </tr>
    `).join("");
  }

  renderSpendingChart();
}

function renderSpendingChart() {
  const canvas = document.getElementById("spending-chart");
  const emptyMsg = document.getElementById("chart-empty-msg");
  if (!canvas || typeof Chart === "undefined") return;

  if (spendingChartInstance) {
    spendingChartInstance.destroy();
    spendingChartInstance = null;
  }

  if (appState.transactions.length === 0) {
    canvas.classList.add("hidden");
    emptyMsg.classList.remove("hidden");
    return;
  }

  canvas.classList.remove("hidden");
  emptyMsg.classList.add("hidden");

  const totalsByCat = {};
  appState.transactions.forEach((tx) => {
    totalsByCat[tx.category] = (totalsByCat[tx.category] || 0) + tx.amount;
  });

  const isDark = document.documentElement.classList.contains("dark");
  spendingChartInstance = new Chart(canvas, {
    type: "doughnut",
    data: {
      labels: Object.keys(totalsByCat),
      datasets: [{
        data: Object.values(totalsByCat),
        backgroundColor: ["#a8e6cf", "#bde0fe", "#d4c1ec", "#ffd3b6", "#ffaaa5", "#fff3b0"],
        borderWidth: 2,
        borderColor: isDark ? "#222232" : "#ffffff"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: "bottom",
          labels: { color: isDark ? "#e5e7eb" : "#334155", font: { size: 11, weight: "bold" } }
        }
      }
    }
  });
}

function confirmClearHistory() {
  if (appState.transactions.length === 0) {
    showToast("Riwayat transaksi sudah kosong.", "info");
    return;
  }
  if (confirm("Yakin ingin menghapus semua riwayat transaksi?")) {
    appState.transactions = [];
    saveState();
    renderHistory();
    renderDashboard();
    showToast("Riwayat transaksi berhasil dihapus.", "success");
  }
}

// ============================================================================
// FITUR 5: PROFIL, TOP-UP SALDO & BANTUAN FAQ
// ============================================================================
function openTopUpModal() {
  document.getElementById("topup-modal").classList.remove("hidden");
}

function closeTopUpModal() {
  document.getElementById("topup-modal").classList.add("hidden");
}

function processTopUp(amount) {
  appState.balance += amount;
  saveState();
  updateUserUI();
  closeTopUpModal();
  showToast(`Top-Up ${formatRupiah(amount)} berhasil!`, "success");
}

function bindProfileEvents() {
  document.getElementById("profile-form").addEventListener("submit", (e) => {
    e.preventDefault();
    appState.user.name = document.getElementById("prof-name").value.trim() || "Fikri Rahmatulloh";
    appState.user.nim = document.getElementById("prof-nim").value.trim() || "231011401081";
    appState.user.email = document.getElementById("prof-email").value.trim() || "fikri@bayarkita.id";
    saveState();
    updateUserUI();
    showToast("Profil berhasil diperbarui!", "success");
  });
}

function fillProfileForm() {
  document.getElementById("prof-name").value = appState.user.name;
  document.getElementById("prof-nim").value = appState.user.nim;
  document.getElementById("prof-email").value = appState.user.email;
}

function resetDemoData() {
  if (confirm("Reset saldo, riwayat, dan status cicilan SPP ke kondisi awal demo?")) {
    localStorage.removeItem(STORAGE_KEYS.STATE);
    localStorage.removeItem(STORAGE_KEYS.SPP);
    localStorage.removeItem(STORAGE_KEYS.SPP_CODE);
    location.reload();
  }
}

function renderFaq() {
  const container = document.getElementById("faq-container");
  if (!container) return;
  container.innerHTML = FAQ_LIST.map((item, idx) => `
    <div class="rounded-2xl border border-purple-100 dark:border-slate-700 overflow-hidden">
      <button type="button" onclick="toggleFaq(${idx})" class="w-full flex items-center justify-between p-4 text-left font-bold text-sm bg-slate-50/70 dark:bg-slate-800/50 hover:bg-purple-50/70 dark:hover:bg-slate-800 transition">
        <span>${item.q}</span>
        <i id="faq-icon-${idx}" class="fa-solid fa-chevron-down text-xs transition-transform"></i>
      </button>
      <div id="faq-ans-${idx}" class="hidden p-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 bg-white dark:bg-[#222232] leading-relaxed">
        ${item.a}
      </div>
    </div>
  `).join("");
}

function toggleFaq(idx) {
  const ans = document.getElementById(`faq-ans-${idx}`);
  const icon = document.getElementById(`faq-icon-${idx}`);
  const isHidden = ans.classList.contains("hidden");
  ans.classList.toggle("hidden", !isHidden);
  icon.style.transform = isHidden ? "rotate(180deg)" : "rotate(0deg)";
}
