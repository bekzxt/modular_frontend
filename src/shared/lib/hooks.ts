import type { ThunkDispatch, UnknownAction } from '@reduxjs/toolkit';
import { useDispatch } from 'react-redux';

// Features don't know the shape of the whole RootState, so the dispatch type
// here is generic. Selectors are typed with the slice they read (e.g. { auth: AuthState }).
export type AppThunkDispatch = ThunkDispatch<unknown, unknown, UnknownAction>;

export const useAppDispatch = useDispatch.withTypes<AppThunkDispatch>();
