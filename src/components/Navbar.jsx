import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  CalendarPlus,
  ClipboardList,
  LayoutDashboard,
  ChefHat,
  LogOut,
  Sparkles,
  UserCheck,
} from 'lucide-react';

export default function Navbar({ auth, onLogout }) {
  const navigate = useNavigate();

  const handleLogoutClick = () => {
    onLogout();
    navigate('/login');
  };

  const isAdmin = auth?.role === 'admin';

  const employeeLinks = [
    { to: '/karyawan/dashboard', label: 'Beranda', icon: LayoutDashboard },
    { to: '/karyawan/katalog', label: 'Katalog 12 Menu', icon: UtensilsCrossed },
    { to: '/karyawan/pesan', label: 'Pesan Senin–Jumat', icon: CalendarPlus },
    { to: '/karyawan/pesanan', label: 'Riwayat Pesanan', icon: ClipboardList },
  ];

  const adminLinks = [
    { to: '/admin/dashboard', label: 'Dashboard UMKM & Dapur', icon: ChefHat },
  ];

  const navItems = isAdmin ? adminLinks : employeeLinks;

  return (
    <header className="sticky top-0 z-40 border-b border-keraton-800/20 bg-keraton-900 text-sogan-50 shadow-md">
      <div className="ornamen-garis w-full" />
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Khas Jogja */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-emas-400/50 bg-keraton-800 shadow-inner">
            <Sparkles className="h-6 w-6 text-emas-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-jogja text-xl font-bold tracking-wide text-white">
                Ketring Kantor
              </span>
              <span className="rounded-full border border-emas-400/40 bg-keraton-800 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emas-400">
                Ngayogyakarta
              </span>
            </div>
            <p className="text-xs text-keraton-200">
              Sajian Harian Kantoran • Terhubung Gateway :8000
            </p>
          </div>
        </div>

        {/* Navigasi Sesuai Role (Ketentuan #3) */}
        <nav className="flex flex-wrap items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-keraton-700 text-white ring-1 ring-emas-400/60 shadow-sm'
                      : 'text-keraton-100 hover:bg-keraton-800/80 hover:text-white'
                  }`
                }
              >
                <Icon className="h-4 w-4 text-emas-400" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Info Pengguna & Keluar */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-lg border border-keraton-700 bg-keraton-800/70 px-3 py-1.5 text-xs sm:flex">
            <UserCheck className="h-4 w-4 text-emas-400" />
            <div>
              <span className="font-semibold text-white">{auth?.username}</span>
              <span className="ml-1.5 rounded bg-keraton-700 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-emas-400">
                {isAdmin ? 'Admin / UMKM' : 'Karyawan'}
              </span>
            </div>
          </div>
          <button
            onClick={handleLogoutClick}
            className="flex items-center gap-1.5 rounded-lg border border-red-400/30 bg-red-950/40 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-900/60 hover:text-white"
            title="Keluar dari sesi"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
