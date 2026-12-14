/**
 * Utilitas tanggal & validasi aturan hari kerja (Senin - Jumat)
 * sesuai kontrak OpenAPI Ketring Kantor.
 */

export function formatDateISO(dateObj) {
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTomorrowISO() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  // Jika besok Sabtu/Minggu, geser ke Senin berikutnya agar valid sebagai hari kerja
  while (d.getDay() === 0 || d.getDay() === 6) {
    d.setDate(d.getDate() + 1);
  }
  return formatDateISO(d);
}

/**
 * Mengembalikan tanggal Senin (YYYY-MM-DD) dari minggu berjalan atau minggu depan
 * jika hari ini sudah lewat Jumat.
 */
export function getDefaultWeekStartISO() {
  const today = new Date();
  const day = today.getDay(); // 0 = Minggu, 1 = Senin, ..., 6 = Sabtu
  const diffToMonday = day === 0 ? 1 : day === 6 ? 2 : 1 - day;
  const monday = new Date(today);
  monday.setDate(today.getDate() + diffToMonday);
  return formatDateISO(monday);
}

/**
 * Menghasilkan daftar 5 hari kerja (Senin - Jumat) dari weekStart (YYYY-MM-DD)
 */
export function getWeekWorkdays(weekStartISO) {
  if (!weekStartISO) return [];
  const [y, m, d] = weekStartISO.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  // Pastikan mulai dari Senin
  const day = start.getDay();
  const diff = day === 0 ? 1 : 1 - day;
  start.setDate(start.getDate() + diff);

  const dayNames = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const result = [];
  for (let i = 0; i < 5; i++) {
    const cur = new Date(start);
    cur.setDate(start.getDate() + i);
    result.push({
      date: formatDateISO(cur),
      dayName: dayNames[cur.getDay()],
      label: `${dayNames[cur.getDay()]}, ${cur.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })}`,
    });
  }
  return result;
}

export function isWeekday(dateISO) {
  if (!dateISO) return false;
  const [y, m, d] = dateISO.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  const day = dt.getDay();
  return day >= 1 && day <= 5;
}

export function isFutureOrTomorrow(dateISO) {
  if (!dateISO) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = dateISO.split('-').map(Number);
  const target = new Date(y, m - 1, d);
  return target > today;
}

export function formatTanggalID(dateISO) {
  if (!dateISO) return '-';
  const parts = dateISO.split('-');
  if (parts.length !== 3) return dateISO;
  const [y, m, d] = parts.map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatRupiah(amount) {
  const num = Number(amount || 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
}
