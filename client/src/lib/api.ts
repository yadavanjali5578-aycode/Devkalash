import type { SyntheticEvent } from 'react';

const TOKEN_KEY = 'dk_token';

export const API_BASE_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
export const FALLBACK_POOJA_IMAGE = '/images/devkalash/sacred-placeholder.jpg';

export function resolveApiUrl(path: string): string {
  if (!API_BASE_URL || /^https?:\/\//i.test(path)) {
    return path;
  }
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function resolveImageUrl(src: string): string {
  if (!src) {
    return FALLBACK_POOJA_IMAGE;
  }
  if (src.startsWith('/images/devkalash/')) {
    return src;
  }
  if (/^https?:\/\//i.test(src) || src.startsWith('data:') || !API_BASE_URL) {
    return src;
  }
  if (src.startsWith('/images/')) {
    return `${API_BASE_URL}${src}`;
  }
  return src;
}

export function handleImageError(e: SyntheticEvent<HTMLImageElement>): void {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = FALLBACK_POOJA_IMAGE;
}

export function normalizeProductName(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function dedupeProducts<T extends { id?: number; slug?: string; title?: string; name?: string }>(items: T[]): T[] {
  const seenIds = new Set<number>();
  const seenSlugs = new Set<string>();
  const seenNames = new Set<string>();
  const out: T[] = [];

  for (const item of items) {
    const id = typeof item.id === 'number' ? item.id : undefined;
    const slug = (item.slug || '').trim().toLowerCase();
    const norm = normalizeProductName(item.name || item.title || '');
    if ((id !== undefined && seenIds.has(id)) || (slug && seenSlugs.has(slug)) || (norm && seenNames.has(norm))) {
      continue;
    }
    if (id !== undefined) seenIds.add(id);
    if (slug) seenSlugs.add(slug);
    if (norm) seenNames.add(norm);
    out.push(item);
  }
  return out;
}

export function enforceRowLockedProducts<
  T extends { id?: number; slug?: string; title?: string; name?: string; images?: string[]; image?: string }
>(existing: T[], incoming: T[]): T[] {
  // Always construct seen sets purely from `existing` so React StrictMode double-invocations never drop items.
  const seenProductIds = new Set<number>();
  const seenNormalizedNames = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const item of existing) {
    if (typeof item.id === 'number') seenProductIds.add(item.id);
    const slug = (item.slug || '').trim().toLowerCase();
    if (slug) seenSlugs.add(slug);
    const norm = normalizeProductName(item.name || item.title || '');
    if (norm) seenNormalizedNames.add(norm);
  }

  const fresh: T[] = [];

  for (const item of incoming) {
    const id = typeof item.id === 'number' ? item.id : undefined;
    const slug = (item.slug || '').trim().toLowerCase();
    const norm = normalizeProductName(item.name || item.title || '');

    if ((id !== undefined && seenProductIds.has(id)) || (slug && seenSlugs.has(slug)) || (norm && seenNormalizedNames.has(norm))) {
      continue;
    }
    if (id !== undefined) seenProductIds.add(id);
    if (slug) seenSlugs.add(slug);
    if (norm) seenNormalizedNames.add(norm);
    fresh.push(item);
  }

  const getImg = (p: T | undefined) => (p?.images && p.images[0]) || p?.image || FALLBACK_POOJA_IMAGE;
  const combined = [...existing];
  const pool = [...fresh];

  while (pool.length > 0) {
    const pos = combined.length;
    const prevImg = pos > 0 ? getImg(combined[pos - 1]) : '';
    const row3Start = Math.floor(pos / 3) * 3;
    const row4Start = Math.floor(pos / 4) * 4;
    const row3Imgs = new Set(combined.slice(row3Start, pos).map(getImg));
    const row4Imgs = new Set(combined.slice(row4Start, pos).map(getImg));

    let pickIdx = pool.findIndex((cand) => {
      const img = getImg(cand);
      return img !== prevImg && !row3Imgs.has(img) && !row4Imgs.has(img);
    });
    if (pickIdx < 0) {
      pickIdx = pool.findIndex((cand) => getImg(cand) !== prevImg);
    }
    if (pickIdx < 0) pickIdx = 0;

    const [picked] = pool.splice(pickIdx, 1);
    combined.push(picked);
  }

  return combined;
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(resolveApiUrl(url), {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.error || `Request failed (${res.status})`, res.status);
  }

  return data as T;
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
