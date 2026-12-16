import { useState } from 'react';
import { usePageTitle, useSubmit } from '@/shared/hooks';
import { ProfileForm } from '../components/ProfileForm';
import { useSession, useSessionActions } from '../model/SessionProvider';

export default function ProfilePage() {
  usePageTitle('Profile');
  const session = useSession();
  const { updateProfile } = useSessionActions();
  const { submit, pending, error } = useSubmit(updateProfile);
  const [saved, setSaved] = useState(false);

  if (session.status !== 'signedIn') return null;
  return (
    <div className="page page-narrow">
      <h1>Profile</h1>
      <ProfileForm
        user={session.user}
        pending={pending}
        error={error}
        saved={saved}
        onSubmit={async (fields) => {
          setSaved(false);
          setSaved(await submit(fields));
        }}
      />
    </div>
  );
}
