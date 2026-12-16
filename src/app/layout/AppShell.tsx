import { Suspense } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Toasts, UnreadBadge } from '@/features/notifications';
import { useSession, useSessionActions } from '@/features/session';

export function AppShell() {
  const session = useSession();
  const { signOut } = useSessionActions();

  return (
    <>
      <header className="top-bar">
        <NavLink to="/" className="brand">
          <svg viewBox="0 0 16 26" aria-hidden="true">
            <path d="M8 0v10" stroke="#fff" strokeWidth="1.5" />
            <path d="M2 10h12v5L8 26 2 15z" fill="#ffc21a" />
          </svg>
          Kurylys
        </NavLink>
        <nav aria-label="Main">
          <NavLink to="/" end>
            Schedule
          </NavLink>
          <NavLink to="/analytics">Analytics</NavLink>
          <NavLink to="/notifications">
            Notifications <UnreadBadge />
          </NavLink>
          <NavLink to="/settings">Settings</NavLink>
        </nav>
        <div className="account">
          <NavLink to="/profile">{session.status === 'signedIn' && session.user.name}</NavLink>
          <button type="button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>
      <main>
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
      <Toasts />
    </>
  );
}

export function PageFallback() {
  return (
    <div className="async-state" role="status">
      <span className="loader" aria-hidden="true" />
      Opening the page
    </div>
  );
}
