import type { FacultyMember, IndicatorResult, Kpis, Ranking, Recommendation } from '../types';

// Assessment model used by the mock backend.
// In the real system this logic belongs to the server; the frontend only shows the results.
//
// 1. Each indicator: score = min(value / benchmark, 1) * 100
// 2. Total score = weighted average of indicator scores (weights of the ranking)
// 3. Recommendations = indicators with the biggest possible gain:
//    gain = weight * (100 - score) / totalWeight, i.e. how many points of the total
//    score the person (or faculty) gets by reaching the benchmark.

const round1 = (n: number) => Math.round(n * 10) / 10;

export function indicatorScore(value: number, benchmark: number): number {
  if (benchmark <= 0) return 0;
  return Math.min(Math.max(value, 0) / benchmark, 1) * 100;
}

const totalWeight = (ranking: Ranking) => ranking.indicators.reduce((sum, i) => sum + i.weight, 0);

function weightedScore(indicators: IndicatorResult[], ranking: Ranking): number {
  const sum = indicators.reduce((acc, i) => acc + i.weight * i.score, 0);
  return round1(sum / totalWeight(ranking));
}

export function assessKpis(kpis: Kpis, ranking: Ranking) {
  const indicators: IndicatorResult[] = ranking.indicators.map((ind) => ({
    ...ind,
    value: kpis[ind.key],
    score: round1(indicatorScore(kpis[ind.key], ind.benchmark)),
  }));
  return { score: weightedScore(indicators, ranking), indicators };
}

export function recommend(indicators: IndicatorResult[], ranking: Ranking, limit = 3): Recommendation[] {
  const total = totalWeight(ranking);
  return indicators
    .filter((i) => i.score < 100)
    .map((i) => ({
      key: i.key,
      label: i.label,
      unit: i.unit,
      current: i.value,
      target: i.benchmark,
      gain: round1((i.weight * (100 - i.score)) / total),
    }))
    .sort((a, b) => b.gain - a.gain)
    .slice(0, limit);
}

/** Faculty level: average of individual results. */
export function assessFaculty(staff: FacultyMember[], ranking: Ranking) {
  const personal = staff.map((m) => ({ member: m, ...assessKpis(m.kpis, ranking) }));
  const count = Math.max(personal.length, 1);

  const indicators: IndicatorResult[] = ranking.indicators.map((ind, idx) => ({
    ...ind,
    value: round1(personal.reduce((acc, p) => acc + p.indicators[idx].value, 0) / count),
    score: round1(personal.reduce((acc, p) => acc + p.indicators[idx].score, 0) / count),
  }));

  const departments = [...new Set(staff.map((m) => m.department))];
  const byDepartment = departments.map((department) => {
    const inDept = personal.filter((p) => p.member.department === department);
    return {
      department,
      staffCount: inDept.length,
      score: round1(inDept.reduce((acc, p) => acc + p.score, 0) / inDept.length),
    };
  });

  return {
    rankingId: ranking.id,
    overallScore: round1(personal.reduce((acc, p) => acc + p.score, 0) / count),
    staffCount: personal.length,
    indicators,
    byDepartment,
    recommendations: recommend(indicators, ranking),
  };
}
