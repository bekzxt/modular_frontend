import type { KpiKey, StaffSummary } from '@/shared/api/types';

// Pure functions behind the staff table: columns, filtering, sorting, statistics.

export type SortKey = 'name' | 'position' | 'department' | 'score' | KpiKey;

export interface Sort {
  key: SortKey;
  desc: boolean;
}

export const KPI_COLUMNS: { key: KpiKey; label: string }[] = [
  { key: 'publications', label: 'Publ.' },
  { key: 'citationsPerPaper', label: 'Cit./paper' },
  { key: 'hIndex', label: 'h-index' },
  { key: 'intlCoauthorship', label: 'Intl %' },
  { key: 'studentSatisfaction', label: 'Satisf.' },
  { key: 'researchFunding', label: 'Funding' },
];

export function sortValue(member: StaffSummary, key: SortKey): string | number {
  if (key === 'name' || key === 'position' || key === 'department' || key === 'score') return member[key];
  return member.kpis[key];
}

export function filterAndSort(items: StaffSummary[], query: string, department: string, sort: Sort): StaffSummary[] {
  const q = query.trim().toLowerCase();
  const direction = sort.desc ? -1 : 1;
  return items
    .filter((m) => department === 'all' || m.department === department)
    .filter((m) => !q || m.name.toLowerCase().includes(q))
    .sort((a, b) => {
      const x = sortValue(a, sort.key);
      const y = sortValue(b, sort.key);
      if (typeof x === 'string' && typeof y === 'string') return direction * x.localeCompare(y);
      return direction * (Number(x) - Number(y));
    });
}

export function scoreStats(items: StaffSummary[]) {
  if (items.length === 0) return { count: 0, average: 0, median: 0, belowHalf: 0 };
  const scores = items.map((m) => m.score).sort((a, b) => a - b);
  const middle = Math.floor(scores.length / 2);
  return {
    count: scores.length,
    average: scores.reduce((sum, s) => sum + s, 0) / scores.length,
    median: scores.length % 2 ? scores[middle] : (scores[middle - 1] + scores[middle]) / 2,
    belowHalf: scores.filter((s) => s < 50).length,
  };
}

/**
 * Share of the staff (in %) with a lower score, for every person at once.
 * One sort instead of comparing everybody with everybody: O(n log n), not O(n²).
 */
export function buildPercentiles(items: StaffSummary[]): Map<string, number> {
  const sorted = [...items].sort((a, b) => a.score - b.score);
  const percentiles = new Map<string, number>();
  let lower = 0;
  sorted.forEach((m, i) => {
    // people with equal scores get the same percentile
    if (i > 0 && m.score !== sorted[i - 1].score) lower = i;
    percentiles.set(m.id, Math.round((lower / sorted.length) * 100));
  });
  return percentiles;
}
