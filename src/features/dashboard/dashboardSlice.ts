import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { FacultyAssessment } from '@/shared/api/types';
import { type AsyncStatus, toErrorMessage } from '@/shared/lib/async';
import { kpiUpdated, rankingChanged, userLoggedOut } from '@/shared/lib/events';
import { getSavedRankingId } from '@/shared/lib/ranking';
import { dashboardApi } from './api';

export interface DashboardState {
  rankingId: string;
  data: FacultyAssessment | null;
  status: AsyncStatus;
  error: string | null;
  // KPI values were changed on the staff page, numbers must be reloaded on the next visit
  stale: boolean;
}

type WithDashboard = { dashboard: DashboardState };

const initialState = (): DashboardState => ({
  rankingId: getSavedRankingId(),
  data: null,
  status: 'idle',
  error: null,
  stale: false,
});

export const fetchFacultyAssessment = createAsyncThunk(
  'dashboard/fetchAssessment',
  (rankingId: string) => dashboardApi.getAssessment(rankingId),
  { condition: (_, { getState }) => (getState() as WithDashboard).dashboard.status !== 'loading' },
);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFacultyAssessment.pending, (state, action) => {
        if (action.meta.arg !== state.rankingId) return;
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchFacultyAssessment.fulfilled, (state, action) => {
        if (action.meta.arg !== state.rankingId) return;
        state.status = 'succeeded';
        state.data = action.payload;
        state.stale = false;
      })
      .addCase(fetchFacultyAssessment.rejected, (state, action) => {
        if (action.meta.arg !== state.rankingId) return;
        state.status = 'failed';
        state.error = toErrorMessage(action.error, 'Could not load the faculty assessment');
      })
      // The dashboard does not know about the rankings or staff features,
      // it only listens to shared events.
      .addCase(rankingChanged, (state, action) => {
        if (state.rankingId === action.payload.rankingId) return;
        state.rankingId = action.payload.rankingId;
        state.status = 'idle';
      })
      .addCase(kpiUpdated, (state) => {
        state.stale = true;
      })
      .addCase(userLoggedOut, (state) => ({ ...initialState(), rankingId: state.rankingId }));
  },
});

export const dashboardReducer = dashboardSlice.reducer;

export const selectDashboard = (state: WithDashboard) => state.dashboard;
