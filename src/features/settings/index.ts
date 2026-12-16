/** Public API of the settings feature: theme, notification preferences, demo failures. */
import { lazy } from 'react';

export const SettingsPage = lazy(() => import('./containers/SettingsPage'));

export { SettingsProvider, useSettings } from './model/SettingsProvider';
export { defaultSettings, type Settings } from './types';
