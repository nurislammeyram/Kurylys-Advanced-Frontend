import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { useSession } from '../model/SessionProvider';

/** Route guard: renders its children only for a signed-in user. */
export function RequireSession({ children }: { children: ReactNode }) {
  const session = useSession();
  const location = useLocation();

  if (session.status === 'checking')
    return (
      <div className="async-state" role="status">
        <span className="loader" aria-hidden="true" />
        Opening your workspace
      </div>
    );
  if (session.status === 'guest')
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />;
  return children;
}
