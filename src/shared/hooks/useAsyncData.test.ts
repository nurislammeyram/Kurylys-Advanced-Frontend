import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { useAsyncData } from './useAsyncData';

describe('useAsyncData', () => {
  it('goes from loading to error and recovers after a reload', async () => {
    const load = vi
      .fn<(signal: AbortSignal) => Promise<string>>()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce('data');
    const { result } = renderHook(() => useAsyncData(load));

    expect(result.current.state).toEqual({ status: 'loading' });
    await waitFor(() =>
      expect(result.current.state).toEqual({ status: 'error', message: 'offline' }),
    );
    act(() => result.current.reload());
    await waitFor(() => expect(result.current.state).toEqual({ status: 'success', data: 'data' }));
  });

  it('ignores a late answer of an aborted request', async () => {
    const resolvers: ((value: string) => void)[] = [];
    const load = () => new Promise<string>((resolve) => resolvers.push(resolve));
    const { result } = renderHook(() => useAsyncData(load));
    expect(result.current.state.status).toBe('loading');
    act(() => result.current.reload());
    await act(async () => {
      resolvers[1]('new');
      resolvers[0]('old');
    });
    expect(result.current.state).toEqual({ status: 'success', data: 'new' });
  });
});
