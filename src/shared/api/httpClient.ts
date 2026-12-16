export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface HttpClient {
  get<T>(path: string, signal?: AbortSignal): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
  patch<T>(path: string, body: unknown): Promise<T>;
  delete(path: string): Promise<void>;
}

/** Everything the client needs from the outside is injected, so it has no hidden dependencies. */
export interface HttpClientDeps {
  baseUrl: string;
  getToken: () => string | null;
  getExtraHeaders?: () => Record<string, string>;
  onUnauthorized?: () => void;
  fetchFn?: typeof fetch;
}

export function createHttpClient({
  baseUrl,
  getToken,
  getExtraHeaders = () => ({}),
  onUnauthorized,
  fetchFn = (input, init) => fetch(input, init),
}: HttpClientDeps): HttpClient {
  async function request(method: string, path: string, body?: unknown, signal?: AbortSignal) {
    const token = getToken();
    let response: Response;
    try {
      response = await fetchFn(baseUrl + path, {
        method,
        signal,
        headers: {
          ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...getExtraHeaders(),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
    } catch (error) {
      if (signal?.aborted) throw error;
      throw new ApiError('The server is unreachable. Check the connection and try again.', 0);
    }

    if (response.status === 204) return undefined;
    const payload = await response.json().catch(() => null);
    if (!response.ok) {
      // A 401 without a token is a failed sign-in, not an expired session.
      if (response.status === 401 && token) onUnauthorized?.();
      throw new ApiError(
        payload?.message ?? `The server answered with ${response.status}.`,
        response.status,
      );
    }
    return payload;
  }

  return {
    get: (path, signal) => request('GET', path, undefined, signal),
    post: (path, body) => request('POST', path, body),
    patch: (path, body) => request('PATCH', path, body),
    delete: async (path) => {
      await request('DELETE', path);
    },
  };
}
