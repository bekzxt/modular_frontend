import type { Ranking } from '@/shared/api/types';

interface RankingSelectProps {
  rankings: Ranking[];
  value: string;
  disabled?: boolean;
  onChange: (id: string) => void;
}

export function RankingSelect({ rankings, value, disabled, onChange }: RankingSelectProps) {
  return (
    <label className="ranking-select">
      <span className="muted">Ranking</span>
      <select value={value} disabled={disabled} onChange={(e) => onChange(e.target.value)}>
        {rankings.length === 0 && <option value={value}>{value.toUpperCase()}</option>}
        {rankings.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>
    </label>
  );
}
