import type { FormEvent } from 'react';
import { Button, Field, InlineError } from '@/shared/ui';
import type { ProfileFields, User } from '../types';

interface ProfileFormProps {
  user: User;
  pending: boolean;
  error: string | null;
  saved: boolean;
  onSubmit: (fields: ProfileFields) => void;
}

export function ProfileForm({ user, pending, error, saved, onSubmit }: ProfileFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSubmit({
      name: String(form.get('name')).trim(),
      position: String(form.get('position')).trim(),
      phone: String(form.get('phone')).trim(),
    });
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <Field label="Full name">
        <input name="name" required autoComplete="name" defaultValue={user.name} />
      </Field>
      <Field label="Position">
        <input name="position" autoComplete="organization-title" defaultValue={user.position} />
      </Field>
      <Field label="Phone">
        <input name="phone" type="tel" autoComplete="tel" defaultValue={user.phone} />
      </Field>
      <Field label="Email" hint="You sign in with this address. It cannot be changed here.">
        <input value={user.email} readOnly />
      </Field>
      {error && <InlineError message={error} />}
      <div className="form-actions">
        <Button type="submit" variant="primary" disabled={pending}>
          {pending ? 'Saving' : 'Save profile'}
        </Button>
        <span role="status">{saved && 'Profile saved'}</span>
      </div>
    </form>
  );
}
