import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  Lock,
  User,
  ArrowRight,
  ShieldCheck,
  Briefcase,
  Activity,
} from 'lucide-react';
import { gatewayApi, decodeJwtPayload, BASE_URL } from '../api/client';
import AlertBanner from '../components/AlertBanner';

export default function LoginPage({ onLoginSuccess }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [gatewayStatus, setGatewayStatus] = useState('checking');

  useEffect(() => {
    let active = true;
    gatewayApi
      .health()
      .then(() => {
        if (active) setGatewayStatus('online');
      })
      .catch(() => {
        if (active) setGatewayStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError('Mohon isi nama pengguna (username) dan kata sandi terlebih dahulu.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const res = await gatewayApi.login(username.trim(), password);
      const token = res.access_token || res.token;
      if (!token) {
        throw new Error('Respons login dari backend tidak menyertakan token akses.');
      }

      const claims = decodeJwtPayload(token) || {};
      const detectedRole =
        res.role ||
        claims.role ||
        (username.trim().toLowerCase().includes('admin') ? 'admin' : 'karyawan');

      const authData = {
        token,
        username: res.username || claims.sub || username.trim(),
        role: detectedRole === 'admin' ? 'admin' : 'karyawan',
      };

      onLoginSuccess(authData);
      if (authData.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/karyawan/dashboard');
      }
    } catch (err) {
      setError(
        err.status === 401
          ? 'Kredensial tidak valid. Periksa kembali username dan password akun backend Anda.'
          : err.message || 'Gagal masuk ke sistem.'
      );
    } finally {
      setLoading(false);
    }
  };

  const fillQuickDemo = (demoUser, demoPass) => {
    setUsername(demoUser);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="bg-kawung-pattern flex min-h-screen flex-col justify-between bg-sogan-50">
      <div className="ornamen-garis w-full" />

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center px-4 py-10 sm:px-6">
        <div className="grid w-full overflow-hidden rounded-3xl border border-keraton-800/15 bg-white shadow-xl lg:grid-cols-12">
          {/* Panel Kiri: Nuansa Budaya Hijau Keraton Yogyakarta */}
          <div className="relative flex flex-col justify-between bg-keraton-900 p-8 text-sogan-50 sm:p-10 lg:col-span-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-emas-400/40 bg-keraton-800/90 px-3.5 py-1 text-xs font-semibold tracking-wider text-emas-400">
                <Sparkles className="h-3.5 w-3.5" />
                <span>SUGENG RAWUH • KETRING KANTOR</span>
              </div>

              <h1 className="font-jogja mt-6 text-3xl font-bold leading-tight text-white sm:text-4xl">
                Raosipun Dapur Jogja kagem Produktivitas Kantor
              </h1>

              <p className="mt-4 text-sm leading-relaxed text-keraton-100/90">
                Layanan pemesanan katering harian Senin–Jumat terpadu untuk karyawan kantor dan
                pengelolaan dapur mitra UMKM Yogyakarta. Terhubung langsung dengan arsitektur
                microservices Gateway.
              </p>
            </div>

            <div className="mt-8 space-y-4">
              <div className="rounded-2xl border border-keraton-700/80 bg-keraton-800/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-emas-400">
                  Isi Cepat Kredensial Uji Backend
                </p>
                <p className="mt-1 text-xs text-keraton-200">
                  Klik untuk mengisi form dengan akun bawaan seeder backend (atau ketik akun Anda):
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => fillQuickDemo('budi', 'budi123')}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-keraton-500/50 bg-keraton-700/70 px-3 py-2 text-xs font-semibold text-white transition hover:bg-keraton-600"
                  >
                    <Briefcase className="h-3.5 w-3.5 text-emas-400" />
                    <span>Karyawan (budi)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fillQuickDemo('admin', 'admin123')}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-emas-500/50 bg-keraton-950/70 px-3 py-2 text-xs font-semibold text-emas-400 transition hover:bg-keraton-800"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Admin UMKM (admin)</span>
                  </button>
                </div>
              </div>

              {/* Status Koneksi Gateway */}
              <div className="flex items-center justify-between rounded-xl border border-keraton-700/60 bg-keraton-950/50 px-4 py-2.5 text-xs">
                <div className="flex items-center gap-2 text-keraton-200">
                  <Activity className="h-4 w-4 text-emas-400" />
                  <span>Gateway API ({BASE_URL})</span>
                </div>
                {gatewayStatus === 'checking' && (
                  <span className="font-medium text-amber-300">Memeriksa...</span>
                )}
                {gatewayStatus === 'online' && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                    Terhubung
                  </span>
                )}
                {gatewayStatus === 'offline' && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-red-300">
                    <span className="h-2 w-2 rounded-full bg-red-400" />
                    Tidak Terjangkau
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Panel Kanan: Form Masuk */}
          <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-6">
            <div className="mb-6">
              <h2 className="font-jogja text-2xl font-bold text-keraton-900">
                Masuk ke Portal Ketring
              </h2>
              <p className="mt-1 text-sm text-keraton-700/80">
                Autentikasi JWT melalui endpoint <code className="rounded bg-keraton-100 px-1.5 py-0.5 text-xs text-keraton-800">POST /auth/login</code>
              </p>
            </div>

            {error && (
              <div className="mb-5">
                <AlertBanner type="error" message={error} onClose={() => setError('')} />
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-keraton-900">
                  Nama Pengguna (Username)
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-keraton-600" />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Contoh: budi atau admin"
                    className="w-full rounded-xl border border-keraton-200 bg-sogan-50/60 py-2.5 pl-10 pr-4 text-sm text-keraton-950 outline-none transition focus:border-keraton-600 focus:bg-white focus:ring-2 focus:ring-keraton-500/20"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-keraton-900">
                  Kata Sandi (Password)
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-keraton-600" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan kata sandi"
                    className="w-full rounded-xl border border-keraton-200 bg-sogan-50/60 py-2.5 pl-10 pr-4 text-sm text-keraton-950 outline-none transition focus:border-keraton-600 focus:bg-white focus:ring-2 focus:ring-keraton-500/20"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-keraton-700 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-keraton-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <span>Memverifikasi Token JWT...</span>
                ) : (
                  <>
                    <span>Masuk Sekarang</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-8 border-t border-keraton-100 pt-4 text-xs text-keraton-700">
              Sistem otomatis mengarahkan Anda ke halaman <strong>Karyawan</strong> atau{' '}
              <strong>Admin / UMKM</strong> berdasarkan klaim role pada token JWT dari server.
            </div>
          </div>
        </div>
      </main>

      <footer className="py-4 text-center text-xs text-keraton-700">
        Ketring Kantor Yogyakarta • Integrasi Microservices BFF Port 8000
      </footer>
    </div>
  );
}
