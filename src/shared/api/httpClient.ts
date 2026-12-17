import { ApiError } from './errors';
import { handleMockRequest } from './mock/server';

type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';

interface HttpClientConfig {
  getToken: () => string | null;
  onUnauthorized: () => void;
}

// The client does not import the store. The app layer injects
// these callbacks at startup (see app/store.ts).
const config: HttpClientConfig = {
  getToken: () => null,
  onUnauthorized: () => {},
};

export function configureHttpClient(overrides: Partial<HttpClientConfig>) {
  Object.assign(config, overrides);
}

const baseUrl = import.meta.env.VITE_API_URL;

async function fetchJson<T>(method: Method, url: string, body: unknown, token: string | null): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${baseUrl}${url}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Network error, check your connection');
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(res.status, data?.message ?? res.statusText);
  }
  return data as T;
}

async function request<T>(method: Method, url: string, body?: unknown): Promise<T> {
  const token = config.getToken();
  try {
    if (!baseUrl) {
      return await handleMockRequest<T>({ method, url, body, token });
    }
    return await fetchJson<T>(method, url, body, token);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401 && token) {
      config.onUnauthorized();
    }
    throw err;
  }
}

export const http = {
  get: <T>(url: string) => request<T>('GET', url),
  post: <T>(url: string, body?: unknown) => request<T>('POST', url, body),
  patch: <T>(url: string, body?: unknown) => request<T>('PATCH', url, body),
  delete: <T>(url: string) => request<T>('DELETE', url),
};
