import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import type { KpiKey } from '@/shared/api/types';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useAppDispatch } from '@/shared/lib/hooks';
import { AsyncView, Button, Card, ErrorMessage, Spinner } from '@/shared/ui';
import { MemberAssessment } from '../components/MemberAssessment';
import { StaffFilters } from '../components/StaffFilters';
import { StaffStats } from '../components/StaffStats';
import { StaffTable } from '../components/StaffTable';
import { exportStaff } from '../lib/exportStaff';
import { buildPercentiles, filterAndSort, scoreStats, type Sort, type SortKey } from '../lib/view';
import { fetchAssessment, fetchStaff, memberSelected, selectStaff, updateKpi } from '../staffSlice';

export function StaffPage() {
  const dispatch = useAppDispatch();
  const state = useSelector(selectStaff);
  const { rankingId, selectedId } = state;

  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('all');
  const [sort, setSort] = useState<Sort>({ key: 'score', desc: true });
  const debouncedQuery = useDebounce(query, 250);

  // status goes back to 'idle' when the ranking changes, so this also handles re-scoring
  useEffect(() => {
    if (state.status === 'idle') dispatch(fetchStaff(rankingId));
  }, [state.status, rankingId, dispatch]);

  useEffect(() => {
    if (selectedId && state.detailStatus === 'idle') {
      dispatch(fetchAssessment({ memberId: selectedId, rankingId }));
    }
  }, [selectedId, state.detailStatus, rankingId, dispatch]);

  const departments = useMemo(() => [...new Set(state.items.map((m) => m.department))], [state.items]);

  const visible = useMemo(
    () => filterAndSort(state.items, debouncedQuery, department, sort),
    [state.items, department, debouncedQuery, sort],
  );

  const percentiles = useMemo(() => buildPercentiles(state.items), [state.items]);
  const stats = useMemo(() => scoreStats(visible), [visible]);

  const selected = state.items.find((m) => m.id === selectedId);

  const handleSort = (key: SortKey) => {
    setSort((prev) => ({ key, desc: prev.key === key ? !prev.desc : true }));
  };

  const handleSaveKpi = (key: KpiKey, value: number, previous: number) => {
    if (!selectedId) return;
    dispatch(updateKpi({ memberId: selectedId, rankingId, key, value, previous }));
  };

  return (
    <div className="page">
      <div className="page-title">
        <h2>Faculty staff</h2>
        <Button variant="secondary" onClick={() => exportStaff(visible, `faculty-kpi-${rankingId}.xlsx`)}>
          Export to Excel
        </Button>
      </div>

      <StaffFilters
        query={query}
        department={department}
        departments={departments}
        onQueryChange={setQuery}
        onDepartmentChange={setDepartment}
      />
      <AsyncView
        status={state.status}
        error={state.error}
        hasData={state.items.length > 0}
        onRetry={() => dispatch(fetchStaff(rankingId))}
      >
        <StaffStats stats={stats} />
        <StaffTable
          items={visible}
          percentiles={percentiles}
          selectedId={selectedId}
          sort={sort}
          onSort={handleSort}
          onSelect={(id) => dispatch(memberSelected(id))}
        />
      </AsyncView>

      <Card>
        {state.saveStatus === 'failed' && <ErrorMessage message={state.saveError} />}
        {state.saveStatus === 'loading' && <Spinner label="Saving…" />}
        <AsyncView
          status={state.detailStatus}
          error={state.detailError}
          hasData={state.detail !== null}
          onRetry={() => selectedId && dispatch(fetchAssessment({ memberId: selectedId, rankingId }))}
        >
          {selected && state.detail && (
            <MemberAssessment
              member={selected}
              assessment={state.detail}
              saving={state.saveStatus === 'loading'}
              onSaveKpi={handleSaveKpi}
            />
          )}
        </AsyncView>
        {!selectedId && state.status === 'succeeded' && <p className="muted">Select a faculty member.</p>}
      </Card>
    </div>
  );
}
