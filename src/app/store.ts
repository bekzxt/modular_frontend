import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { authReducer, logout } from '@/features/auth';
import { dashboardReducer } from '@/features/dashboard';
import { rankingsReducer } from '@/features/rankings';
import { staffReducer } from '@/features/staff';
import { configureHttpClient } from '@/shared/api/httpClient';

const rootReducer = combineReducers({
  auth: authReducer,
  rankings: rankingsReducer,
  dashboard: dashboardReducer,
  staff: staffReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

// A factory instead of a singleton, so tests can create a clean store.
export function makeStore(preloadedState?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState });
}

export type AppStore = ReturnType<typeof makeStore>;
export type AppDispatch = AppStore['dispatch'];

// Wires the http client to a store: token for requests, logout on 401.
export function connectHttpClient(store: AppStore) {
  configureHttpClient({
    getToken: () => store.getState().auth.token,
    onUnauthorized: () => store.dispatch(logout()),
  });
}

export const store = makeStore();
connectHttpClient(store);
