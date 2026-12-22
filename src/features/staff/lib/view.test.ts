import { describe, expect, it } from 'vitest';
import type { StaffSummary } from '@/shared/api/types';
import { averageByPosition, sampleStaff, scoreHistogram } from './analytics';
import { buildPercentiles, filterAndSort, scoreStats } from './view';

const person = (id: string, name: string, department: string, score: number): StaffSummary => ({
  id,
  name,
  department,
  score,
  position: 'Lecturer',
  kpis: {
    publications: score / 10,
    citationsPerPaper: 0,
    hIndex: 0,
    intlCoauthorship: 0,
    studentSatisfaction: 0,
    researchFunding: 0,
  },
});

const items = [person('1', 'Dana', 'CS', 40), person('2', 'Askar', 'Math', 80), person('3', 'Aidana', 'CS', 40), person('4', 'Marat', 'CS', 100)];
const ids = (list: StaffSummary[]) => list.map((m) => m.id);

describe('staff table data', () => {
  it('filters by name and department', () => {
    const sort = { key: 'name' as const, desc: false };
    expect(ids(filterAndSort(items, ' dana ', 'all', sort))).toEqual(['3', '1']);
    expect(ids(filterAndSort(items, '', 'Math', sort))).toEqual(['2']);
  });

  it('sorts by KPI and does not change the source array', () => {
    expect(ids(filterAndSort(items, '', 'all', { key: 'publications', desc: true }))).toEqual(['4', '2', '1', '3']);
    expect(ids(items)).toEqual(['1', '2', '3', '4']);
  });

  it('calculates statistics, also for an empty list', () => {
    expect(scoreStats(items)).toEqual({ count: 4, average: 65, median: 60, belowHalf: 2 });
    expect(scoreStats([]).average).toBe(0);
  });

  it('counts only people with a strictly lower score in the percentile', () => {
    const percentiles = buildPercentiles(items);
    expect(items.map((m) => percentiles.get(m.id))).toEqual([0, 50, 0, 75]);
  });
});

describe('analytics data', () => {
  it('puts a score of 100 into the last bucket', () => {
    const histogram = scoreHistogram(items);
    expect(histogram[9].people).toBe(1);
    expect(histogram[4].people).toBe(2);
  });

  it('averages by position and limits the sample', () => {
    expect(averageByPosition(items)).toEqual([{ position: 'Lecturer', score: 65 }]);
    expect(sampleStaff(items, 2)).toHaveLength(2);
  });
});
