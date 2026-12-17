import { beforeAll, describe, expect, it } from 'vitest';
import type { StaffSummary } from '../types';
import { handleMockRequest, mockConfig } from './server';

beforeAll(() => {
  mockConfig.minLatency = 0;
  mockConfig.maxLatency = 0;
});

const token = 'mock-token-u1';

describe('mock server', () => {
  it('rejects wrong credentials', async () => {
    await expect(
      handleMockRequest({
        method: 'POST',
        url: '/auth/login',
        body: { email: 'demo@kpi-assess.dev', password: 'nope' },
        token: null,
      }),
    ).rejects.toMatchObject({ status: 401 });
  });

  it('requires a token for protected routes', async () => {
    await expect(handleMockRequest({ method: 'GET', url: '/rankings', token: null })).rejects.toMatchObject({
      status: 401,
    });
  });

  it('requires a known ranking', async () => {
    await expect(handleMockRequest({ method: 'GET', url: '/staff?ranking=xyz', token })).rejects.toMatchObject({
      status: 400,
    });
  });

  it('gives different scores for different rankings', async () => {
    const qs = await handleMockRequest<StaffSummary[]>({ method: 'GET', url: '/staff?ranking=qs', token });
    const arwu = await handleMockRequest<StaffSummary[]>({ method: 'GET', url: '/staff?ranking=arwu', token });
    expect(qs).toHaveLength(arwu.length);
    expect(qs.map((m) => m.score)).not.toEqual(arwu.map((m) => m.score));
  });

  it('validates KPI values', async () => {
    await expect(
      handleMockRequest({
        method: 'PATCH',
        url: '/staff/s1/kpis?ranking=qs',
        body: { key: 'studentSatisfaction', value: 7 },
        token,
      }),
    ).rejects.toMatchObject({ status: 400 });
  });
});
