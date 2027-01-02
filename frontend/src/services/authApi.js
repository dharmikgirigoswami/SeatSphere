const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '');

async function requestAuth(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Authentication request failed (${res.status})`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const authApi = {
  register: (payload) =>
    requestAuth('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  login: (payload) =>
    requestAuth('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  verifyOtp: (payload) =>
    requestAuth('/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  resendOtp: (payload) =>
    requestAuth('/auth/resend-otp', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  logout: () =>
    requestAuth('/auth/logout', {
      method: 'POST',
    }),
  getMe: () => requestAuth('/auth/me', { method: 'GET' }),
};
