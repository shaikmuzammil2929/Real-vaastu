const RAW_API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');
const API_BASE =
  typeof window !== 'undefined' &&
  window.location.protocol === 'https:' &&
  RAW_API_BASE.startsWith('http://')
    ? ''
    : RAW_API_BASE;
const ADMIN_TOKEN_KEY = 'rv_admin_token';

export function getApiBase() {
  return API_BASE;
}

export function getAdminToken() {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAdminToken(token) {
  try {
    if (token) {
      sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function apiFetch(path, options = {}) {
  const { auth = false, headers = {}, body, ...rest } = options;
  const finalHeaders = { ...headers };

  if (auth) {
    const token = getAdminToken();
    if (token) {
      finalHeaders.Authorization = `Bearer ${token}`;
    }
  }

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  if (!isFormData && body !== undefined && !finalHeaders['Content-Type']) {
    finalHeaders['Content-Type'] = 'application/json';
  }

  const isGet = !rest.method || rest.method.toUpperCase() === 'GET';
  const sep = path.includes('?') ? '&' : '?';
  const requestPath = isGet ? `${path}${sep}_t=${Date.now()}` : path;

  const res = await fetch(`${API_BASE}${requestPath}`, {
    ...rest,
    cache: isGet ? 'no-store' : rest.cache,
    headers: finalHeaders,
    body: !isFormData && body && typeof body === 'object' ? JSON.stringify(body) : body,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || data.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.code = data.code;
    err.action = data.action;
    throw err;
  }
  return data;
}

export async function uploadMediaFile(file, kind = 'image', folder = 'media') {
  const form = new FormData();
  form.append('file', file);
  form.append('kind', kind);
  form.append('folder', folder);

  return apiFetch('/api/admin/upload', {
    method: 'POST',
    auth: true,
    body: form,
  });
}

export function subscribeCatalogEvents(onUpdate) {
  if (typeof EventSource === 'undefined') return () => {};
  let source = null;
  let closed = false;

  const connect = () => {
    if (closed) return;
    source = new EventSource(`${API_BASE}/api/events`);
    source.addEventListener('catalog_updated', (ev) => {
      try {
        onUpdate(JSON.parse(ev.data));
      } catch {
        onUpdate({});
      }
    });
    source.addEventListener('dashboard_updated', (ev) => {
      try {
        onUpdate({ ...JSON.parse(ev.data), dashboardOnly: true });
      } catch {
        onUpdate({ dashboardOnly: true });
      }
    });
  };

  connect();
  return () => {
    closed = true;
    source?.close();
  };
}
