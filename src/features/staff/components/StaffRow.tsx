import { memo } from 'react';
import type { StaffSummary } from '@/shared/api/types';
import { ScoreBar } from '@/shared/ui';
import { KPI_COLUMNS } from '../lib/view';

interface StaffRowProps {
  member: StaffSummary;
  /** position in the whole table; only visible rows are in the DOM, so screen readers need it */
  rowIndex: number;
  percentile: number;
  selected: boolean;
  onSelect: (id: string) => void;
}

export const StaffRow = memo(function StaffRow({ member, rowIndex, percentile, selected, onSelect }: StaffRowProps) {
  return (
    <div
      role="row"
      tabIndex={0}
      aria-rowindex={rowIndex}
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
