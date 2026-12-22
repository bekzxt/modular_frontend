import { Navigate, Route, Routes } from 'react-router-dom';
import { LoginPage, RequireAuth } from '@/features/auth';
import { DashboardPage } from '@/features/dashboard';
import { MethodologyPage } from '@/features/rankings';
import { SettingsPage } from '@/features/settings';
import { AnalyticsPage, StaffPage } from '@/features/staff';
import { Layout } from './Layout';

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        element={
          <RequireAuth>
            <Layout />
          </RequireAuth>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="methodology" element={<MethodologyPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
