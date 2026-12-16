import type { FormEvent } from 'react';
import { Button, Field, InlineError } from '@/shared/ui';
import type { Credentials } from '../types';

interface SignInFormProps {
  initial: Credentials;
  pending: boolean;
  error: string | null;
  onSubmit: (credentials: Credentials) => void;
}

export function SignInForm({ initial, pending, error, onSubmit }: SignInFormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    onSubmit({ email: String(form.get('email')), password: String(form.get('password')) });
  }

  return (
    <form className="form-stack" onSubmit={handleSubmit}>
      <Field label="Email">
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={initial.email}
        />
      </Field>
      <Field label="Password">
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          defaultValue={initial.password}
        />
      </Field>
      {error && <InlineError message={error} />}
      <Button type="submit" variant="primary" disabled={pending}>
        {pending ? 'Signing in' : 'Sign in'}
      </Button>
    </form>
  );
}
