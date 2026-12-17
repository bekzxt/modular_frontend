import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { User } from '@/shared/api/types';
import { type AsyncStatus, toErrorMessage } from '@/shared/lib/async';
import { userLoggedOut } from '@/shared/lib/events';
import type { AppThunkDispatch } from '@/shared/lib/hooks';
import { storage } from '@/shared/lib/storage';
import { authApi, type LoginPayload } from './api';

const TOKEN_KEY = 'kpi.token';

export interface AuthState {
  token: string | null;
  user: User | null;
  status: AsyncStatus;
  error: string | null;
}

type WithAuth = { auth: AuthState };

const emptyState: AuthState = {
  token: null,
  user: null,
  status: 'idle',
  error: null,
};

export const login = createAsyncThunk('auth/login', async (payload: LoginPayload) => {
  const res = await authApi.login(payload);
  storage.set(TOKEN_KEY, res.token);
  return res;
});

export const fetchCurrentUser = createAsyncThunk('auth/fetchCurrentUser', () => authApi.me(), {
  condition: (_, { getState }) => (getState() as WithAuth).auth.status !== 'loading',
});

export const logout = () => (dispatch: AppThunkDispatch) => {
  storage.remove(TOKEN_KEY);
  dispatch(userLoggedOut());
};

const authSlice = createSlice({
  name: 'auth',
  // token is restored from localStorage, the user is loaded later by RequireAuth
  initialState: (): AuthState => ({ ...emptyState, token: storage.get(TOKEN_KEY) }),
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.token = action.payload.token;
        state.user = action.payload.user;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = toErrorMessage(action.error, 'Login failed');
      })
      .addCase(fetchCurrentUser.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
      })
      .addCase(fetchCurrentUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = toErrorMessage(action.error, 'Could not load your account');
      })
      .addCase(userLoggedOut, () => emptyState);
  },
});

export const authReducer = authSlice.reducer;

export const selectAuth = (state: WithAuth) => state.auth;
export const selectCurrentUser = (state: WithAuth) => state.auth.user;
