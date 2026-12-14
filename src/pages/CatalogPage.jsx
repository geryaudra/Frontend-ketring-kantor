import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  UtensilsCrossed,
  Search,
  Calendar,
  Tag,
  CheckCircle2,
  XCircle,
  ShoppingBag,
} from 'lucide-react';
import { gatewayApi } from '../api/client';
import { getTomorrowISO, formatRupiah, isWeekday } from '../utils/dateUtils';
import AlertBanner from '../components/AlertBanner';

export default function CatalogPage() {
  const [menus, setMenus] = useState([]);
  const [availabilityMap, setAvailabilityMap] = useState({});
  const [selectedDate, setSelectedDate] = useState(getTomorrowISO());
  const [selectedTag, setSelectedTag] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingQuota, setLoadingQuota] = useState(false);
  const [error, setError] = useState('');

  // Muat daftar 12 menu dari backend
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    gatewayApi
      .getMenus(selectedTag)
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.menus || res?.items || [];
        setMenus(list);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Gagal memuat katalog menu.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [selectedTag]);

  // Muat sisa kuota pada tanggal hari kerja terpilih
  useEffect(() => {
    if (!selectedDate || !isWeekday(selectedDate)) {
      setAvailabilityMap({});
      return;
    }
    let active = true;
    setLoadingQuota(true);
    gatewayApi
      .getAvailability(selectedDate)
      .then((res) => {
        if (!active) return;
        const items = Array.isArray(res) ? res : res?.availability || res?.items || [];
        const map = {};
        items.forEach((it) => {
          const id = it.menu_id ?? it.id;
          map[id] = it.remaining ?? it.available ?? it.quota ?? it.stock ?? 0;
        });
        setAvailabilityMap(map);
      })
      .catch(() => {
        if (active) setAvailabilityMap({});
      })
      .finally(() => {
        if (active) setLoadingQuota(false);
      });

    return () => {
      active = false;
    };
  }, [selectedDate]);

  // Kumpulkan seluruh tag unik dari menu
  const allTags = useMemo(() => {
    const tagSet = new Set();
    menus.forEach((m) => {
      const tags = Array.isArray(m.tags)
        ? m.tags
        : typeof m.tags === 'string'
        ? m.tags.split(',').map((t) => t.trim())
        : [];
      tags.filter(Boolean).forEach((t) => tagSet.add(t));
    });
    return Array.from(tagSet);
  }, [menus]);

  const filteredMenus = useMemo(() => {
    if (!searchQuery.trim()) return menus;
    const q = searchQuery.toLowerCase();
    return menus.filter(
      (m) =>
        (m.name || '').toLowerCase().includes(q) ||
        (m.description || '').toLowerCase().includes(q)
    );
  }, [menus, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-keraton-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-keraton-700">
            Katalog Sajian Harian
          </span>
          <h1 className="font-jogja mt-1 text-2xl font-bold text-keraton-950 sm:text-3xl">
            Daftar 12 Menu Ketring Kantor
          </h1>
          <p className="mt-1 text-sm text-keraton-700">
            Pilihan hidangan rumahan dan khas Nusantara yang disiapkan segar setiap hari kerja.
          </p>
        </div>

        <Link
          to="/karyawan/pesan"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-keraton-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-keraton-800"
        >
          <ShoppingBag className="h-4 w-4 text-emas-400" />
          <span>Mulai Pesan Paket</span>
        </Link>
      </div>

      {/* Filter & Cek Kuota Tanggal */}
      <div className="grid gap-4 rounded-2xl border border-keraton-200 bg-white p-4 shadow-sm md:grid-cols-12">
        <div className="md:col-span-5">
          <label className="mb-1 block text-xs font-semibold text-keraton-800">
            Cari Nama / Deskripsi Menu
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-keraton-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Contoh: Gudeg, Ayam, Mangut, Empal..."
              className="w-full rounded-xl border border-keraton-200 bg-sogan-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-keraton-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="md:col-span-3">
          <label className="mb-1 block text-xs font-semibold text-keraton-800">
            Filter Kategori / Tag
          </label>
          <div className="relative">
            <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-keraton-500" />
            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className="w-full rounded-xl border border-keraton-200 bg-sogan-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-keraton-600 focus:bg-white"
            >
              <option value="">Semua Kategori Menu</option>
              {allTags.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="md:col-span-4">
          <label className="mb-1 block text-xs font-semibold text-keraton-800">
            Cek Sisa Kuota Harian (Senin–Jumat)
          </label>
          <div className="relative">
            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-keraton-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full rounded-xl border border-keraton-200 bg-sogan-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-keraton-600 focus:bg-white"
            />
          </div>
          {!isWeekday(selectedDate) && (
            <p className="mt-1 text-[11px] font-medium text-amber-700">
              Pilih hari kerja Senin–Jumat untuk melihat sisa kuota porsi.
            </p>
          )}
        </div>
      </div>

      {error && <AlertBanner type="error" message={error} />}

      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-60 animate-pulse rounded-2xl border border-keraton-100 bg-white p-5"
            />
          ))}
        </div>
      ) : filteredMenus.length === 0 ? (
        <div className="rounded-2xl border border-keraton-200 bg-white p-10 text-center">
          <UtensilsCrossed className="mx-auto h-10 w-10 text-keraton-400" />
          <p className="mt-3 text-base font-bold text-keraton-900">Menu tidak ditemukan</p>
          <p className="mt-1 text-sm text-keraton-600">
            Coba ubah kata kunci pencarian atau pilih kategori "Semua Kategori Menu".
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMenus.map((menu) => {
            const tags = Array.isArray(menu.tags)
              ? menu.tags
              : typeof menu.tags === 'string'
              ? menu.tags.split(',').map((t) => t.trim())
              : [];

            const quota = availabilityMap[menu.id];
            const hasQuotaInfo = isWeekday(selectedDate) && quota !== undefined;

            return (
              <article
                key={menu.id}
                className="group flex flex-col justify-between rounded-2xl border border-keraton-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-keraton-500 hover:shadow-md"
              >
                <div>
                  {/* Header Kartu Menu */}
                  <div className="flex items-start justify-between gap-3">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-keraton-900 text-xs font-bold text-emas-400">
                      #{menu.id}
                    </span>
                    {loadingQuota ? (
                      <span className="text-xs text-keraton-500">Cek kuota...</span>
                    ) : hasQuotaInfo ? (
                      quota > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-keraton-100 px-2.5 py-1 text-xs font-semibold text-keraton-800">
                          <CheckCircle2 className="h-3.5 w-3.5 text-keraton-600" />
                          Sisa {quota} porsi
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-800">
                          <XCircle className="h-3.5 w-3.5 text-red-600" />
                          Kuota Habis
                        </span>
                      )
                    ) : (
                      <span className="rounded-full bg-sogan-100 px-2.5 py-1 text-[11px] font-medium text-sogan-800">
                        Kuota Harian: {menu.daily_quota ?? '-'} porsi
                      </span>
                    )}
                  </div>

                  <h3 className="font-jogja mt-3.5 text-lg font-bold text-keraton-950 group-hover:text-keraton-700">
                    {menu.name}
                  </h3>

                  <p className="mt-1.5 line-clamp-3 text-sm leading-relaxed text-keraton-700/90">
                    {menu.description || 'Sajian ketring kantor higienis dan bergizi seimbang.'}
                  </p>

                  {tags.length > 0 && (
                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md border border-keraton-200 bg-keraton-50 px-2 py-0.5 text-[11px] font-medium text-keraton-800"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-keraton-100 pt-4">
                  <div>
                    <span className="block text-[11px] text-keraton-600">Harga per Porsi</span>
                    <span className="text-base font-bold text-keraton-900">
                      {formatRupiah(menu.price)}
                    </span>
                  </div>

                  <Link
                    to={`/karyawan/pesan?menu_id=${menu.id}`}
                    className="rounded-xl bg-keraton-800 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-keraton-700"
                  >
                    Pilih ke Paket →
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
