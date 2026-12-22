import { memo } from 'react';
import { KPI_COLUMNS, type Sort, type SortKey } from '../lib/view';

interface StaffTableHeaderProps {
  sort: Sort;
  onSort: (key: SortKey) => void;
}

const COLUMNS: { key: SortKey; label: string; numeric?: boolean }[] = [
  { key: 'name', label: 'Name' },
  { key: 'position', label: 'Position' },
  { key: 'department', label: 'Department' },
  ...KPI_COLUMNS.map((c) => ({ ...c, numeric: true })),
  { key: 'score', label: 'Score' },
];

export const StaffTableHeader = memo(function StaffTableHeader({ sort, onSort }: StaffTableHeaderProps) {
  return (
    <div role="row" className="staff-row head">
      {COLUMNS.map((c) => (
        <span
          key={c.key}
          role="columnheader"
          className={c.numeric ? 'num' : ''}
          aria-sort={sort.key !== c.key ? 'none' : sort.desc ? 'descending' : 'ascending'}
        >
          <button onClick={() => onSort(c.key)}>
            {c.label}
            {sort.key === c.key && (sort.desc ? ' ↓' : ' ↑')}
          </button>
        </span>
      ))}
      <span role="columnheader" className="num muted" title="Share of the staff with a lower score">
        Ahead of
      </span>
    </div>
  );
});
