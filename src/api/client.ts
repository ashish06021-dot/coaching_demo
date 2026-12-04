const TOKEN_KEY = 'vidyaverse_auth_token_v1';
const DEMO_TOKEN_KEY = 'vidyaverse_demo_session_token_v1';

export function extractDemoCodeFromUrl(): string | null {
  if (typeof window === 'undefined') return null;
  const pathMatch = window.location.pathname.match(/^\/demo\/([a-zA-Z0-9_-]+)/);
  if (pathMatch && pathMatch[1]) {
    return pathMatch[1];
  }
  const params = new URLSearchParams(window.location.search);
  const queryCode = params.get('demo');
  return queryCode && queryCode.trim() ? queryCode.trim() : null;
}

export function getStoredToken(): string | null {
  if (extractDemoCodeFromUrl()) {
    return sessionStorage.getItem(DEMO_TOKEN_KEY);
  }
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null) {
  const isDemoUrl = Boolean(extractDemoCodeFromUrl());
  if (isDemoUrl) {
    if (token) {
      sessionStorage.setItem(DEMO_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(DEMO_TOKEN_KEY);
    }
    return;
  }
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function clearAllStoredTokens() {
  sessionStorage.removeItem(DEMO_TOKEN_KEY);
  localStorage.removeItem(TOKEN_KEY);
}

export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';
  if (!res.ok) {
    if (contentType.includes('application/json')) {
      const err = await res.json();
      throw new Error(err.error || `Request failed (${res.status})`);
    }
    throw new Error(`Request failed (${res.status})`);
  }
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res.text() as any;
}

export function authFileUrl(path: string, download = false): string {
  const token = getStoredToken() || '';
  const sep = path.includes('?') ? '&' : '?';
  return `${path}${sep}${download ? 'download=1&' : ''}token=${encodeURIComponent(token)}`;
}
