import type { KpiKey, StaffAssessment, StaffSummary } from '@/shared/api/types';
import { scoreLevel } from '@/shared/lib/format';
import { RecommendationList } from '@/shared/ui';
import { KpiTable } from './KpiTable';

interface MemberAssessmentProps {
  member: StaffSummary;
  assessment: StaffAssessment;
  saving: boolean;
  onSaveKpi: (key: KpiKey, value: number, previous: number) => void;
}

export function MemberAssessment({ member, assessment, saving, onSaveKpi }: MemberAssessmentProps) {
  return (
    <div className="member">
      <div className="member-head">
        <div>
          <h3>{member.name}</h3>
          <div className="muted">
            {member.position}, {member.department}
          </div>
        </div>
        <div className={`score-badge level-${scoreLevel(assessment.score)}`}>
          {assessment.score.toFixed(1)}
          <small>/ 100</small>
        </div>
      </div>

      <KpiTable indicators={assessment.indicators} saving={saving} onSave={onSaveKpi} />

      <h4>What to improve first</h4>
      <RecommendationList items={assessment.recommendations} />
    </div>
  );
}
