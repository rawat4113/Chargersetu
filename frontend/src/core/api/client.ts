const env = import.meta.env;
export const apiBase = (env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '');
export const wsBase = (env.VITE_WS_URL || `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}`).replace(/\/$/, '');
export const dataMode: 'api' | 'mock' = env.VITE_DATA_MODE === 'mock' ? 'mock' : 'api';
let csrfToken = '';
export function setCsrfToken(value: string): void { csrfToken = value; }
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method || 'GET').toUpperCase();
  const headers = new Headers(init?.headers);
  if (init?.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method) && csrfToken) headers.set('X-CSRF-Token', csrfToken);
  const response = await fetch(`${apiBase}${path.startsWith('/') ? path : `/${path}`}`, {
    ...init, method, headers, credentials: 'include',
  });
  if (!response.ok) {
    const body = await response.json().catch(async () => ({ detail: await response.text().catch(() => '') }));
    if (response.status === 401 && !['/auth/status', '/auth/login', '/auth/setup'].includes(path)) window.dispatchEvent(new Event('csms:unauthorized'));
    const detail = typeof body?.detail === 'string' ? body.detail : '';
    throw new Error(detail || `API request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
export async function openDashboardSocket(onMessage: (payload: unknown) => void, onStatus?: (up: boolean) => void): Promise<WebSocket | null> {
  if (dataMode === 'mock') return null;
  try {
    const { ticket } = await apiFetch<{ ticket: string }>('/auth/ws-ticket', { method: 'POST' });
    const socket = new WebSocket(`${wsBase}/ws/dashboard?ticket=${encodeURIComponent(ticket)}`);
    socket.onopen = () => onStatus?.(true);
    socket.onclose = () => onStatus?.(false);
    socket.onerror = () => onStatus?.(false);
    socket.onmessage = (event) => { try { onMessage(JSON.parse(event.data)); } catch { /* ignore malformed frames */ } };
    return socket;
  } catch { onStatus?.(false); return null; }
}
