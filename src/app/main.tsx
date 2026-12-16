import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { SessionProvider } from '@/features/session';
import { SettingsProvider } from '@/features/settings';
import '@fontsource-variable/golos-text';
import '@fontsource-variable/sofia-sans-condensed';
import '@/shared/styles/index.css';
import { SessionExpiry } from './integrations';
import { createRouter } from './router';
import { createServices } from './services';

const services = createServices();
const router = createRouter(services);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider store={services.settingsStore}>
      <SessionProvider api={services.sessionApi} tokenStore={services.tokenStore}>
        <SessionExpiry events={services.events} />
        <RouterProvider router={router} />
      </SessionProvider>
    </SettingsProvider>
  </StrictMode>,
);
