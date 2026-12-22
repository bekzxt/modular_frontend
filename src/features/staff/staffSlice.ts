import { createAsyncThunk, createSelector, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { KpiKey, StaffAssessment, StaffSummary } from '@/shared/api/types';
import { type AsyncStatus, toErrorMessage } from '@/shared/lib/async';
import { kpiUpdated, rankingChanged, userLoggedOut } from '@/shared/lib/events';
import { getSavedRankingId } from '@/shared/lib/ranking';
import { staffApi } from './api';

export interface StaffState {
  rankingId: string;
  items: StaffSummary[];
  status: AsyncStatus;
  error: string | null;
  selectedId: string | null;
  detail: StaffAssessment | null;
  detailStatus: AsyncStatus;
  detailError: string | null;
  saveStatus: AsyncStatus;
  saveError: string | null;
}

type WithStaff = { staff: StaffState };

const initialState = (): StaffState => ({
  rankingId: getSavedRankingId(),
  items: [],
  status: 'idle',
  error: null,
  selectedId: null,
  detail: null,
  detailStatus: 'idle',
  detailError: null,
  saveStatus: 'idle',
  saveError: null,
});

export const fetchStaff = createAsyncThunk('staff/fetchList', (rankingId: string) => staffApi.list(rankingId), {
  condition: (_, { getState }) => (getState() as WithStaff).staff.status !== 'loading',
});

export const fetchAssessment = createAsyncThunk(
  'staff/fetchAssessment',
  ({ memberId, rankingId }: { memberId: string; rankingId: string }) => staffApi.assessment(memberId, rankingId),
  { condition: (_, { getState }) => (getState() as WithStaff).staff.detailStatus !== 'loading' },
);

interface UpdateKpiArgs {
  memberId: string;
  rankingId: string;
  key: KpiKey;
  value: number;
  // old value, used to roll back if the request fails
  previous: number;
}

// Optimistic update: the new value is shown at once and rolled back on error.
// After saving, the assessment is reloaded because the score and recommendations change.
export const updateKpi = createAsyncThunk(
  'staff/updateKpi',
  async ({ memberId, rankingId, key, value }: UpdateKpiArgs, { dispatch }) => {
    const member = await staffApi.updateKpi(memberId, rankingId, key, value);
    dispatch(kpiUpdated({ memberId, key, value }));
    dispatch(fetchAssessment({ memberId, rankingId }));
    return member;
  },
);

function setKpi(state: StaffState, memberId: string, key: KpiKey, value: number) {
  const item = state.items.find((m) => m.id === memberId);
  if (item) item.kpis[key] = value;
  const indicator = state.detail?.memberId === memberId ? state.detail.indicators.find((i) => i.key === key) : null;
  if (indicator) indicator.value = value;
}

// a response for another member or another ranking is outdated
const isCurrentDetail = (state: StaffState, arg: { memberId: string; rankingId: string }) =>
  arg.memberId === state.selectedId && arg.rankingId === state.rankingId;

const staffSlice = createSlice({
  name: 'staff',
  initialState,
  reducers: {
    memberSelected(state, action: PayloadAction<string>) {
      if (state.selectedId === action.payload) return;
      state.selectedId = action.payload;
      state.detail = null;
      state.detailStatus = 'idle';
      state.detailError = null;
      state.saveStatus = 'idle';
      state.saveError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Responses for a ranking that is no longer selected are ignored,
      // otherwise a slow request could show QS scores while THE is selected.
      .addCase(fetchStaff.pending, (state, action) => {
        if (action.meta.arg !== state.rankingId) return;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchStaff.fulfilled, (state, action) => {
        if (action.meta.arg !== state.rankingId) return;
        state.status = 'succeeded';
        state.items = action.payload;
        if (!state.selectedId && action.payload.length > 0) {
          state.selectedId = action.payload[0].id;
        }
      })
      .addCase(fetchStaff.rejected, (state, action) => {
        if (action.meta.arg !== state.rankingId) return;
        state.status = 'failed';
        state.error = toErrorMessage(action.error, 'Could not load faculty members');
      })

      .addCase(fetchAssessment.pending, (state, action) => {
        state.detailStatus = 'loading';
        state.detailError = null;
        if (action.meta.arg.memberId !== state.detail?.memberId) state.detail = null;
      })
      .addCase(fetchAssessment.fulfilled, (state, action) => {
        if (!isCurrentDetail(state, action.meta.arg)) return;
        state.detailStatus = 'succeeded';
        state.detail = action.payload;
      })
      .addCase(fetchAssessment.rejected, (state, action) => {
        if (!isCurrentDetail(state, action.meta.arg)) return;
        state.detailStatus = 'failed';
        state.detailError = toErrorMessage(action.error, 'Could not load the assessment');
      })

      .addCase(updateKpi.pending, (state, action) => {
        const { memberId, key, value } = action.meta.arg;
        setKpi(state, memberId, key, value);
        state.saveStatus = 'loading';
        state.saveError = null;
      })
      .addCase(updateKpi.fulfilled, (state, action) => {
        state.saveStatus = 'succeeded';
        if (action.meta.arg.rankingId !== state.rankingId) return;
        const index = state.items.findIndex((m) => m.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(updateKpi.rejected, (state, action) => {
        const { memberId, key, previous } = action.meta.arg;
        setKpi(state, memberId, key, previous);
        state.saveStatus = 'failed';
        state.saveError = toErrorMessage(action.error, 'Could not save the value');
      })

      // scores depend on the ranking, so everything is reloaded
      .addCase(rankingChanged, (state, action) => {
        if (state.rankingId === action.payload.rankingId) return;
        state.rankingId = action.payload.rankingId;
        state.status = 'idle';
        state.detail = null;
        state.detailStatus = 'idle';
      })
      .addCase(userLoggedOut, (state) => ({ ...initialState(), rankingId: state.rankingId }));
  },
});

export const { memberSelected } = staffSlice.actions;
export const staffReducer = staffSlice.reducer;

export const selectStaff = (state: WithStaff) => state.staff;

/** Only what the table needs. The result keeps its reference while these fields do not change. */
export const selectStaffList = createSelector(
  [
    (state: WithStaff) => state.staff.rankingId,
    (state: WithStaff) => state.staff.items,
    (state: WithStaff) => state.staff.status,
    (state: WithStaff) => state.staff.error,
    (state: WithStaff) => state.staff.selectedId,
  ],
  (rankingId, items, status, error, selectedId) => ({ rankingId, items, status, error, selectedId }),
);
