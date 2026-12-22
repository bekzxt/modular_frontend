import { memo } from 'react';
import { List, type RowComponentProps } from 'react-window';
import type { StaffSummary } from '@/shared/api/types';
import type { Sort, SortKey } from '../lib/view';
import { StaffRow } from './StaffRow';
import { StaffTableHeader } from './StaffTableHeader';

// must match the height of .staff-row in styles.css
const ROW_HEIGHT = 40;

interface RowData {
  items: StaffSummary[];
  percentiles: Map<string, number>;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

interface StaffTableProps extends RowData {
  sort: Sort;
  onSort: (key: SortKey) => void;
}

// react-window re-renders this thin wrapper for every visible row when any shared value changes.
// StaffRow gets only its own values, so memo() skips the rows that stay the same.
function VirtualRow({ index, style, items, percentiles, selectedId, onSelect }: RowComponentProps<RowData>) {
  const member = items[index];
  return (
    <div style={style} role="presentation">
      <StaffRow
        member={member}
        rowIndex={index + 2}
        percentile={percentiles.get(member.id) ?? 0}
        selected={member.id === selectedId}
        onSelect={onSelect}
      />
    </div>
  );
}

export const StaffTable = memo(function StaffTable({ sort, onSort, ...rowData }: StaffTableProps) {
  const count = rowData.items.length;
  return (
    <div className="staff-table" role="table" aria-label="Faculty staff" aria-rowcount={count + 1}>
      <div className="staff-table-inner">
        <StaffTableHeader sort={sort} onSort={onSort} />
        {count === 0 ? (
          <p className="staff-table-body muted">Nobody matches the filter.</p>
        ) : (
          <List
            className="staff-table-body"
            role="rowgroup"
            rowComponent={VirtualRow}
            rowCount={count}
            rowHeight={ROW_HEIGHT}
            rowProps={rowData}
            overscanCount={5}
          />
        )}
      </div>
    </div>
  );
});
