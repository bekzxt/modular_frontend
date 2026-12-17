import { http } from '@/shared/api/httpClient';
import type { KpiKey, StaffAssessment, StaffSummary } from '@/shared/api/types';

const q = encodeURIComponent;

export const staffApi = {
  list: (rankingId: string) => http.get<StaffSummary[]>(`/staff?ranking=${q(rankingId)}`),
  assessment: (memberId: string, rankingId: string) =>
    http.get<StaffAssessment>(`/staff/${q(memberId)}/assessment?ranking=${q(rankingId)}`),
  updateKpi: (memberId: string, rankingId: string, key: KpiKey, value: number) =>
    http.patch<StaffSummary>(`/staff/${q(memberId)}/kpis?ranking=${q(rankingId)}`, { key, value }),
};
