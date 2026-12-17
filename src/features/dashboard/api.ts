import { http } from '@/shared/api/httpClient';
import type { FacultyAssessment } from '@/shared/api/types';

export const dashboardApi = {
  getAssessment: (rankingId: string) =>
    http.get<FacultyAssessment>(`/assessment?ranking=${encodeURIComponent(rankingId)}`),
};
