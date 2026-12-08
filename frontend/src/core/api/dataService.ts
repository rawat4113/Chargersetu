import { apiFetch, dataMode } from './client';

export type SourceResult<T> = { data: T; source: 'api' | 'mock'; error?: string };
export async function loadData<T>(path: string, fallback: T): Promise<SourceResult<T>> {
  if (dataMode === 'mock') return { data: fallback, source: 'mock' };
  try { return { data: await apiFetch<T>(path), source: 'api' }; }
  catch (error) { return { data: fallback, source: 'mock', error: error instanceof Error ? error.message : 'API unavailable' }; }
}
export async function saveData<T>(path: string, method: 'POST' | 'PUT' | 'DELETE', payload?: unknown, fallback?: T): Promise<SourceResult<T>> {
  if (dataMode === 'mock') return { data: (fallback ?? {} as T), source: 'mock' };
  try { return { data: await apiFetch<T>(path, { method, body: payload === undefined ? undefined : JSON.stringify(payload) }), source: 'api' }; }
  catch (error) { if (fallback !== undefined) return { data: fallback, source: 'mock', error: error instanceof Error ? error.message : 'API unavailable' }; throw error; }
}
