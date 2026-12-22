import type { StaffSummary } from '@/shared/api/types';

/** Number of people in each 10-point score range. */
export function scoreHistogram(items: StaffSummary[]) {
  const buckets = Array.from({ length: 10 }, (_, i) => ({ range: `${i * 10}–${(i + 1) * 10}`, people: 0 }));
  for (const m of items) buckets[Math.min(Math.floor(m.score / 10), 9)].people += 1;
  return buckets;
}

export function averageByPosition(items: StaffSummary[]) {
  const groups = new Map<string, { sum: number; count: number }>();
  for (const m of items) {
    const group = groups.get(m.position) ?? { sum: 0, count: 0 };
    group.sum += m.score;
    group.count += 1;
    groups.set(m.position, group);
  }
  return [...groups]
    .map(([position, g]) => ({ position, score: Math.round((g.sum / g.count) * 10) / 10 }))
    .sort((a, b) => b.score - a.score);
}

/** Every n-th person, so the scatter chart stays readable. */
export function sampleStaff(items: StaffSummary[], limit: number) {
  const step = Math.max(Math.ceil(items.length / limit), 1);
  return items
    .filter((_, i) => i % step === 0)
    .map((m) => ({ name: m.name, hIndex: m.kpis.hIndex, citations: m.kpis.citationsPerPaper }));
}
