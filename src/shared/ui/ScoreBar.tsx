import { scoreLevel } from '@/shared/lib/format';

interface ScoreBarProps {
  score: number;
  showValue?: boolean;
}

export function ScoreBar({ score, showValue = true }: ScoreBarProps) {
  return (
    <div className="score-bar">
      <div className="score-track">
        <div className={`score-fill level-${scoreLevel(score)}`} style={{ width: `${Math.min(score, 100)}%` }} />
      </div>
      {showValue && <span className="score-value">{score.toFixed(1)}</span>}
    </div>
  );
}
