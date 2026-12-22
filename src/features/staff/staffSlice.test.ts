import { describe, expect, it } from 'vitest';
import type { StaffSummary } from '@/shared/api/types';
import { rankingChanged } from '@/shared/lib/events';
import { fetchAssessment, fetchStaff, selectStaffList, staffReducer, updateKpi } from './staffSlice';

const member: StaffSummary = {
  id: 's1',
  name: 'Test Person',
  position: 'Professor',
  department: 'CS',
  score: 50,
  kpis: {
    publications: 3,
    citationsPerPaper: 5,
    hIndex: 8,
    intlCoauthorship: 20,
    studentSatisfaction: 4,
    researchFunding: 10,
  },
};

const loaded = () => staffReducer(undefined, fetchStaff.fulfilled([member], 'r1', 'qs'));
const args = { memberId: 's1', rankingId: 'qs', key: 'publications' as const, value: 9, previous: 3 };

describe('staffSlice', () => {
  it('selects the first member after loading', () => {
    expect(loaded().selectedId).toBe('s1');
  });

  it('shows the new KPI value at once (optimistic)', () => {
    const state = staffReducer(loaded(), updateKpi.pending('r2', args));
    expect(state.items[0].kpis.publications).toBe(9);
    expect(state.saveStatus).toBe('loading');
  });

  it('rolls the value back if saving fails', () => {
    let state = staffReducer(loaded(), updateKpi.pending('r2', args));
    state = staffReducer(state, updateKpi.rejected(new Error('Server error'), 'r2', args));
    expect(state.items[0].kpis.publications).toBe(3);
    expect(state.saveError).toBe('Server error');
  });

  it('reloads when the ranking changes and ignores the old response', () => {
    let state = staffReducer(loaded(), rankingChanged({ rankingId: 'the' }));
    expect(state.status).toBe('idle');

    // a late response for QS must not replace data for THE
    state = staffReducer(state, fetchStaff.fulfilled([{ ...member, score: 99 }], 'r3', 'qs'));
    expect(state.items[0].score).toBe(50);
    expect(state.status).toBe('idle');
  });

  it('does not notify the table when only the assessment is loading', () => {
    const before = loaded();
    const after = staffReducer(before, fetchAssessment.pending('r4', { memberId: 's1', rankingId: 'qs' }));
    expect(after).not.toBe(before);
    expect(selectStaffList({ staff: after })).toBe(selectStaffList({ staff: before }));
  });
});
