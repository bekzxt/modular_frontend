import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useDebounce } from '@/shared/hooks/useDebounce';
import type { AsyncStatus } from '@/shared/lib/async';
import { useAppDispatch } from '@/shared/lib/hooks';
import { AsyncView, Button, ErrorMessage } from '@/shared/ui';
import { StaffFilters } from '../components/StaffFilters';
import { StaffStats } from '../components/StaffStats';
import { StaffTable } from '../components/StaffTable';
import { buildPercentiles, filterAndSort, scoreStats, type Sort, type SortKey } from '../lib/view';
import { fetchStaff, memberSelected, selectStaffList } from '../staffSlice';

/** Filters and the table. Does not re-render when the assessment of a person is loading or saving. */
export function StaffTableSection() {
  const dispatch = useAppDispatch();
  const { rankingId, items, status, error, selectedId } = useSelector(selectStaffList);

  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('all');
  const [sort, setSort] = useState<Sort>({ key: 'score', desc: true });
  const debouncedQuery = useDebounce(query, 250);

  // status goes back to 'idle' when the ranking changes, so this also handles re-scoring
  useEffect(() => {
    if (status === 'idle') dispatch(fetchStaff(rankingId));
  }, [status, rankingId, dispatch]);

  const departments = useMemo(() => [...new Set(items.map((m) => m.department))], [items]);
  const percentiles = useMemo(() => buildPercentiles(items), [items]);
  const visible = useMemo(
    () => filterAndSort(items, debouncedQuery, department, sort),
    [items, department, debouncedQuery, sort],
  );
  const stats = useMemo(() => scoreStats(visible), [visible]);

  // stable references, otherwise memo() on the table and its rows would never skip a render
  const handleSort = useCallback((key: SortKey) => {
    setSort((prev) => ({ key, desc: prev.key === key ? !prev.desc : true }));
  }, []);
  const handleSelect = useCallback((id: string) => dispatch(memberSelected(id)), [dispatch]);

  // the Excel library is bigger than the rest of the app, so it is loaded on the first click
  const [exportStatus, setExportStatus] = useState<AsyncStatus>('idle');
  const handleExport = async () => {
    setExportStatus('loading');
    try {
      const { exportStaff } = await import('../lib/exportStaff');
      await exportStaff(visible, `faculty-kpi-${rankingId}.xlsx`);
      setExportStatus('succeeded');
    } catch {
      setExportStatus('failed');
    }
  };

  return (
    <>
      <div className="page-title">
        <h2>Faculty staff</h2>
        <Button variant="secondary" disabled={exportStatus === 'loading'} onClick={handleExport}>
          {exportStatus === 'loading' ? 'Preparing…' : 'Export to Excel'}
        </Button>
      </div>
      {exportStatus === 'failed' && <ErrorMessage message="Could not export the table" />}

      <StaffFilters
        query={query}
        department={department}
        departments={departments}
        onQueryChange={setQuery}
        onDepartmentChange={setDepartment}
      />
      <AsyncView
        status={status}
        error={error}
        hasData={items.length > 0}
        onRetry={() => dispatch(fetchStaff(rankingId))}
      >
        <StaffStats stats={stats} />
        <StaffTable
          items={visible}
          percentiles={percentiles}
          selectedId={selectedId}
          sort={sort}
          onSort={handleSort}
          onSelect={handleSelect}
        />
      </AsyncView>
    </>
  );
}
