import { memo } from 'react';
import type { StaffSummary } from '@/shared/api/types';
import { ScoreBar } from '@/shared/ui';
import { KPI_COLUMNS } from '../lib/view';

interface StaffRowProps {
  member: StaffSummary;
  percentile: number;
  selected: boolean;
  onSelect: (id: string) => void;
}

export const StaffRow = memo(function StaffRow({ member, percentile, selected, onSelect }: StaffRowProps) {
  return (
    <div
      role="row"
      tabIndex={0}
      aria-selected={selected}
      className={`staff-row ${selected ? 'active' : ''}`}
      onClick={() => onSelect(member.id)}
      onKeyDown={(e) => e.key === 'Enter' && onSelect(member.id)}
    >
      <span role="cell">{member.name}</span>
      <span role="cell">{member.position}</span>
      <span role="cell">{member.department}</span>
      {KPI_COLUMNS.map((c) => (
        <span role="cell" key={c.key} className="num">
          {member.kpis[c.key]}
        </span>
      ))}
      <span role="cell">
        <ScoreBar score={member.score} />
      </span>
      <span role="cell" className="num">
        {percentile}%
      </span>
    </div>
  );
});
