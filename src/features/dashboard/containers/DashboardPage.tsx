import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useAppDispatch } from '@/shared/lib/hooks';
import { AsyncView, Card, RecommendationList, Spinner } from '@/shared/ui';
import { DepartmentChart } from '../components/DepartmentChart';
import { IndicatorScores } from '../components/IndicatorScores';
import { SummaryCards } from '../components/SummaryCards';
import { fetchFacultyAssessment, selectDashboard } from '../dashboardSlice';

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const { rankingId, data, status, error, stale } = useSelector(selectDashboard);

  // first visit, another ranking selected (status is reset to 'idle'),
  // or KPIs changed on the staff page. After an error we wait for "Try again".
  useEffect(() => {
    if (status === 'idle' || (stale && status === 'succeeded')) {
      dispatch(fetchFacultyAssessment(rankingId));
    }
  }, [status, stale, rankingId, dispatch]);

  return (
    <div className="page">
      <div className="page-title">
        <h2>Faculty KPI overview</h2>
        <span className="tag">{rankingId.toUpperCase()}</span>
        {status === 'loading' && data && <Spinner label="Updating…" />}
      </div>

      <AsyncView
        status={status}
        error={error}
        hasData={data !== null}
        onRetry={() => dispatch(fetchFacultyAssessment(rankingId))}
      >
        {data && (
          <>
            <SummaryCards data={data} />
            <div className="grid-2">
              <Card title="Indicators vs benchmark">
                <IndicatorScores indicators={data.indicators} />
              </Card>
              <div>
                <Card title="Average score by department">
                  <DepartmentChart data={data.byDepartment} />
                </Card>
                <Card title="Where the faculty can gain most">
                  <RecommendationList items={data.recommendations} />
                </Card>
              </div>
            </div>
          </>
        )}
      </AsyncView>
    </div>
  );
}
