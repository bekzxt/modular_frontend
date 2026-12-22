import { lazy } from 'react';

export const DashboardPage = lazy(() => import('./containers/DashboardPage').then((m) => ({ default: m.DashboardPage })));
export { dashboardReducer } from './dashboardSlice';
export type { DashboardState } from './dashboardSlice';
