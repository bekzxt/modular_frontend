import { lazy } from 'react';

export { SettingsProvider, useSettings } from './SettingsContext';
export type { Theme } from './SettingsContext';
export const SettingsPage = lazy(() => import('./SettingsPage').then((m) => ({ default: m.SettingsPage })));
