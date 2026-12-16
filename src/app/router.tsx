import { Suspense } from 'react';
import { createBrowserRouter } from 'react-router';
import { AnalyticsPage } from '@/features/analytics';
import { NotificationsPage } from '@/features/notifications';
import { SchedulePage } from '@/features/schedule';
import { ProfilePage, SignInPage } from '@/features/session';
import { SettingsPage } from '@/features/settings';
import { PageFallback } from './layout/AppShell';
import { NotFoundPage } from './layout/NotFoundPage';
import type { Services } from './services';
import { SignedInArea } from './SignedInArea';

export const createRouter = (services: Services) =>
  createBrowserRouter([
    {
      path: '/sign-in',
      element: (
        <Suspense fallback={<PageFallback />}>
          <SignInPage />
        </Suspense>
      ),
    },
    {
      element: <SignedInArea services={services} />,
      children: [
        { index: true, element: <SchedulePage /> },
        { path: 'analytics', element: <AnalyticsPage /> },
        { path: 'notifications', element: <NotificationsPage /> },
        { path: 'settings', element: <SettingsPage /> },
        { path: 'profile', element: <ProfilePage /> },
        { path: '*', element: <NotFoundPage /> },
      ],
    },
  ]);
