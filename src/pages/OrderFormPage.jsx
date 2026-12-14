import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CalendarPlus,
  Sparkles,
  Plus,
  Trash2,
  MapPin,
  Building2,
  CreditCard,
  Clock,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { gatewayApi } from '../api/client';
import {
  getDefaultWeekStartISO,
  getWeekWorkdays,
  getTomorrowISO,
  isWeekday,
  isFutureOrTomorrow,
  formatRupiah,
  formatTanggalID,
} from '../utils/dateUtils';
import AlertBanner from '../components/AlertBanner';

const TIME_SLOTS = ['11:30-12:00', '12:00-12:30', '12:30-13:00'];

const PAYMENT_METHODS = [
  {
    id: 'qris',
    label: 'QRIS (Simulasi Sukses)',
    desc: 'Pembayaran instan QRIS terverifikasi otomatis oleh layanan Payment.',
  },
  {
    id: 'virtual_account',
    label: 'Virtual Account Bank (Simulasi Sukses)',
    desc: 'Transfer VA otomatis terkonfirmasi oleh backend.',
  },
  {
    id: 'credit_card',
    label: 'Kartu Kredit Korporat (Simulasi Sukses)',
    desc: 'Otorisasi kartu kredit korporat via simulator backend.',
  },
  {
    id: 'simulate_fail',
    label: 'Simulasi Pembayaran Gagal (Uji Kompensasi Saga)',
    desc: 'Menguji mekanisme rollback/kompensasi kuota stok pada Saga Orchestrator (HTTP 402).',
  },
];

export default function OrderFormPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedMenuId = Number(searchParams.get('menu_id')) || '';

  const [menus, setMenus] = useState([]);
  const [loadingMenus, setLoadingMenus] = useState(true);

  const [weekStart, setWeekStart] = useState(getDefaultWeekStartISO());
  const [companyName, setCompanyName] = useState('PT Malioboro Digital Nusantara');
  const [deliveryAddress, setDeliveryAddress] = useState(
    'Jl. Jenderal Sudirman No. 45, Gondokusuman, Kota Yogyakarta'
  );
  const [paymentMethod, setPaymentMethod] = useState('qris');
  const [vegetarianOnly, setVegetarianOnly] = useState(false);

  const [lines, setLines] = useState([
    {
      date: getTomorrowISO(),
      menu_id: preselectedMenuId || 1,
      qty: 1,
      time_slot: '12:00-12:30',
    },
  ]);

  const [submitting, setSubmitting] = useState(false);
  const [suggesting, setSuggesting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let active = true;
    gatewayApi
      .getMenus()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.menus || res?.items || [];
        setMenus(list);
        if (!preselectedMenuId && list.length > 0) {
          setLines((prev) =>
            prev.map((l, idx) => (idx === 0 ? { ...l, menu_id: list[0].id } : l))
          );
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Gagal memuat daftar menu.');
      })
      .finally(() => {
        if (active) setLoadingMenus(false);
      });
    return () => {
      active = false;
    };
  }, [preselectedMenuId]);

  const menuMap = useMemo(() => {
    const m = {};
    menus.forEach((item) => {
      m[item.id] = item;
    });
    return m;
  }, [menus]);

  const workdays = useMemo(() => getWeekWorkdays(weekStart), [weekStart]);

  const totalAmount = useMemo(() => {
    return lines.reduce((acc, line) => {
      const m = menuMap[Number(line.menu_id)];
      const price = Number(m?.price || 0);
      return acc + price * Number(line.qty || 0);
    }, 0);
  }, [lines, menuMap]);

  // Isi otomatis paket 5 hari Senin-Jumat dari endpoint saran AI/statistik backend
  const handleAutoSuggest = async () => {
    setSuggesting(true);
    setError('');
    setSuccessMsg('');
    try {
      const res = await gatewayApi.suggestWeeklyPlan({
        weekStart,
        vegetarian: vegetarianOnly,
      });
      const plan = res?.plan || res?.days || res?.items || [];
      if (!Array.isArray(plan) || plan.length === 0) {
        throw new Error('Tidak ada saran paket yang dikembalikan untuk minggu tersebut.');
      }

      const validLines = plan
        .filter((p) => p.date && isFutureOrTomorrow(p.date) && isWeekday(p.date))
        .slice(0, 5)
        .map((p) => ({
          date: p.date,
          menu_id: Number(p.menu_id || p.menu?.id || (menus[0]?.id ?? 1)),
          qty: 1,
          time_slot: '12:00-12:30',
        }));

      if (validLines.length === 0) {
        setError(
          'Semua tanggal pada minggu yang dipilih sudah terlewat atau hari ini. Silakan majukan Awal Minggu ke Senin pekan depan.'
        );
      } else {
        setLines(validLines);
        setSuccessMsg(
          `Berhasil menyusun ${validLines.length} jadwal hari kerja dari rekomendasi backend.`
        );
      }
    } catch (err) {
      setError(err.message || 'Gagal mengambil saran rencana mingguan.');
    } finally {
      setSuggesting(false);
    }
  };

  // Isi cepat seluruh hari kerja yang masih valid (minimal H+1) pada minggu terpilih
  const handleFillFullWeek = () => {
    const futureDays = workdays.filter((w) => isFutureOrTomorrow(w.date));
    if (futureDays.length === 0) {
      setError(
        'Seluruh hari kerja pada minggu tersebut sudah lewat/hari ini (pemesanan wajib minimal H-1 / esok hari). Pilih Senin pekan berikutnya.'
      );
      return;
    }
    setError('');
    setLines(
      futureDays.map((w, i) => ({
        date: w.date,
        menu_id: menus[i % Math.max(menus.length, 1)]?.id || 1,
        qty: 1,
        time_slot: '12:00-12:30',
      }))
    );
  };

  const addLine = () => {
    if (lines.length >= 5) {
      setError('Maksimal 5 baris hari kerja per satu transaksi paket mingguan.');
      return;
    }
    const usedDates = new Set(lines.map((l) => l.date));
    const nextWorkday =
      workdays.find((w) => !usedDates.has(w.date) && isFutureOrTomorrow(w.date))?.date ||
      getTomorrowISO();

    setLines([
      ...lines,
      {
        date: nextWorkday,
        menu_id: menus[0]?.id || 1,
        qty: 1,
        time_slot: '12:00-12:30',
      },
    ]);
  };

  const removeLine = (index) => {
    if (lines.length <= 1) return;
    setLines(lines.filter((_, idx) => idx !== index));
  };

  const updateLine = (index, field, value) => {
    setLines((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const validateBeforeSubmit = () => {
    if (!deliveryAddress.trim()) {
      return 'Alamat pengantaran kantor wajib diisi.';
    }
    if (lines.length < 1 || lines.length > 5) {
      return 'Pesanan harus terdiri dari 1 hingga 5 hari kerja.';
    }

    const seenDates = new Set();
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i];
      if (!l.date) {
        return `Baris ke-${i + 1}: Tanggal pengantaran wajib dipilih.`;
      }
      if (!isWeekday(l.date)) {
        return `Baris ke-${i + 1} (${l.date}): Pengantaran hanya tersedia pada hari kerja Senin–Jumat.`;
      }
      if (!isFutureOrTomorrow(l.date)) {
        return `Baris ke-${i + 1} (${l.date}): Pemesanan wajib dilakukan minimal H-1 (besok atau tanggal mendatang).`;
      }
      if (seenDates.has(l.date)) {
        return `Tanggal ${l.date} tercatat ganda. Satu tanggal hanya boleh memiliki satu item pesanan dalam paket ini.`;
      }
      seenDates.add(l.date);

      const qtyNum = Number(l.qty);
      if (!Number.isInteger(qtyNum) || qtyNum < 1 || qtyNum > 10) {
        return `Baris ke-${i + 1}: Jumlah porsi harus antara 1 hingga 10 porsi.`;
      }
      if (!TIME_SLOTS.includes(l.time_slot)) {
        return `Baris ke-${i + 1}: Slot pengantaran tidak valid.`;
      }
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const validationError = validateBeforeSubmit();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    const idempotencyKey = `ui-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const payload = {
      company_name: companyName.trim() || undefined,
      delivery_address: deliveryAddress.trim(),
      payment_method: paymentMethod,
      lines: lines.map((l) => ({
        date: l.date,
        menu_id: Number(l.menu_id),
        qty: Number(l.qty),
        time_slot: l.time_slot,
      })),
    };

    try {
      const created = await gatewayApi.createOrder(payload, idempotencyKey);
      const orderId = created?.id || created?.order_id || created?.order?.id;
      setSuccessMsg(
        `Pesanan berhasil dikonfirmasi (CONFIRMED)! ID Pesanan: ${orderId || '-'}. Mengarahkan ke detail pesanan...`
      );
      setTimeout(() => {
        if (orderId) {
          navigate(`/karyawan/pesanan/${orderId}`);
        } else {
          navigate('/karyawan/pesanan');
        }
      }, 1100);
    } catch (err) {
      if (err.status === 402) {
        setError(
          'Pembayaran Gagal (HTTP 402): Simulasi pembayaran ditolak oleh Payment Service. Saga Orchestrator telah mengompensasi (mengembalikan) kuota stok menu Anda.'
        );
      } else if (err.status === 409) {
        setError(
          `Kuota Stok Tidak Mencukupi (HTTP 409): ${err.message}. Silakan kurangi jumlah porsi atau ganti menu/tanggal lain.`
        );
      } else if (err.status === 422) {
        setError(`Validasi Aturan Backend Gagal (HTTP 422): ${err.message}`);
      } else {
        setError(err.message || 'Gagal memproses pesanan.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm">
        <span className="text-xs font-bold uppercase tracking-wider text-keraton-700">
          Orkestrasi Saga Pemesanan
        </span>
        <h1 className="font-jogja mt-1 text-2xl font-bold text-keraton-950 sm:text-3xl">
          Pesan Paket Ketring Senin–Jumat
        </h1>
        <p className="mt-1 text-sm text-keraton-700">
          Susun jadwal makan siang kantor untuk 1 sampai 5 hari kerja (minimal pemesanan H-1,
          maksimal 10 porsi per hari).
        </p>
      </div>

      {/* Asisten Rencana Mingguan */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-keraton-300/60 bg-keraton-900 p-5 text-sogan-50 shadow-sm lg:flex-row lg:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-emas-400">
            <Sparkles className="h-4 w-4" />
            <span className="text-xs font-bold uppercase tracking-wider">
              Bantuan Penyusunan Jadwal Cepat
            </span>
          </div>
          <p className="text-sm text-keraton-100">
            Pilih Senin awal pekan, lalu gunakan rekomendasi otomatis dari backend atau isi penuh 5
            hari kerja.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <label className="block text-[11px] text-keraton-200">Awal Minggu (Senin)</label>
            <input
              type="date"
              value={weekStart}
              onChange={(e) => setWeekStart(e.target.value)}
              className="mt-0.5 rounded-lg border border-keraton-600 bg-keraton-800 px-3 py-1.5 text-xs font-semibold text-white outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-keraton-700 bg-keraton-800/70 px-3 py-2 text-xs">
            <input
              type="checkbox"
              checked={vegetarianOnly}
              onChange={(e) => setVegetarianOnly(e.target.checked)}
              className="rounded accent-emas-500"
            />
            <span>Preferensi Vegetarian</span>
          </label>

          <button
            type="button"
            onClick={handleAutoSuggest}
            disabled={suggesting || loadingMenus}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emas-500 px-4 py-2.5 text-xs font-bold text-keraton-950 transition hover:bg-emas-400 disabled:opacity-60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{suggesting ? 'Menyusun...' : 'Saran Paket AI'}</span>
          </button>

          <button
            type="button"
            onClick={handleFillFullWeek}
            disabled={loadingMenus}
            className="rounded-xl border border-keraton-400/50 bg-keraton-800 px-3.5 py-2.5 text-xs font-semibold text-white transition hover:bg-keraton-700"
          >
            Isi 5 Hari Kerja
          </button>
        </div>
      </div>

      {error && <AlertBanner type="error" title="Perhatian" message={error} onClose={() => setError('')} />}
      {successMsg && <AlertBanner type="success" title="Pesanan Terkonfirmasi" message={successMsg} />}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-12">
        {/* Kolom Kiri: Daftar Baris Hari Kerja */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-jogja text-lg font-bold text-keraton-900">
                Rincian Menu & Hari Pengantaran ({lines.length}/5 Hari)
              </h2>
              {lines.length < 5 && (
                <button
                  type="button"
                  onClick={addLine}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-keraton-300 bg-keraton-50 px-3 py-1.5 text-xs font-semibold text-keraton-800 transition hover:bg-keraton-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah Hari</span>
                </button>
              )}
            </div>

            <div className="space-y-4">
              {lines.map((line, idx) => {
                const selectedMenu = menuMap[Number(line.menu_id)];
                const subtotal = Number(selectedMenu?.price || 0) * Number(line.qty || 0);
                const dateValidWeekday = isWeekday(line.date);
                const dateValidFuture = isFutureOrTomorrow(line.date);

                return (
                  <div
                    key={idx}
                    className="rounded-xl border border-keraton-200/90 bg-sogan-50/60 p-4 transition hover:border-keraton-400"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-keraton-800">
                        <CalendarPlus className="h-4 w-4 text-keraton-700" />
                        <span>Hari Kerja #{idx + 1}</span>
                        {line.date && (
                          <span className="font-normal text-keraton-600">
                            ({formatTanggalID(line.date)})
                          </span>
                        )}
                      </span>

                      {lines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLine(idx)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Hapus</span>
                        </button>
                      )}
                    </div>

                    <div className="grid gap-3 sm:grid-cols-12">
                      {/* Tanggal */}
                      <div className="sm:col-span-4">
                        <label className="mb-1 block text-[11px] font-semibold text-keraton-800">
                          Tanggal (Senin–Jumat, Min. H-1)
                        </label>
                        <input
                          type="date"
                          value={line.date}
                          onChange={(e) => updateLine(idx, 'date', e.target.value)}
                          className={`w-full rounded-lg border px-3 py-2 text-xs font-medium outline-none ${
                            !dateValidWeekday || !dateValidFuture
                              ? 'border-red-400 bg-red-50 text-red-900'
                              : 'border-keraton-200 bg-white text-keraton-950 focus:border-keraton-600'
                          }`}
                        />
                        {!dateValidWeekday && (
                          <p className="mt-1 text-[10px] font-semibold text-red-600">
                            Bukan hari kerja (Sabtu/Minggu)
                          </p>
                        )}
                        {dateValidWeekday && !dateValidFuture && (
                          <p className="mt-1 text-[10px] font-semibold text-red-600">
                            Wajib minimal besok (H-1)
                          </p>
                        )}
                      </div>

                      {/* Pilihan Menu */}
                      <div className="sm:col-span-5">
                        <label className="mb-1 block text-[11px] font-semibold text-keraton-800">
                          Pilih Menu Ketring
                        </label>
                        <select
                          value={line.menu_id}
                          onChange={(e) => updateLine(idx, 'menu_id', Number(e.target.value))}
                          className="w-full rounded-lg border border-keraton-200 bg-white px-3 py-2 text-xs font-medium text-keraton-950 outline-none focus:border-keraton-600"
                        >
                          {menus.map((m) => (
                            <option key={m.id} value={m.id}>
                              #{m.id} {m.name} — {formatRupiah(m.price)}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Jumlah Porsi */}
                      <div className="sm:col-span-3">
                        <label className="mb-1 block text-[11px] font-semibold text-keraton-800">
                          Porsi (1–10)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={line.qty}
                          onChange={(e) => updateLine(idx, 'qty', e.target.value)}
                          className="w-full rounded-lg border border-keraton-200 bg-white px-3 py-2 text-xs font-semibold text-keraton-950 outline-none focus:border-keraton-600"
                        />
                      </div>

                      {/* Slot Pengantaran */}
                      <div className="sm:col-span-7">
                        <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-keraton-800">
                          <Clock className="h-3 w-3 text-keraton-600" />
                          <span>Slot Waktu Pengantaran</span>
                        </label>
                        <div className="grid grid-cols-3 gap-1.5">
                          {TIME_SLOTS.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => updateLine(idx, 'time_slot', slot)}
                              className={`rounded-lg border py-1.5 text-[11px] font-semibold transition ${
                                line.time_slot === slot
                                  ? 'border-keraton-700 bg-keraton-700 text-white'
                                  : 'border-keraton-200 bg-white text-keraton-800 hover:bg-keraton-50'
                              }`}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Subtotal baris */}
                      <div className="flex items-end justify-end sm:col-span-5">
                        <div className="text-right">
                          <span className="block text-[10px] text-keraton-600">Subtotal Hari Ini</span>
                          <span className="text-sm font-bold text-keraton-900">
                            {formatRupiah(subtotal)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Alamat Kantor & Simulasi Pembayaran */}
        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm">
            <h2 className="font-jogja text-lg font-bold text-keraton-900">
              Lokasi Pengantaran & Pembayaran
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-keraton-800">
                  <Building2 className="h-3.5 w-3.5 text-keraton-700" />
                  <span>Nama Perusahaan / Instansi (Opsional)</span>
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Nama kantor Anda"
                  className="w-full rounded-xl border border-keraton-200 bg-sogan-50 px-3.5 py-2 text-sm outline-none focus:border-keraton-600 focus:bg-white"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-keraton-800">
                  <MapPin className="h-3.5 w-3.5 text-keraton-700" />
                  <span>Alamat Pengantaran Lengkap *</span>
                </label>
                <textarea
                  rows={3}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Masukkan jalan, lantai/ruangan, dan patokan di Yogyakarta"
                  className="w-full rounded-xl border border-keraton-200 bg-sogan-50 px-3.5 py-2 text-sm outline-none focus:border-keraton-600 focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-keraton-800">
                  <CreditCard className="h-3.5 w-3.5 text-keraton-700" />
                  <span>Metode Simulasi Pembayaran (Backend) *</span>
                </label>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map((pm) => {
                    const isFailSim = pm.id === 'simulate_fail';
                    const active = paymentMethod === pm.id;
                    return (
                      <label
                        key={pm.id}
                        className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 text-xs transition ${
                          active
                            ? isFailSim
                              ? 'border-amber-500 bg-amber-50'
                              : 'border-keraton-700 bg-keraton-50'
                            : 'border-keraton-200 bg-white hover:bg-sogan-50'
                        }`}
                      >
                        <input
                          type="radio"
                          name="payment_method"
                          value={pm.id}
                          checked={active}
                          onChange={() => setPaymentMethod(pm.id)}
                          className="mt-0.5 accent-keraton-700"
                        />
                        <div>
                          <p
                            className={`font-bold ${
                              isFailSim ? 'text-amber-900' : 'text-keraton-950'
                            }`}
                          >
                            {pm.label}
                          </p>
                          <p className="mt-0.5 text-[11px] text-keraton-700">{pm.desc}</p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Ringkasan Total & Submit */}
            <div className="mt-6 border-t border-keraton-200 pt-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-keraton-700">Total Hari Kerja</span>
                <span className="font-semibold text-keraton-950">{lines.length} Hari</span>
              </div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-sm font-bold text-keraton-900">Estimasi Total Tagihan</span>
                <span className="font-jogja text-xl font-bold text-keraton-800">
                  {formatRupiah(totalAmount)}
                </span>
              </div>

              <button
                type="submit"
                disabled={submitting || loadingMenus}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-keraton-700 px-5 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-keraton-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <span>Menjalankan Saga Pemesanan...</span>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emas-400" />
                    <span>Konfirmasi & Bayar Paket</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
