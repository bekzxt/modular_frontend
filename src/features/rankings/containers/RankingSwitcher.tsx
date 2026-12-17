import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/lib/hooks';
import { RankingSelect } from '../components/RankingSelect';
import { fetchRankings, selectRanking, selectRankings } from '../rankingsSlice';

// Shown in the header on every page. Changing the value re-scores
// the dashboard and the staff list through the rankingChanged event.
export function RankingSwitcher() {
  const dispatch = useAppDispatch();
  const { items, status, selectedId } = useSelector(selectRankings);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchRankings());
  }, [status, dispatch]);

  return (
    <RankingSelect
      rankings={items}
      value={selectedId}
      disabled={status !== 'succeeded'}
      onChange={(id) => dispatch(selectRanking(id))}
    />
  );
}
