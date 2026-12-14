import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Calendar,
  Sparkles,
  Bell,
  Utensils,
  ArrowRight,
  RefreshCw,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import { gatewayApi } from '../api/client';
import { getDefaultWeekStartISO, formatTanggalID, formatRupiah } from '../utils/dateUtils';
import AlertBanner from '../components/AlertBanner';

export default function EmployeeDashboard({ auth }) {
  const [weekStart, setWeekStart] = useState(getDefaultWeekStartISO());
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async (selectedWeek) => {
    setLoading(true);
    setError('');
    try {
      const data = await gatewayApi.getDashboard(selectedWeek);
      setDashboard(data);
    } catch (err) {
      setError(err.message || 'Gagal memuat dashboard karyawan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard(weekStart);
  }, [weekStart]);

  const scheduleItems = Array.isArray(dashboard?.schedule)
    ? dashboard.schedule
    : dashboard?.schedule?.days || [];
  const recommendations = Array.isArray(dashboard?.recommendations)
    ? dashboard.recommendations
    : dashboard?.recommendations?.items || [];
  const notifications = Array.isArray(dashboard?.notifications)
    ? dashboard.notifications
    : dashboard?.notifications?.items || [];
  const degraded = dashboard?.degraded || [];

  return (
    <div className="space-y-6">
      {/* Banner Sambutan Bernuansa Jogja */}
      <section className="relative overflow-hidden rounded-2xl border border-keraton-700/20 bg-keraton-900 p-6 text-sogan-50 shadow-md sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <span className="inline-block rounded-full border border-emas-400/40 bg-keraton-800 px-3 py-1 text-xs font-semibold text-emas-400">
              Sugeng Rawuh, {auth?.username}
            </span>
            <h1 className="font-jogja mt-3 text-2xl font-bold text-white sm:text-3xl">
              Ringkasan Ketring Mingguan Anda
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-keraton-100">
              Pantau jadwal pengantaran makan siang Senin–Jumat, saran menu khas dapur Jogja, serta
              notifikasi status pesanan Anda dalam satu tampilan terpadu.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/karyawan/pesan"
              className="inline-flex items-center gap-2 rounded-xl bg-emas-500 px-5 py-3 text-sm font-bold text-keraton-950 shadow-md transition hover:bg-emas-400"
            >
              <span>Pesan Paket Senin–Jumat</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/karyawan/katalog"
              className="inline-flex items-center gap-2 rounded-xl border border-keraton-400/40 bg-keraton-800/80 px-4 py-3 text-sm font-semibold text-white transition hover:bg-keraton-700"
            >
              <span>Lihat 12 Menu</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Filter Pekan & Muat Ulang */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-keraton-200 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-3">
          <Calendar className="h-5 w-5 text-keraton-700" />
          <div>
            <label htmlFor="weekStartInput" className="block text-xs font-semibold text-keraton-700">
              Awal Minggu Kerja (Senin)
            </label>
            <input
              id="weekStartInput"
              type="date"
              value={weekStart}
              onChange={(e) => setWeekStart(e.target.value)}
              className="mt-0.5 rounded-lg border border-keraton-200 bg-sogan-50 px-3 py-1.5 text-sm font-medium text-keraton-900 outline-none focus:border-keraton-600"
            />
          </div>
        </div>

        <button
          onClick={() => loadDashboard(weekStart)}
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border border-keraton-300 bg-keraton-50 px-3.5 py-2 text-xs font-semibold text-keraton-800 transition hover:bg-keraton-100 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Segarkan Data</span>
        </button>
      </div>

      {error && <AlertBanner type="error" title="Terjadi Kesalahan" message={error} />}

      {degraded.length > 0 && (
        <AlertBanner
          type="warning"
          title="Mode Degradasi Parsial Terdeteksi"
          message={`Sebagian layanan hilir sedang tidak merespons: ${degraded.join(', ')}. Data lain tetap ditampilkan.`}
        />
      )}

      {loading ? (
        <div className="grid gap-6 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-2xl border border-keraton-100 bg-white p-6" />
          ))}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Kolom Jadwal Pengantaran 5 Hari */}
          <div className="space-y-4 lg:col-span-7">
            <div className="rounded-2xl border border-keraton-200/80 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="rounded-lg bg-keraton-100 p-2 text-keraton-700">
                    <Clock className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-jogja text-lg font-bold text-keraton-900">
                      Jadwal Pengantaran Senin–Jumat
                    </h2>
                    <p className="text-xs text-keraton-600">
                      Sumber: Komposit <code className="text-[11px]">GET /api/v1/dashboard</code>
                    </p>
                  </div>
                </div>
                <Link
                  to="/karyawan/pesanan"
                  className="text-xs font-semibold text-keraton-700 hover:underline"
                >
                  Semua Pesanan →
                </Link>
              </div>

              {scheduleItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-keraton-200 bg-sogan-50/70 p-6 text-center">
                  <p className="text-sm font-medium text-keraton-800">
                    Belum ada jadwal pengantaran untuk pekan ini.
                  </p>
                  <p className="mt-1 text-xs text-keraton-600">
                    Silakan pilih menu favorit Anda pada halaman Pemesanan Paket Senin–Jumat.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {scheduleItems.map((item, idx) => (
                    <div
                      key={item.date || idx}
                      className="flex flex-col justify-between gap-2 rounded-xl border border-keraton-100 bg-sogan-50/60 p-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-keraton-700">
                          {formatTanggalID(item.date)}
                        </p>
                        <p className="mt-0.5 text-sm font-semibold text-keraton-950">
                          {item.menu_name || (item.items && item.items.length > 0 ? item.items.map((x) => `${x.menu_name} (${x.qty}x)`).join(', ') : 'Belum ada pesanan pada hari ini')}
                        </p>
                        {item.time_slot && (
                          <p className="mt-0.5 text-xs text-keraton-600">
                            Slot Pengantaran: <strong>{item.time_slot}</strong>
                          </p>
                        )}
                      </div>
                      <div>
                        <span
                          className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                            item.status === 'CONFIRMED' || item.menu_name || (item.items && item.items.length > 0)
                              ? 'bg-keraton-100 text-keraton-800'
                              : 'bg-gray-100 text-gray-600'
                          }`}
                        >
                          {item.status || (item.menu_name || (item.items && item.items.length > 0) ? 'TERJADWAL' : 'KOSONG')}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Kolom Kanan: Rekomendasi Menu & Notifikasi */}
          <div className="space-y-6 lg:col-span-5">
            {/* Rekomendasi Menu */}
            <div className="rounded-2xl border border-keraton-200/80 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2.5">
                <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-jogja text-lg font-bold text-keraton-900">
                    Rekomendasi Sajian Untukmu
                  </h2>
                  <p className="text-xs text-keraton-600">Pilihan dari layanan rekomendasi</p>
                </div>
              </div>

              {recommendations.length === 0 ? (
                <p className="text-xs text-keraton-600">
                  Belum ada data rekomendasi spesifik. Jelajahi seluruh 12 menu di katalog.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {recommendations.slice(0, 4).map((rec, idx) => (
                    <div
                      key={rec.menu_id || rec.id || idx}
                      className="flex items-center justify-between rounded-xl border border-keraton-100 bg-keraton-50/50 px-3.5 py-2.5"
                    >
                      <div className="flex items-center gap-2.5">
                        <Utensils className="h-4 w-4 text-keraton-700" />
                        <div>
                          <p className="text-sm font-semibold text-keraton-900">
                            {rec.name || rec.menu_name || `Menu #${rec.menu_id}`}
                          </p>
                          {rec.reason && (
                            <p className="text-[11px] text-keraton-600">{rec.reason}</p>
                          )}
                        </div>
                      </div>
                      {rec.price && (
                        <span className="text-xs font-bold text-keraton-800">
                          {formatRupiah(rec.price)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notifikasi Terbaru */}
            <div className="rounded-2xl border border-keraton-200/80 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2.5">
                <div className="rounded-lg bg-keraton-100 p-2 text-keraton-700">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-jogja text-lg font-bold text-keraton-900">
                    Notifikasi Pesanan
                  </h2>
                  <p className="text-xs text-keraton-600">Pembaruan status Saga & pengantaran</p>
                </div>
              </div>

              {notifications.length === 0 ? (
                <p className="text-xs text-keraton-600">Belum ada notifikasi baru.</p>
              ) : (
                <div className="max-h-60 space-y-2.5 overflow-y-auto pr-1">
                  {notifications.slice(0, 5).map((notif, idx) => (
                    <div
                      key={notif.id || idx}
                      className="rounded-xl border border-sogan-200 bg-sogan-50 p-3 text-xs"
                    >
                      <p className="font-semibold text-keraton-900">
                        {notif.title || notif.event_type || 'Info Pesanan'}
                      </p>
                      <p className="mt-0.5 text-keraton-700">
                        {notif.message || JSON.stringify(notif)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
