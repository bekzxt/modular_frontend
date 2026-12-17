import type { FacultyAssessment } from '@/shared/api/types';
import { scoreLevel } from '@/shared/lib/format';

export function SummaryCards({ data }: { data: FacultyAssessment }) {
  const sorted = [...data.indicators].sort((a, b) => b.score - a.score);
  const strongest = sorted[0];
  const weakest = sorted[sorted.length - 1];

  return (
    <div className="stat-cards">
      <div className="stat-card">
        <span className="muted">Faculty score</span>
        <strong className={`text-${scoreLevel(data.overallScore)}`}>{data.overallScore.toFixed(1)}</strong>
      </div>
      <div className="stat-card">
        <span className="muted">Staff assessed</span>
        <strong>{data.staffCount}</strong>
      </div>
      {strongest && (
        <div className="stat-card">
          <span className="muted">Strongest indicator</span>
          <span className="stat-text">{strongest.label}</span>
          <small className="muted">{strongest.score.toFixed(1)} / 100</small>
        </div>
      )}
      {weakest && (
        <div className="stat-card">
          <span className="muted">Weakest indicator</span>
          <span className="stat-text">{weakest.label}</span>
          <small className="muted">{weakest.score.toFixed(1)} / 100</small>
        </div>
      )}
    </div>
  );
}
