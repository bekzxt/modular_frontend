import { useSelector } from 'react-redux';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch } from '@/shared/lib/hooks';
import type { LoginPayload } from '../api';
import { login, selectAuth } from '../authSlice';
import { LoginForm } from '../components/LoginForm';

export function LoginPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { token, status, error } = useSelector(selectAuth);

  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (token) return <Navigate to={from} replace />;

  const handleSubmit = async (payload: LoginPayload) => {
    const result = await dispatch(login(payload));
    if (login.fulfilled.match(result)) navigate(from, { replace: true });
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <h1>Faculty KPI</h1>
        <p className="muted">Assessment against international academic rankings</p>
        <LoginForm loading={status === 'loading'} error={error} onSubmit={handleSubmit} />
        <p className="hint">
          Demo account: <code>demo@kpi-assess.dev</code> / <code>demo123</code>
        </p>
      </div>
    </div>
  );
}
