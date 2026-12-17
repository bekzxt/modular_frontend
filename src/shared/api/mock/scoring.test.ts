import { describe, expect, it } from 'vitest';
import type { Kpis, Ranking } from '../types';
import { assessKpis, indicatorScore, recommend } from './scoring';

const ranking: Ranking = {
  id: 'test',
  name: 'Test',
  fullName: 'Test ranking',
  description: '',
  indicators: [
    { key: 'publications', label: 'Publications', unit: '', weight: 60, benchmark: 10 },
    { key: 'hIndex', label: 'h-index', unit: '', weight: 40, benchmark: 20 },
  ],
};

const kpis = (publications: number, hIndex: number): Kpis => ({
  publications,
  hIndex,
  citationsPerPaper: 0,
  intlCoauthorship: 0,
  studentSatisfaction: 0,
  researchFunding: 0,
});

describe('scoring', () => {
  it('caps the indicator score at 100', () => {
    expect(indicatorScore(5, 10)).toBe(50);
    expect(indicatorScore(30, 10)).toBe(100);
    expect(indicatorScore(-1, 10)).toBe(0);
  });

  it('uses only the indicators and weights of the ranking', () => {
    // publications 5/10 = 50, h-index 20/20 = 100 → 0.6 * 50 + 0.4 * 100 = 70
    expect(assessKpis(kpis(5, 20), ranking).score).toBe(70);
    expect(assessKpis(kpis(10, 20), ranking).score).toBe(100);
  });

  it('recommends the indicator with the largest gain first', () => {
    // publications 2/10 = 20 → gain 60 * 80 / 100 = 48
    // h-index 10/20 = 50 → gain 40 * 50 / 100 = 20
    const { indicators } = assessKpis(kpis(2, 10), ranking);
    const recs = recommend(indicators, ranking);
    expect(recs.map((r) => r.key)).toEqual(['publications', 'hIndex']);
    expect(recs[0].gain).toBe(48);
  });

  it('does not recommend indicators that already reach the benchmark', () => {
    const { indicators } = assessKpis(kpis(10, 5), ranking);
    expect(recommend(indicators, ranking).map((r) => r.key)).toEqual(['hIndex']);
  });
});
