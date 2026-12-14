type ApiErrorBody = {
  message?: unknown;
  error?: unknown;
};

export async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(path, { ...init, headers, credentials: 'include' });
  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const details = body && typeof body === 'object' ? body as ApiErrorBody : null;
    const serverMessage = details?.message ?? details?.error;
    const message = typeof serverMessage === 'string' ? serverMessage : null;

    if (response.status === 404 && path.startsWith('/api/auth/')) {
      throw new Error('Authentication endpoints are not implemented in the backend yet.');
    }
    throw new Error(message ?? `Request failed with status ${response.status}.`);
  }

  return body as T;
}
