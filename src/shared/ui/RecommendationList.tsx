import type { Recommendation } from '@/shared/api/types';
import { formatValue } from '@/shared/lib/format';

export function RecommendationList({ items }: { items: Recommendation[] }) {
  if (items.length === 0) {
    return <p className="muted">All indicators reach the benchmark. Nothing to improve here.</p>;
  }

  return (
    <ol className="recommendations">
      {items.map((r) => (
        <li key={r.key}>
          <div>
            Raise <strong>{r.label.toLowerCase()}</strong> from {formatValue(r.current, r.unit)} to{' '}
            {formatValue(r.target, r.unit)}
          </div>
          <span className="gain">+{r.gain} pts</span>
        </li>
      ))}
    </ol>
  );
}
