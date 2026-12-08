const env = import.meta.env;
export const apiBase = (env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/$/, '');
export const wsBase = (env.VITE_WS_URL || 'ws://127.0.0.1:8000').replace(/\/$/, '');
export const dataMode: 'api' | 'mock' = env.VITE_DATA_MODE === 'mock' ? 'mock' : 'api';

export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBase}${path.startsWith('/') ? path : `/${path}`}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(detail || `API request failed (${response.status})`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

export function openDashboardSocket(onMessage: (payload: unknown) => void, onStatus?: (up: boolean) => void): WebSocket | null {
  if (dataMode === 'mock') return null;
  try {
    const socket = new WebSocket(`${wsBase}/ws/dashboard`);
    socket.onopen = () => onStatus?.(true);
    socket.onclose = () => onStatus?.(false);
    socket.onerror = () => onStatus?.(false);
    socket.onmessage = (event) => { try { onMessage(JSON.parse(event.data)); } catch { /* ignore malformed frames */ } };
    return socket;
  } catch { onStatus?.(false); return null; }
}
