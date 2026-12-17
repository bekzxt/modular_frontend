import { http } from '@/shared/api/httpClient';
import type { Ranking } from '@/shared/api/types';

export const rankingsApi = {
  list: () => http.get<Ranking[]>('/rankings'),
};
