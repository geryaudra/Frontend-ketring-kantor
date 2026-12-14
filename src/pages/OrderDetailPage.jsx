import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  Building2,
  CreditCard,
  GitBranch,
  AlertTriangle,
} from 'lucide-react';
import { gatewayApi } from '../api/client';
import { formatTanggalID, formatRupiah } from '../utils/dateUtils';
import AlertBanner from '../components/AlertBanner';

export default function OrderDetailPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadDetail = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await gatewayApi.getOrderDetail(orderId);
      setOrder(res?.order || res);
    } catch (err) {
      setError(err.message || 'Gagal memuat detail pesanan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDetail();
  }, [orderId]);

  const handleCancelOrder = async () => {
    if (
      !window.confirm(
        'Apakah Anda yakin ingin membatalkan pesanan ini? Pembatalan hanya berlaku maksimal H-1 sebelum tanggal pengantaran terdekat.'
      )
    ) {
      return;
    }

    setCancelling(true);
    setError('');
    setSuccessMsg('');
    try {
      await gatewayApi.cancelOrder(orderId);
      setSuccessMsg('Pesanan berhasil dibatalkan dan kuota stok telah dikembalikan.');
      await loadDetail();
    } catch (err) {
      setError(
        err.status === 409
          ? `Tidak Dapat Dibatalkan (HTTP 409): ${err.message}`
          : err.message || 'Gagal membatalkan pesanan.'
      );
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-40 animate-pulse rounded-2xl border border-keraton-100 bg-white" />
        <div className="h-64 animate-pulse rounded-2xl border border-keraton-100 bg-white" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="space-y-4">
        <Link
          to="/karyawan/pesanan"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-keraton-800 hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Riwayat Pesanan</span>
        </Link>
        <AlertBanner type="error" message={error || 'Data pesanan tidak ditemukan.'} />
      </div>
    );
  }

  const lines = Array.isArray(order.lines) ? order.lines : [];
  const sagaSteps =
    order.saga_steps || order.saga_log || order.saga_history || order.steps || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Link
          to="/karyawan/pesanan"
          className="inline-flex items-center gap-1.5 rounded-xl border border-keraton-200 bg-white px-4 py-2 text-xs font-semibold text-keraton-800 shadow-sm hover:bg-keraton-50"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Kembali ke Riwayat Pesanan</span>
        </Link>

        {String(order.status).toUpperCase() === 'CONFIRMED' && (
          <button
            onClick={handleCancelOrder}
            disabled={cancelling}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-xs font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
          >
            <XCircle className="h-4 w-4" />
            <span>{cancelling ? 'Memproses Pembatalan...' : 'Batalkan Pesanan (Maks. H-1)'}</span>
          </button>
        )}
      </div>

      {error && <AlertBanner type="error" title="Informasi" message={error} onClose={() => setError('')} />}
      {successMsg && <AlertBanner type="success" title="Berhasil" message={successMsg} />}

      {/* Kartu Ringkasan Pesanan */}
      <div className="rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-keraton-100 pb-5 sm:flex-row sm:items-center">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-keraton-600">
              Detail Transaksi Ketring
            </span>
            <h1 className="font-mono mt-1 text-xl font-bold text-keraton-950 sm:text-2xl">
              {order.id}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3.5 py-1 text-xs font-bold ${
                String(order.status).toUpperCase() === 'CONFIRMED'
                  ? 'bg-keraton-100 text-keraton-800'
                  : String(order.status).toUpperCase() === 'CANCELLED'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              STATUS: {order.status}
            </span>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl bg-sogan-50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-keraton-700">
              <Building2 className="h-3.5 w-3.5" />
              <span>Instansi / Kantor</span>
            </div>
            <p className="mt-1 text-sm font-bold text-keraton-950">
              {order.company_name || '-'}
            </p>
          </div>

          <div className="rounded-xl bg-sogan-50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-keraton-700">
              <MapPin className="h-3.5 w-3.5" />
              <span>Alamat Pengantaran</span>
            </div>
            <p className="mt-1 text-sm font-medium text-keraton-950">
              {order.delivery_address || '-'}
            </p>
          </div>

          <div className="rounded-xl bg-sogan-50 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-keraton-700">
              <CreditCard className="h-3.5 w-3.5" />
              <span>Simulasi Pembayaran</span>
            </div>
            <p className="mt-1 text-sm font-bold uppercase text-keraton-950">
              {order.payment_method || '-'}
            </p>
            {order.payment_id && (
              <p className="mt-0.5 font-mono text-[11px] text-keraton-600">
                Ref: {order.payment_id}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-keraton-900 p-3.5 text-white">
            <span className="text-xs font-semibold text-emas-400">Total Tagihan</span>
            <p className="font-jogja mt-1 text-xl font-bold">
              {formatRupiah(order.total_amount)}
            </p>
          </div>
        </div>
      </div>

      {/* Rincian Jadwal per Hari */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="font-jogja text-lg font-bold text-keraton-900">
            Rincian Pengantaran Harian
          </h2>
          <div className="mt-4 space-y-3">
            {lines.map((line, idx) => (
              <div
                key={line.id || idx}
                className="flex flex-col justify-between gap-2 rounded-xl border border-keraton-100 bg-sogan-50/70 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-xs font-bold text-keraton-700">
                    {formatTanggalID(line.date)}
                  </p>
                  <p className="mt-0.5 text-sm font-bold text-keraton-950">
                    {line.menu_name || `Menu #${line.menu_id}`}
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-keraton-600">
                    <Clock className="h-3.5 w-3.5" />
                    <span>Slot: {line.time_slot}</span>
                    <span>•</span>
                    <span>Jumlah: {line.qty} porsi</span>
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  {line.unit_price && (
                    <span className="block text-[11px] text-keraton-600">
                      @ {formatRupiah(line.unit_price)}
                    </span>
                  )}
                  <span className="text-sm font-bold text-keraton-900">
                    {formatRupiah(
                      line.subtotal || (line.unit_price ? line.unit_price * line.qty : 0)
                    )}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Jejak Saga Orchestration */}
        <div className="rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm lg:col-span-5">
          <div className="flex items-center gap-2">
            <GitBranch className="h-5 w-5 text-keraton-700" />
            <h2 className="font-jogja text-lg font-bold text-keraton-900">
              Jejak Saga Orchestration
            </h2>
          </div>
          <p className="mt-1 text-xs text-keraton-600">
            Catatan koordinasi transaksi lintas layanan (Order → Catalog → Payment → Outbox).
          </p>

          {Array.isArray(sagaSteps) && sagaSteps.length > 0 ? (
            <ol className="mt-4 space-y-3 border-l-2 border-keraton-300 pl-4">
              {sagaSteps.map((step, idx) => (
                <li key={idx} className="relative text-xs">
                  <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-keraton-700 ring-4 ring-white" />
                  <p className="font-bold text-keraton-950">
                    {typeof step === 'string' ? step : step.step || step.name || `Langkah ${idx + 1}`}
                  </p>
                  {typeof step === 'object' && (
                    <p className="mt-0.5 text-keraton-700">
                      Status: <strong>{step.status || 'OK'}</strong>
                      {step.detail ? ` — ${step.detail}` : ''}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-4 rounded-xl border border-keraton-100 bg-keraton-50/70 p-4 text-xs text-keraton-800">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4 text-keraton-700" />
                <span>Status Akhir Transaksi: {order.status}</span>
              </div>
              <p className="mt-1.5 text-keraton-700">
                Transaksi diproses melalui pola Saga terorkestrasi pada Order Service.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
