import { describe, expect, it } from 'vitest';
import { userLoggedOut } from '@/shared/lib/events';
import { authReducer, login, type AuthState } from './authSlice';

const user = { id: 'u1', name: 'Test', email: 't@test.dev', role: 'Dev' };
const base = authReducer(undefined, { type: 'init' });

describe('authSlice', () => {
  it('stores token and user after successful login', () => {
    const action = login.fulfilled({ token: 'mock-token-u1', user }, 'req1', { email: 'x', password: 'y' });
    const state = authReducer(base, action);
    expect(state.token).toBe('mock-token-u1');
    expect(state.user).toEqual(user);
    expect(state.status).toBe('succeeded');
  });

  it('keeps the error message when login fails', () => {
    const action = login.rejected(new Error('Invalid email or password'), 'req1', { email: 'x', password: 'y' });
    const state = authReducer(base, action);
    expect(state.status).toBe('failed');
    expect(state.error).toBe('Invalid email or password');
    expect(state.token).toBeNull();
  });

  it('clears everything on logout', () => {
    const loggedIn: AuthState = { ...base, token: 'mock-token-u1', user, status: 'succeeded' };
    const state = authReducer(loggedIn, userLoggedOut());
    expect(state.token).toBeNull();
    expect(state.user).toBeNull();
    expect(state.status).toBe('idle');
  });
});
