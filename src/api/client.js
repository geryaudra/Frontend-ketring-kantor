/**
 * HTTP Client terpusat untuk Gateway (BFF) Ketring Kantor
 * Base URL: http://localhost:8000 (Ketentuan #2)
 */

export const BASE_URL = 'http://localhost:8000';

export function getStoredAuth() {
  try {
    const raw = localStorage.getItem('ketring_kantor_auth');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredAuth(authData) {
  localStorage.setItem('ketring_kantor_auth', JSON.stringify(authData));
}

export function clearStoredAuth() {
  localStorage.removeItem('ketring_kantor_auth');
}

export function decodeJwtPayload(token) {
  try {
    const parts = token.split('.');
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

export async function apiFetch(path, options = {}) {
  const auth = getStoredAuth();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (auth?.token && !options.skipAuth) {
    headers['Authorization'] = `Bearer ${auth.token}`;
  }

  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    });
  } catch (err) {
    throw new ApiError(
      'Gagal terhubung ke Gateway (http://localhost:8000). Pastikan layanan backend sedang berjalan.',
      0,
      null
    );
  }

  const contentType = response.headers.get('content-type') || '';
  let data = null;
  if (contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const detail =
      (data && typeof data === 'object' && (data.error || data.message || data.detail)) ||
      (typeof data === 'string' && data) ||
      `Permintaan gagal dengan kode HTTP ${response.status}`;
    throw new ApiError(detail, response.status, data);
  }

  return data;
}

/**
 * Daftar endpoint sesuai kontrak OpenAPI Gateway (BFF)
 */
export const gatewayApi = {
  // Autentikasi
  login: (username, password) =>
    apiFetch('/auth/login', {
      method: 'POST',
      skipAuth: true,
      body: JSON.stringify({ username, password }),
    }),

  // Kesehatan sistem
  health: () => apiFetch('/health', { skipAuth: true }),
  ready: () => apiFetch('/ready', { skipAuth: true }),

  // Katalog & Ketersediaan
  getMenus: (tag = '') => {
    const qs = tag ? `?tag=${encodeURIComponent(tag)}` : '';
    return apiFetch(`/api/v1/menus${qs}`);
  },
  getAvailability: (date) =>
    apiFetch(`/api/v1/availability?date=${encodeURIComponent(date)}`),

  // Dashboard & Saran Mingguan
  getDashboard: (weekStart = '') => {
    const qs = weekStart ? `?week_start=${encodeURIComponent(weekStart)}` : '';
    return apiFetch(`/api/v1/dashboard${qs}`);
  },
  suggestWeeklyPlan: ({ weekStart, vegetarian, excludeTags } = {}) => {
    const params = new URLSearchParams();
    if (weekStart) params.set('week_start', weekStart);
    if (vegetarian) params.set('vegetarian', 'true');
    if (excludeTags) params.set('exclude_tags', excludeTags);
    const qs = params.toString() ? `?${params.toString()}` : '';
    return apiFetch(`/api/v1/weekly-plan/suggest${qs}`);
  },

  // Jadwal & Notifikasi
  getSchedule: (weekStart) =>
    apiFetch(`/api/v1/schedule?week_start=${encodeURIComponent(weekStart)}`),
  getNotifications: () => apiFetch('/api/v1/notifications'),

  // Pesanan (Saga)
  createOrder: (payload, idempotencyKey) =>
    apiFetch('/api/v1/orders', {
      method: 'POST',
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {},
      body: JSON.stringify(payload),
    }),
  getMyOrders: () => apiFetch('/api/v1/orders'),
  getOrderDetail: (orderId) =>
    apiFetch(`/api/v1/orders/${encodeURIComponent(orderId)}`),
  cancelOrder: (orderId) =>
    apiFetch(`/api/v1/orders/${encodeURIComponent(orderId)}/cancel`, {
      method: 'POST',
    }),

  // Admin / UMKM
  getAdminKitchen: (date) =>
    apiFetch(`/api/v1/admin/kitchen?date=${encodeURIComponent(date)}`),
};
