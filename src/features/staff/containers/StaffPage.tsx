import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import type { KpiKey } from '@/shared/api/types';
import { useDebounce } from '@/shared/hooks/useDebounce';
import { useAppDispatch } from '@/shared/lib/hooks';
import { AsyncView, Card, ErrorMessage, Spinner } from '@/shared/ui';
import { MemberAssessment } from '../components/MemberAssessment';
import { StaffFilters } from '../components/StaffFilters';
import { StaffList } from '../components/StaffList';
import { fetchAssessment, fetchStaff, memberSelected, selectStaff, updateKpi } from '../staffSlice';

export function StaffPage() {
  const dispatch = useAppDispatch();
  const state = useSelector(selectStaff);
  const { rankingId, selectedId } = state;

  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('all');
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

  const visible = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return state.items
      .filter((m) => department === 'all' || m.department === department)
      .filter((m) => !q || m.name.toLowerCase().includes(q))
      .sort((a, b) => b.score - a.score);
  }, [state.items, department, debouncedQuery]);

  const selected = state.items.find((m) => m.id === selectedId);

  const handleSaveKpi = (key: KpiKey, value: number, previous: number) => {
    if (!selectedId) return;
    dispatch(updateKpi({ memberId: selectedId, rankingId, key, value, previous }));
  };

  return (
    <div className="page staff-page">
      <aside>
        <h2>Faculty staff</h2>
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
          <StaffList items={visible} selectedId={selectedId} onSelect={(id) => dispatch(memberSelected(id))} />
        </AsyncView>
      </aside>

      <section>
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
      </section>
    </div>
  );
}
