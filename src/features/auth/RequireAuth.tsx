import { type ReactNode, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppDispatch } from '@/shared/lib/hooks';
import { ErrorMessage, Spinner } from '@/shared/ui';
import { fetchCurrentUser, selectAuth } from './authSlice';

export function RequireAuth({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const location = useLocation();
  const { token, user, status, error } = useSelector(selectAuth);

  // after a page reload we only have the token, so load the user once
  useEffect(() => {
    if (token && !user && status === 'idle') {
      dispatch(fetchCurrentUser());
    }
  }, [token, user, status, dispatch]);

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (!user) {
    return (
      <div className="page-center">
        {status === 'failed' ? (
          <ErrorMessage message={error} onRetry={() => dispatch(fetchCurrentUser())} />
        ) : (
          <Spinner />
        )}
      </div>
    );
  }

  return <>{children}</>;
}
