import type { IndicatorResult } from '@/shared/api/types';
import { formatValue } from '@/shared/lib/format';
import { ScoreBar } from '@/shared/ui';

export function IndicatorScores({ indicators }: { indicators: IndicatorResult[] }) {
  return (
    <ul className="indicator-list">
      {indicators.map((ind) => (
        <li key={ind.key}>
          <div className="indicator-head">
            <span>{ind.label}</span>
            <span className="muted small">
              avg {formatValue(ind.value, ind.unit)} of {formatValue(ind.benchmark, ind.unit)} · weight {ind.weight}%
            </span>
          </div>
          <ScoreBar score={ind.score} />
        </li>
      ))}
    </ul>
  );
}
