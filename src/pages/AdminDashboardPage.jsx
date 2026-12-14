import React, { useEffect, useState } from 'react';
import {
  ChefHat,
  Calendar,
  RefreshCw,
  Utensils,
  Users,
  CreditCard,
  Activity,
  PackageCheck,
} from 'lucide-react';
import { gatewayApi } from '../api/client';
import { getTomorrowISO, formatTanggalID, formatRupiah, isWeekday } from '../utils/dateUtils';
import AlertBanner from '../components/AlertBanner';

export default function AdminDashboardPage({ auth }) {
  const [selectedDate, setSelectedDate] = useState(getTomorrowISO());
  const [kitchenData, setKitchenData] = useState(null);
  const [availability, setAvailability] = useState([]);
  const [menus, setMenus] = useState([]);
  const [readiness, setReadiness] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAdminData = async (dateStr) => {
    setLoading(true);
    setError('');
    try {
      const [kitchenRes, menusRes, readyRes] = await Promise.all([
        gatewayApi.getAdminKitchen(dateStr),
        gatewayApi.getMenus().catch(() => []),
        gatewayApi.ready().catch(() => null),
      ]);

      setKitchenData(kitchenRes);
      const menuList = Array.isArray(menusRes) ? menusRes : menusRes?.menus || menusRes?.items || [];
      setMenus(menuList);
      setReadiness(readyRes);

      if (isWeekday(dateStr)) {
        const availRes = await gatewayApi.getAvailability(dateStr).catch(() => []);
        const availList = Array.isArray(availRes)
          ? availRes
          : availRes?.availability || availRes?.items || [];
        setAvailability(availList);
      } else {
        setAvailability([]);
      }
    } catch (err) {
      if (err.status === 403) {
        setError('Akses Ditolak (HTTP 403): Akun Anda tidak memiliki hak akses Admin / UMKM.');
      } else {
        setError(err.message || 'Gagal memuat rekap produksi dapur UMKM.');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData(selectedDate);
  }, [selectedDate]);

  // Normalisasi struktur respons GET /api/v1/admin/kitchen
  const productionSummary =
    kitchenData?.by_menu ||
    kitchenData?.production ||
    kitchenData?.menu_summary ||
    kitchenData?.items ||
    [];
  const ordersList =
    kitchenData?.orders || kitchenData?.deliveries || kitchenData?.order_list || [];
  const totalPortions =
    kitchenData?.total_portions ??
    productionSummary.reduce((acc, it) => acc + Number(it.total_qty || it.qty || it.portions || 0), 0);
  const totalRevenue =
    kitchenData?.total_revenue ??
    ordersList.reduce((acc, o) => acc + Number(o.total_amount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Admin UMKM Khas Jogja */}
      <section className="rounded-2xl border border-keraton-700/20 bg-keraton-900 p-6 text-sogan-50 shadow-md sm:p-8">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emas-400/40 bg-keraton-800 px-3 py-1 text-xs font-semibold text-emas-400">
              <ChefHat className="h-3.5 w-3.5" />
              <span>PORTAL MITRA DAPUR UMKM YOGYAKARTA</span>
            </span>
            <h1 className="font-jogja mt-3 text-2xl font-bold text-white sm:text-3xl">
              Dashboard Produksi Harian & Rekap Pesanan
            </h1>
            <p className="mt-1 text-sm text-keraton-100">
              Pemantauan kebutuhan masak dapur, rincian pengantaran per slot waktu, serta sisa kuota
              menu harian (<code className="text-xs text-emas-400">GET /api/v1/admin/kitchen</code>).
            </p>
          </div>

          {/* Kontrol Tanggal Produksi */}
          <div className="flex flex-wrap items-center gap-3 rounded-xl border border-keraton-700 bg-keraton-800/80 p-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-emas-400">
                Tanggal Produksi Dapur
              </label>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="mt-1 rounded-lg border border-keraton-600 bg-keraton-950 px-3 py-1.5 text-sm font-semibold text-white outline-none"
              />
            </div>
            <button
              onClick={() => loadAdminData(selectedDate)}
              disabled={loading}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emas-500 px-3.5 py-2 text-xs font-bold text-keraton-950 transition hover:bg-emas-400 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Muat Ulang</span>
            </button>
          </div>
        </div>
      </section>

      {error && <AlertBanner type="error" title="Kendala Akses Data" message={error} />}

      {/* Kartu Ringkasan KPI */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-keraton-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-keraton-600">Tanggal Produksi</span>
            <Calendar className="h-4 w-4 text-keraton-700" />
          </div>
          <p className="font-jogja mt-2 text-lg font-bold text-keraton-950">
            {formatTanggalID(selectedDate)}
          </p>
        </div>

        <div className="rounded-2xl border border-keraton-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-keraton-600">Total Porsi Dimasak</span>
            <Utensils className="h-4 w-4 text-keraton-700" />
          </div>
          <p className="font-jogja mt-2 text-2xl font-bold text-keraton-900">
            {totalPortions} <span className="font-sans text-sm font-normal text-keraton-600">Porsi</span>
          </p>
        </div>

        <div className="rounded-2xl border border-keraton-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-keraton-600">Jumlah Pesanan Aktif</span>
            <Users className="h-4 w-4 text-keraton-700" />
          </div>
          <p className="font-jogja mt-2 text-2xl font-bold text-keraton-900">
            {ordersList.length}{' '}
            <span className="font-sans text-sm font-normal text-keraton-600">Transaksi</span>
          </p>
        </div>

        <div className="rounded-2xl border border-keraton-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-keraton-600">Nilai Transaksi Tercatat</span>
            <CreditCard className="h-4 w-4 text-keraton-700" />
          </div>
          <p className="font-jogja mt-2 text-xl font-bold text-keraton-900">
            {formatRupiah(totalRevenue)}
          </p>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl border border-keraton-100 bg-white" />
          <div className="h-72 animate-pulse rounded-2xl border border-keraton-100 bg-white" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Rekap Produksi Harian per Menu */}
          <div className="rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm lg:col-span-6">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="rounded-lg bg-keraton-100 p-2 text-keraton-700">
                <ChefHat className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-jogja text-lg font-bold text-keraton-900">
                  Rekap Produksi Dapur per Menu
                </h2>
                <p className="text-xs text-keraton-600">
                  Akumulasi porsi yang harus disiapkan dapur pada {selectedDate}
                </p>
              </div>
            </div>

            {productionSummary.length === 0 ? (
              <div className="rounded-xl border border-dashed border-keraton-200 bg-sogan-50 p-6 text-center text-sm text-keraton-700">
                Belum ada jadwal produksi menu pada tanggal {selectedDate}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-keraton-200 text-xs uppercase text-keraton-700">
                      <th className="py-2.5 pr-3">Menu</th>
                      <th className="py-2.5 px-3 text-right">Total Porsi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-keraton-100">
                    {productionSummary.map((item, idx) => (
                      <tr key={item.menu_id || idx} className="hover:bg-sogan-50/70">
                        <td className="py-3 pr-3 font-semibold text-keraton-950">
                          {item.menu_name || item.name || `Menu #${item.menu_id}`}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <span className="rounded-full bg-keraton-100 px-3 py-1 text-xs font-bold text-keraton-900">
                            {item.total_qty ?? item.qty ?? item.portions ?? 0} porsi
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Sisa Stok / Kuota Harian Katalog */}
          <div className="rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm lg:col-span-6">
            <div className="mb-4 flex items-center gap-2.5">
              <div className="rounded-lg bg-amber-100 p-2 text-amber-700">
                <PackageCheck className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-jogja text-lg font-bold text-keraton-900">
                  Status Kuota & Stok Menu ({selectedDate})
                </h2>
                <p className="text-xs text-keraton-600">
                  Sumber: <code className="text-[11px]">GET /api/v1/availability</code> &{' '}
                  <code className="text-[11px]">/api/v1/menus</code>
                </p>
              </div>
            </div>

            {!isWeekday(selectedDate) ? (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                Tanggal yang dipilih adalah akhir pekan (Sabtu/Minggu). Kuota harian hanya aktif
                pada hari kerja Senin–Jumat.
              </div>
            ) : (
              <div className="max-h-80 overflow-y-auto pr-1">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-white">
                    <tr className="border-b border-keraton-200 uppercase text-keraton-700">
                      <th className="py-2 pr-2">Menu</th>
                      <th className="py-2 px-2 text-right">Harga</th>
                      <th className="py-2 pl-2 text-right">Sisa Kuota</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-keraton-100">
                    {(availability.length > 0 ? availability : menus).map((row, idx) => {
                      const id = row.menu_id ?? row.id;
                      const matchedMenu = menus.find((m) => m.id === id) || row;
                      const rem =
                        row.remaining ?? row.available ?? row.quota ?? row.daily_quota ?? '-';
                      return (
                        <tr key={id || idx} className="hover:bg-sogan-50/60">
                          <td className="py-2.5 pr-2 font-semibold text-keraton-950">
                            #{id} {matchedMenu.name || row.menu_name}
                          </td>
                          <td className="py-2.5 px-2 text-right text-keraton-700">
                            {matchedMenu.price ? formatRupiah(matchedMenu.price) : '-'}
                          </td>
                          <td className="py-2.5 pl-2 text-right">
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-bold ${
                                Number(rem) === 0
                                  ? 'bg-red-100 text-red-800'
                                  : 'bg-keraton-100 text-keraton-800'
                              }`}
                            >
                              {rem} porsi
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Daftar Pesanan & Pengantaran Harian */}
          <div className="rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm lg:col-span-12">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-jogja text-lg font-bold text-keraton-900">
                  Daftar Pesanan & Jadwal Pengantaran ({selectedDate})
                </h2>
                <p className="text-xs text-keraton-600">
                  Rincian pesanan terkonfirmasi beserta alamat tujuan, slot waktu, dan status
                  pembayaran.
                </p>
              </div>
            </div>

            {ordersList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-keraton-200 bg-sogan-50 p-8 text-center text-sm text-keraton-700">
                Tidak ada pesanan masuk untuk tanggal pengantaran {selectedDate}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-keraton-200 uppercase text-keraton-700">
                      <th className="py-3 pr-3">ID Pesanan</th>
                      <th className="py-3 px-3">Pemesan / Kantor</th>
                      <th className="py-3 px-3">Menu & Porsi</th>
                      <th className="py-3 px-3">Slot & Alamat</th>
                      <th className="py-3 px-3">Pembayaran</th>
                      <th className="py-3 pl-3 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-keraton-100">
                    {ordersList.map((ord, idx) => (
                      <tr key={ord.order_id || ord.id || idx} className="hover:bg-sogan-50/70">
                        <td className="py-3 pr-3 font-mono font-bold text-keraton-950">
                          {ord.order_id || ord.id}
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-bold text-keraton-900">
                            {ord.username || ord.user_id || '-'}
                          </p>
                          <p className="text-keraton-600">{ord.company_name || '-'}</p>
                        </td>
                        <td className="py-3 px-3 font-medium text-keraton-950">
                          {ord.menu_name
                            ? `${ord.menu_name} (${ord.qty}x)`
                            : Array.isArray(ord.lines)
                            ? ord.lines.map((l) => `${l.menu_name || l.menu_id} (${l.qty}x)`).join(', ')
                            : '-'}
                        </td>
                        <td className="py-3 px-3">
                          <span className="inline-block rounded bg-keraton-100 px-2 py-0.5 font-semibold text-keraton-800">
                            {ord.time_slot || '-'}
                          </span>
                          <p className="mt-1 text-keraton-700">{ord.delivery_address || '-'}</p>
                        </td>
                        <td className="py-3 px-3 uppercase text-keraton-800">
                          {ord.payment_method || '-'}
                          {ord.total_amount ? ` • ${formatRupiah(ord.total_amount)}` : ''}
                        </td>
                        <td className="py-3 pl-3 text-right">
                          <span className="rounded-full bg-keraton-100 px-2.5 py-1 font-bold text-keraton-800">
                            {ord.status || 'CONFIRMED'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Status Kesehatan Microservices (/ready) */}
          {readiness && (
            <div className="rounded-2xl border border-keraton-200 bg-white p-5 shadow-sm lg:col-span-12">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-bold text-keraton-900">
                  <Activity className="h-4 w-4 text-keraton-700" />
                  <span>Status Kesiapan Microservices Hilir (GET /ready)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {Object.entries(readiness.services || readiness.dependencies || readiness).map(
                    ([svcName, svcVal]) => {
                      if (typeof svcVal === 'string' || typeof svcVal === 'boolean') {
                        const healthy =
                          svcVal === true ||
                          String(svcVal).toLowerCase() === 'ok' ||
                          String(svcVal).toLowerCase() === 'healthy' ||
                          String(svcVal).toLowerCase() === 'ready';
                        return (
                          <span
                            key={svcName}
                            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                              healthy
                                ? 'bg-keraton-100 text-keraton-800'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {svcName}: {String(svcVal)}
                          </span>
                        );
                      }
                      return null;
                    }
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
