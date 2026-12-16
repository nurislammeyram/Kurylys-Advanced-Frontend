import { Navigate, useLocation } from 'react-router';
import { usePageTitle, useSubmit } from '@/shared/hooks';
import { PlumbLineScene } from '../components/PlumbLineScene';
import { SignInForm } from '../components/SignInForm';
import { useSession, useSessionActions } from '../model/SessionProvider';

const demoAccount = { email: 'nurislam@kurylys.test', password: 'demo1234' };

export default function SignInPage() {
  usePageTitle('Sign in');
  const session = useSession();
  const { signIn } = useSessionActions();
  const { submit, pending, error } = useSubmit(signIn);
  const from = (useLocation().state as { from?: string } | null)?.from ?? '/';

  if (session.status === 'signedIn') return <Navigate to={from} replace />;

  const notice = session.status === 'guest' ? session.notice : undefined;
  return (
    <main className="sign-in">
      <section className="sign-in-form">
        <h1>Kurylys</h1>
        <p className="sign-in-lead">
          Construction schedules that show where each site should be today, and where it really is.
        </p>
        <SignInForm
          initial={demoAccount}
          pending={pending}
          error={error ?? notice ?? null}
          onSubmit={submit}
        />
        <p className="sign-in-hint">The demo account is already filled in.</p>
      </section>
      <PlumbLineScene />
    </main>
  );
}
