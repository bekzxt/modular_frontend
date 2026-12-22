import { useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/lib/hooks';
import { AsyncView, Card } from '@/shared/ui';
import { StaffCharts } from '../components/StaffCharts';
import { averageByPosition, sampleStaff, scoreHistogram } from '../lib/analytics';
import { fetchStaff, selectStaff } from '../staffSlice';

export function AnalyticsPage() {
  const dispatch = useAppDispatch();
  const { items, status, error, rankingId } = useSelector(selectStaff);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchStaff(rankingId));
  }, [status, rankingId, dispatch]);

  const histogram = useMemo(() => scoreHistogram(items), [items]);
  const positions = useMemo(() => averageByPosition(items), [items]);
  const sample = useMemo(() => sampleStaff(items, 400), [items]);

  return (
    <div className="page">
      <h2>Staff analytics</h2>
      <Card>
        <AsyncView
          status={status}
          error={error}
          hasData={items.length > 0}
          onRetry={() => dispatch(fetchStaff(rankingId))}
        >
          <StaffCharts histogram={histogram} positions={positions} sample={sample} />
        </AsyncView>
      </Card>
    </div>
  );
}
