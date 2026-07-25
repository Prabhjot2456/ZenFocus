/**
 * API service layer for ZenFocus backend communication
 */

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

function getToken() {
  const authData = localStorage.getItem('zenfocus-auth');
  if (!authData) return null;
  try {
    const parsed = JSON.parse(authData);
    return parsed.state?.token || null;
  } catch {
    return null;
  }
}

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || 'Request failed');
  }

  return data;
}

// ── Auth ────────────────────────────────────────────
export async function apiRegister(username, email, password) {
  return request('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ username, email, password }),
  });
}

export async function apiLogin(email, password) {
  return request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function apiLoginWithGoogle(googleData) {
  return request('/auth/google', {
    method: 'POST',
    body: JSON.stringify(googleData),
  });
}

export async function apiGetMe() {
  return request('/auth/me');
}

export async function apiUpdateProfile(data) {
  return request('/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

// ── Sync ────────────────────────────────────────────
export async function apiSyncPush(data) {
  return request('/sync/push', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function apiSyncPull() {
  return request('/sync/pull');
}

// ── Leaderboard ─────────────────────────────────────
export async function apiGetLeaderboard(category = 'focus_hours') {
  return request(`/leaderboard?category=${category}`);
}
