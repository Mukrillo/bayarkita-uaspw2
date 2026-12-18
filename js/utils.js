/**
 * ============================================================================
 * utils.js - Fungsi Utilitas (Format Rupiah, Tanggal, Toast, Loading, PDF)
 * ============================================================================
 */

/**
 * Format angka ke format mata uang Rupiah (contoh: Rp 245.000)
 */
function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return "Rp " + num.toLocaleString("id-ID");
}

/**
 * Format tanggal saat ini dalam bahasa Indonesia
 */
function formatDateID(date = new Date()) {
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

/**
 * Generate ID transaksi unik
 */
function generateTxId(prefix = "BK") {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return `${prefix}-${Date.now().toString().slice(-5)}-${rand}`;
}

/**
 * Generate nomor Virtual Account simulasi berdasarkan kode bank
 */
function generateVANumber(bankPrefix) {
  const rand = Math.floor(1000000000 + Math.random() * 9000000000);
  return `${bankPrefix}${rand}`;
}

/**
 * Tampilkan notifikasi toast (success, error, info)
 */
function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const styles = {
    success: "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/90 dark:border-emerald-800 dark:text-emerald-200",
    error: "bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/90 dark:border-rose-800 dark:text-rose-200",
    info: "bg-sky-50 border-sky-200 text-sky-800 dark:bg-sky-950/90 dark:border-sky-800 dark:text-sky-200"
  };

  const icons = {
    success: "fa-circle-check text-emerald-500",
    error: "fa-circle-exclamation text-rose-500",
    info: "fa-circle-info text-sky-500"
  };

  const toast = document.createElement("div");
  toast.className = `toast-enter pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-lg text-xs sm:text-sm font-semibold ${styles[type] || styles.info}`;
  toast.innerHTML = `
    <i class="fa-solid ${icons[type] || icons.info} text-base shrink-0"></i>
    <span class="flex-1">${message}</span>
    <button class="opacity-60 hover:opacity-100 ml-2" aria-label="Tutup notifikasi"><i class="fa-solid fa-xmark"></i></button>
  `;

  toast.querySelector("button").addEventListener("click", () => toast.remove());
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.25s ease";
    setTimeout(() => toast.remove(), 250);
  }, 3600);
}

/**
 * Simulasi loading state (800-1500ms)
 */
function simulateLoading(text = "Memproses...", delayMs = 950) {
  const modal = document.getElementById("loading-modal");
  const label = document.getElementById("loading-text");
  if (label) label.textContent = text;
  if (modal) modal.classList.remove("hidden");

  return new Promise((resolve) => {
    setTimeout(() => {
      if (modal) modal.classList.add("hidden");
      resolve();
    }, delayMs);
  });
}

/**
 * Ambil inisial nama (maks 2 huruf) untuk avatar
 */
function getInitials(name = "BK") {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
