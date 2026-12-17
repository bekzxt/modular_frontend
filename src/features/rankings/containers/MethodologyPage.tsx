import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/lib/hooks';
import { AsyncView, Card } from '@/shared/ui';
import { MethodologyTable } from '../components/MethodologyTable';
import { fetchRankings, selectCurrentRanking, selectRankings } from '../rankingsSlice';

export function MethodologyPage() {
  const dispatch = useAppDispatch();
  const { items, status, error, selectedId } = useSelector(selectRankings);
  const current = useSelector(selectCurrentRanking);

  // rankings are loaded by RankingSwitcher in the header

  return (
    <div className="page">
      <h2>Methodology</h2>
      <AsyncView status={status} error={error} hasData={items.length > 0} onRetry={() => dispatch(fetchRankings())}>
        {current && (
          <Card title={current.fullName}>
            <p className="muted">{current.description}</p>
          </Card>
        )}
        <Card title="Indicators, weights and benchmarks">
          <MethodologyTable rankings={items} selectedId={selectedId} />
        </Card>
        <Card title="How the score is calculated">
          <ol className="formula">
            <li>
              Indicator score = min(value / benchmark, 1) × 100. Reaching the benchmark gives the full 100 points.
            </li>
            <li>Total score of a person = weighted average of indicator scores with the weights of the ranking.</li>
            <li>Faculty and department scores = average of personal scores.</li>
            <li>
              Recommendations show indicators with the largest possible gain: weight × (100 − score) / 100, that is
              how many points the total score grows if the benchmark is reached.
            </li>
          </ol>
          <p className="muted small">
            Weights and benchmarks are a simplified model for this prototype and are not the official methodology of
            the ranking agencies.
          </p>
        </Card>
      </AsyncView>
    </div>
  );
}
