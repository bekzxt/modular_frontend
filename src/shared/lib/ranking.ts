import { storage } from './storage';

// The selected ranking is needed by several features (rankings, dashboard, staff).
// Each of them keeps its own copy and updates it on the rankingChanged event;
// this helper only gives them the same starting value after a page reload.

const KEY = 'kpi.ranking';
export const DEFAULT_RANKING_ID = 'qs';

export const getSavedRankingId = () => storage.get(KEY) ?? DEFAULT_RANKING_ID;

export const saveRankingId = (id: string) => storage.set(KEY, id);
