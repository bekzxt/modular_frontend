import { beforeAll, describe, expect, it } from 'vitest';
import { login } from '@/features/auth/authSlice';
import { fetchFacultyAssessment } from '@/features/dashboard/dashboardSlice';
import { selectRanking } from '@/features/rankings/rankingsSlice';
import { fetchStaff, updateKpi } from '@/features/staff/staffSlice';
import { mockConfig } from '@/shared/api/mock/server';
import { connectHttpClient, makeStore } from './store';

beforeAll(() => {
  mockConfig.minLatency = 0;
  mockConfig.maxLatency = 0;
});

async function loggedInStore() {
  const store = makeStore();
  connectHttpClient(store);
  await store.dispatch(login({ email: 'demo@kpi-assess.dev', password: 'demo123' }));
  return store;
}

// Integration tests: features don't import each other,
// they are connected only through shared events.
describe('cross-feature communication', () => {
  it('switching the ranking resets dashboard and staff to reload', async () => {
    const store = await loggedInStore();
    await store.dispatch(fetchFacultyAssessment('qs'));
    await store.dispatch(fetchStaff('qs'));

    store.dispatch(selectRanking('arwu'));

    const { rankings, dashboard, staff } = store.getState();
    expect(rankings.selectedId).toBe('arwu');
    expect(dashboard.rankingId).toBe('arwu');
    expect(dashboard.status).toBe('idle');
    expect(staff.rankingId).toBe('arwu');
    expect(staff.status).toBe('idle');
  });

  it('saving a KPI on the staff page marks the dashboard as stale', async () => {
    const store = await loggedInStore();
    await store.dispatch(fetchFacultyAssessment('qs'));
    await store.dispatch(fetchStaff('qs'));
    const before = store.getState().dashboard.data!.overallScore;

    const member = store.getState().staff.items[0];
    await store.dispatch(
      updateKpi({ memberId: member.id, rankingId: 'qs', key: 'publications', value: 50, previous: member.kpis.publications }),
    );
    expect(store.getState().dashboard.stale).toBe(true);

    await store.dispatch(fetchFacultyAssessment('qs'));
    expect(store.getState().dashboard.data!.overallScore).toBeGreaterThanOrEqual(before);
    expect(store.getState().dashboard.stale).toBe(false);
  });
});
