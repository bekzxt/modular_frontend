import { lazy } from 'react';

export const MethodologyPage = lazy(() => import('./containers/MethodologyPage').then((m) => ({ default: m.MethodologyPage })));
export { RankingSwitcher } from './containers/RankingSwitcher';
export { rankingsReducer } from './rankingsSlice';
export type { RankingsState } from './rankingsSlice';
