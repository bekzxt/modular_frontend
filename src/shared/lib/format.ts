export const formatValue = (value: number, unit: string) => (unit === '%' ? `${value}%` : `${value}`);

/** Color for a 0..100 score, used by bars and badges. */
export function scoreLevel(score: number): 'low' | 'mid' | 'high' {
  if (score >= 75) return 'high';
  if (score >= 50) return 'mid';
  return 'low';
}
