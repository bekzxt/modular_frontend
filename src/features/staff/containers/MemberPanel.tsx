import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { KpiKey } from '@/shared/api/types';
import { useAppDispatch } from '@/shared/lib/hooks';
import { AsyncView, Card, ErrorMessage, Spinner } from '@/shared/ui';
import { MemberAssessment } from '../components/MemberAssessment';
import { fetchAssessment, selectStaff, updateKpi } from '../staffSlice';

/** Assessment of the selected person: loading, KPI editing. */
export function MemberPanel() {
  const dispatch = useAppDispatch();
  const state = useSelector(selectStaff);
  const { rankingId, selectedId } = state;

  useEffect(() => {
    if (selectedId && state.detailStatus === 'idle') {
      dispatch(fetchAssessment({ memberId: selectedId, rankingId }));
    }
  }, [selectedId, state.detailStatus, rankingId, dispatch]);

  const selected = state.items.find((m) => m.id === selectedId);

  const handleSaveKpi = (key: KpiKey, value: number, previous: number) => {
    if (!selectedId) return;
    dispatch(updateKpi({ memberId: selectedId, rankingId, key, value, previous }));
  };

  return (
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
  );
}
