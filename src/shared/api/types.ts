// Data contracts between the frontend and the API.
// Both the mock server and the feature modules use these types.

export type KpiKey =
  | 'publications'
  | 'citationsPerPaper'
  | 'hIndex'
  | 'intlCoauthorship'
  | 'studentSatisfaction'
  | 'researchFunding';

export type Kpis = Record<KpiKey, number>;

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

/** One indicator of a ranking methodology. */
export interface KpiIndicator {
  key: KpiKey;
  label: string;
  unit: string;
  /** share in the total score, all weights of a ranking add up to 100 */
  weight: number;
  /** value at which the indicator gets the full score */
  benchmark: number;
}

export interface Ranking {
  id: string;
  name: string;
  fullName: string;
  description: string;
  indicators: KpiIndicator[];
}

export interface FacultyMember {
  id: string;
  name: string;
  position: string;
  department: string;
  kpis: Kpis;
}

/** Faculty member with the total score for the selected ranking. */
export interface StaffSummary extends FacultyMember {
  score: number;
}

export interface IndicatorResult extends KpiIndicator {
  value: number;
  /** 0..100, how close the value is to the benchmark */
  score: number;
}

export interface Recommendation {
  key: KpiKey;
  label: string;
  unit: string;
  current: number;
  target: number;
  /** how many points of the total score would be gained by reaching the target */
  gain: number;
}

export interface StaffAssessment {
  memberId: string;
  rankingId: string;
  score: number;
  indicators: IndicatorResult[];
  recommendations: Recommendation[];
}

export interface FacultyAssessment {
  rankingId: string;
  overallScore: number;
  staffCount: number;
  indicators: IndicatorResult[];
  byDepartment: { department: string; score: number; staffCount: number }[];
  recommendations: Recommendation[];
}
