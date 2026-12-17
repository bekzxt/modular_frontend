import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { Ranking } from '@/shared/api/types';
import { type AsyncStatus, toErrorMessage } from '@/shared/lib/async';
import { rankingChanged, userLoggedOut } from '@/shared/lib/events';
import type { AppThunkDispatch } from '@/shared/lib/hooks';
import { getSavedRankingId, saveRankingId } from '@/shared/lib/ranking';
import { rankingsApi } from './api';

export interface RankingsState {
  items: Ranking[];
  status: AsyncStatus;
  error: string | null;
  selectedId: string;
}

type WithRankings = { rankings: RankingsState };

export const fetchRankings = createAsyncThunk('rankings/fetch', () => rankingsApi.list(), {
  condition: (_, { getState }) => (getState() as WithRankings).rankings.status !== 'loading',
});

// Saves the choice and tells the other features about it.
export const selectRanking = (rankingId: string) => (dispatch: AppThunkDispatch) => {
  saveRankingId(rankingId);
  dispatch(rankingChanged({ rankingId }));
};

const initialState = (): RankingsState => ({
  items: [],
  status: 'idle',
  error: null,
  selectedId: getSavedRankingId(),
});

const rankingsSlice = createSlice({
  name: 'rankings',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRankings.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchRankings.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(fetchRankings.rejected, (state, action) => {
        state.status = 'failed';
        state.error = toErrorMessage(action.error, 'Could not load rankings');
      })
      .addCase(rankingChanged, (state, action) => {
        state.selectedId = action.payload.rankingId;
      })
      .addCase(userLoggedOut, (state) => ({ ...initialState(), selectedId: state.selectedId }));
  },
});

export const rankingsReducer = rankingsSlice.reducer;

export const selectRankings = (state: WithRankings) => state.rankings;
export const selectCurrentRanking = (state: WithRankings) =>
  state.rankings.items.find((r) => r.id === state.rankings.selectedId) ?? null;
