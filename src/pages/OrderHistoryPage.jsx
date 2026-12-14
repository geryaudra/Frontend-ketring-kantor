import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  Eye,
  RefreshCw,
  CalendarPlus,
  CreditCard,
  MapPin,
} from 'lucide-react';
import { gatewayApi } from '../api/client';
import { formatRupiah } from '../utils/dateUtils';
import AlertBanner from '../components/AlertBanner';

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await gatewayApi.getMyOrders();
      const list = Array.isArray(res) ? res : res?.orders || res?.items || [];
      setOrders(list);
    } catch (err) {
      setError(err.message || 'Gagal memuat riwayat pesanan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusBadge = (status) => {
    const st = String(status || '').toUpperCase();
    if (st === 'CONFIRMED') {
      return 'bg-keraton-100 text-keraton-800 border-keraton-300';
    }
    if (st === 'CANCELLED') {
      return 'bg-red-100 text-red-800 border-red-300';
    }
    if (st === 'FAILED' || st === 'COMPENSATED') {
      return 'bg-amber-100 text-amber-900 border-amber-300';
    }
    return 'bg-gray-100 text-gray-800 border-gray-300';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-keraton-700">
            Arsip Transaksi Karyawan
          </span>
          <h1 className="font-jogja mt-1 text-2xl font-bold text-keraton-950 sm:text-3xl">
            Riwayat Pesanan Ketring Saya
          </h1>
          <p className="mt-1 text-sm text-keraton-700">
            Klik detail untuk meninjau jejak Saga Orchestration, rincian menu per hari, atau
            pembatalan maksimal H-1.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchOrders}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-keraton-300 bg-keraton-50 px-4 py-2.5 text-xs font-semibold text-keraton-800 transition hover:bg-keraton-100"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Segarkan</span>
          </button>
          <Link
            to="/karyawan/pesan"
            className="inline-flex items-center gap-1.5 rounded-xl bg-keraton-700 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-keraton-800"
          >
            <CalendarPlus className="h-4 w-4 text-emas-400" />
            <span>Pesan Baru</span>
          </Link>
        </div>
      </div>

      {error && <AlertBanner type="error" message={error} />}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl border border-keraton-100 bg-white" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-keraton-200 bg-white p-12 text-center shadow-sm">
          <ClipboardList className="mx-auto h-12 w-12 text-keraton-400" />
          <h2 className="font-jogja mt-3 text-xl font-bold text-keraton-900">
            Belum Ada Riwayat Pesanan
          </h2>
          <p className="mt-1 text-sm text-keraton-600">
            Anda belum pernah membuat pesanan paket ketring kantor.
          </p>
          <Link
            to="/karyawan/pesan"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-keraton-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-keraton-800"
          >
            <span>Buat Pesanan Pertama</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const linesCount = Array.isArray(order.lines) ? order.lines.length : order.total_days || '-';
            return (
              <div
                key={order.id}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-keraton-200 bg-white p-5 shadow-sm transition hover:border-keraton-400 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="font-mono text-sm font-bold text-keraton-950">
                      {order.id}
                    </span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-bold ${getStatusBadge(
                        order.status
                      )}`}
                    >
                      {order.status}
                    </span>
                    <span className="rounded-md bg-sogan-100 px-2 py-0.5 text-xs font-medium text-sogan-800">
                      {linesCount} Hari Kerja
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-keraton-700">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-keraton-600" />
                      {order.delivery_address || '-'}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <CreditCard className="h-3.5 w-3.5 text-keraton-600" />
                      Metode: <strong className="uppercase">{order.payment_method || '-'}</strong>
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-keraton-100 pt-3 sm:justify-end sm:border-0 sm:pt-0">
                  <div className="text-left sm:text-right">
                    <span className="block text-[11px] text-keraton-600">Total Pembayaran</span>
                    <span className="font-jogja text-lg font-bold text-keraton-900">
                      {formatRupiah(order.total_amount)}
                    </span>
                  </div>

                  <Link
                    to={`/karyawan/pesanan/${order.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-keraton-800 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-keraton-700"
                  >
                    <Eye className="h-4 w-4 text-emas-400" />
                    <span>Detail & Saga</span>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
