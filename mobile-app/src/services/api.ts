import Constants from 'expo-constants';

export const API_BASE_URL: string =
  (Constants.expoConfig?.extra?.apiUrl as string) || 'https://real-vaastu.vercel.app';

export function resolveAssetUrl(pathOrUrl?: string): string | null {
  if (!pathOrUrl) return null;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  return `https://real-vaastu.vercel.app${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

export async function apiRequest<T = any>(
  path: string,
  options: {
    method?: string;
    token?: string;
    body?: Record<string, unknown>;
  } = {}
): Promise<T> {
  const { method = 'GET', token, body } = options;
  const headers: Record<string, string> = {
    Accept: 'application/json',
    'Cache-Control': 'no-cache, no-store, must-revalidate',
    Pragma: 'no-cache',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const sep = path.includes('?') ? '&' : '?';
  const url =
    method.toUpperCase() === 'GET'
      ? `${API_BASE_URL}${path}${sep}_t=${Date.now()}`
      : `${API_BASE_URL}${path}`;

  const res = await fetch(url, {
    method,
    headers,
    cache: 'no-store',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}
