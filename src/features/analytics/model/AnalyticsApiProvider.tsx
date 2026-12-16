import { createContext, type ReactNode } from 'react';
import { useRequiredContext } from '@/shared/hooks';
import type { AnalyticsApi } from '../api/analyticsApi';

/** Analytics has no global state, so its provider only injects the data source. */
const ApiContext = createContext<AnalyticsApi | null>(null);

export const AnalyticsApiProvider = ({
  api,
  children,
}: {
  api: AnalyticsApi;
  children: ReactNode;
}) => <ApiContext value={api}>{children}</ApiContext>;

export const useAnalyticsApi = () => useRequiredContext(ApiContext, 'AnalyticsApiProvider');
