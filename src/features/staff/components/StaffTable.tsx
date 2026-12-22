import type { StaffSummary } from '@/shared/api/types';
import { percentileOf, type Sort, type SortKey } from '../lib/view';
import { StaffRow } from './StaffRow';
import { StaffTableHeader } from './StaffTableHeader';

interface StaffTableProps {
  /** the whole staff, percentiles are calculated against it */
  allItems: StaffSummary[];
  items: StaffSummary[];
  selectedId: string | null;
  sort: Sort;
  onSort: (key: SortKey) => void;
  onSelect: (id: string) => void;
}

export function StaffTable({ allItems, items, selectedId, sort, onSort, onSelect }: StaffTableProps) {
  return (
    <div className="staff-table" role="table" aria-label="Faculty staff" aria-rowcount={items.length + 1}>
      <div className="staff-table-inner">
        <StaffTableHeader sort={sort} onSort={onSort} />
        <div className="staff-table-body">
          {items.length === 0 && <p className="muted">Nobody matches the filter.</p>}
          {items.map((m) => (
            <StaffRow
              key={m.id}
              member={m}
              percentile={percentileOf(m, allItems)}
              selected={m.id === selectedId}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
