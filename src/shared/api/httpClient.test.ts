import { describe, expect, it, vi } from 'vitest';
import { createHttpClient } from './httpClient';

const answer = (status: number, body: unknown) =>
  vi.fn<typeof fetch>(async () => new Response(JSON.stringify(body), { status }));

describe('httpClient', () => {
  it('sends the injected token', async () => {
    const fetchFn = answer(200, { ok: true });
    const http = createHttpClient({ baseUrl: '/api', getToken: () => 'abc', fetchFn });
    await http.get('/works');
    expect(fetchFn).toHaveBeenCalledWith(
      '/api/works',
      expect.objectContaining({ headers: { Authorization: 'Bearer abc' } }),
    );
  });

  it('turns an HTTP error into ApiError with the server message', async () => {
    const http = createHttpClient({
      baseUrl: '',
      getToken: () => null,
      fetchFn: answer(422, { message: 'Enter a name.' }),
    });
    await expect(http.post('/works', {})).rejects.toMatchObject({
      name: 'ApiError',
      status: 422,
      message: 'Enter a name.',
    });
  });

  it('reports an expired session only when a token was sent', async () => {
    const onUnauthorized = vi.fn();
    let token: string | null = null;
    const http = createHttpClient({
      baseUrl: '',
      getToken: () => token,
      onUnauthorized,
      fetchFn: answer(401, {}),
    });
    await expect(http.post('/session', {})).rejects.toThrow();
    expect(onUnauthorized).not.toHaveBeenCalled();
    token = 'old';
    await expect(http.get('/schedule')).rejects.toThrow();
    expect(onUnauthorized).toHaveBeenCalledOnce();
  });

  it('explains a network failure', async () => {
    const fetchFn = vi.fn<typeof fetch>().mockRejectedValue(new TypeError('Failed to fetch'));
    const http = createHttpClient({ baseUrl: '', getToken: () => null, fetchFn });
    await expect(http.get('/x')).rejects.toThrow('The server is unreachable');
  });
});
