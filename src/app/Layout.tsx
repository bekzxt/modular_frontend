import { useSelector } from 'react-redux';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { logout, selectCurrentUser } from '@/features/auth';
import { RankingSwitcher } from '@/features/rankings';
import { useAppDispatch } from '@/shared/lib/hooks';
import { Button } from '@/shared/ui';

const NAV = [
  { to: '/', label: 'Dashboard', end: true },
  { to: '/staff', label: 'Faculty staff' },
  { to: '/analytics', label: 'Analytics' },
  { to: '/methodology', label: 'Methodology' },
  { to: '/settings', label: 'Settings' },
];

export function Layout() {
  const dispatch = useAppDispatch();
  const user = useSelector(selectCurrentUser);

  return (
    <div className="layout">
      <header className="topbar">
        <Link to="/" className="brand">
          Faculty KPI
        </Link>
        <nav>
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="topbar-right">
          <RankingSwitcher />
          {user && (
            <span className="user-chip" title={user.role}>
              <span className="avatar">{user.name.charAt(0)}</span>
              {user.name}
            </span>
          )}
          <Button variant="ghost" onClick={() => dispatch(logout())}>
            Log out
          </Button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}
