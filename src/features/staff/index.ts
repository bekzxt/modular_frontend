import { lazy } from 'react';

// Pages are lazy here and not in App.tsx: the store imports the reducer from this file,
// so a dynamic import of the whole feature would still end up in the main bundle.
export const AnalyticsPage = lazy(() => import('./containers/AnalyticsPage').then((m) => ({ default: m.AnalyticsPage })));
export const StaffPage = lazy(() => import('./containers/StaffPage').then((m) => ({ default: m.StaffPage })));
export { staffReducer } from './staffSlice';
export type { StaffState } from './staffSlice';
