import type { FormEvent } from 'react';
import { useState } from 'react';

import { getSupabase } from '@/shared/api/supabase';
import { FormField } from '@/shared/ui/form-field';
import { Icon } from '@/shared/ui/icon';

type Mode = 'login' | 'register' | 'forgot' | 'recover';
const screens = {
  login: ['Welcome back', 'Sign in to your GarageOS workspace.', 'Sign in'],
  register: [
    'Create your account',
    'Use your email to set up a workshop or join your team.',
    'Create account',
  ],
  forgot: [
    'Reset password',
    'Enter your email to receive a password reset link.',
    'Send reset link',
  ],
  recover: [
    'Choose a password',
    'Use at least eight characters for your new password.',
    'Save new password',
  ],
};

function errorText(code: string | undefined) {
  switch (code) {
    case 'invalid_credentials':
      return 'Incorrect email or password.';
    case 'email_not_confirmed':
      return 'Confirm your email using the link in your inbox before signing in.';
    case 'user_already_exists':
      return 'An account already exists for this email. Try signing in.';
    case 'weak_password':
      return 'Choose a stronger password with a mix of letters, numbers and symbols.';
    case 'same_password':
      return 'Choose a password you have not used here before.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Too many requests. Wait a few minutes before trying again.';
    case 'signup_disabled':
      return 'Registration is unavailable. Contact the workshop owner.';
    case 'email_address_invalid':
      return 'Enter a valid email address.';
    default:
      return 'Could not complete the request. Check your connection and try again.';
  }
}

export function AccountForm({
  recovery,
  onRecovered,
  linkError,
}: {
  recovery: boolean;
  onRecovered: () => void;
  linkError: boolean;
}) {
  const [mode, setMode] = useState<Mode>(recovery ? 'recover' : 'login');
  const [email, setEmail] = useState('');
  const [error, setError] = useState(
    linkError
      ? 'This email link is invalid or has expired. Request a new link.'
      : '',
  );
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [title, subtitle, label] = screens[mode];

  function go(next: Mode) {
    setMode(next);
    setVisible(false);
    setError('');
    setMessage('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const password = String(
      new FormData(event.currentTarget).get('password') ?? '',
    );
    const credentials = { email: email.trim(), password };
    const auth = getSupabase().auth;
    setError('');
    setBusy(true);
    try {
      if (mode === 'login') {
        const { error } = await auth.signInWithPassword(credentials);
        if (error) setError(errorText(error.code));
      } else if (mode === 'register') {
        const { data, error } = await auth.signUp({
          ...credentials,
          options: { emailRedirectTo: window.location.origin + '/' },
        });
        if (error) setError(errorText(error.code));
        else if (!data.session)
          setMessage(
            'Check your email for a confirmation link, then return here to sign in.',
          );
      } else if (mode === 'forgot') {
        const { error } = await auth.resetPasswordForEmail(credentials.email, {
          redirectTo: window.location.origin + '/',
        });
        if (error) setError(errorText(error.code));
        else
          setMessage(
            'If an account exists for this email, you’ll receive a link to reset the password.',
          );
      } else {
        const { error } = await auth.updateUser({ password });
        if (error) setError(errorText(error.code));
        else onRecovered();
      }
    } catch {
      setError(errorText(undefined));
    } finally {
      setBusy(false);
    }
  }
  if (message)
    return (
      <>
        <h1>Check your inbox</h1>
        <p role="status">{message}</p>
        <button
          className="record-button record-button--primary"
          onClick={() => go('login')}
        >
          Back to sign in
        </button>
      </>
    );
  return (
    <>
      <div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <form className="access__form" key={mode} onSubmit={submit}>
        {mode !== 'recover' && (
          <FormField
            id="account-email"
            label="Email address"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            placeholder="you@workshop.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        )}
        {mode !== 'forgot' && (
          <div className="access__password">
            <FormField
              id="account-password"
              name="password"
              label={mode === 'recover' ? 'New password' : 'Password'}
              type={visible ? 'text' : 'password'}
              required
              minLength={mode === 'login' ? undefined : 8}
              placeholder={
                mode === 'login'
                  ? 'Enter your password'
                  : 'At least 8 characters'
              }
              autoComplete={
                mode === 'login' ? 'current-password' : 'new-password'
              }
            />
            <button
              type="button"
              className="access__eye"
              aria-label={visible ? 'Hide password' : 'Show password'}
              aria-pressed={visible}
              onClick={() => setVisible(!visible)}
            >
              <Icon name="eye" />
            </button>
          </div>
        )}
        {mode === 'login' && (
          <button
            className="access__link access__forgot"
            type="button"
            disabled={busy}
            onClick={() => go('forgot')}
          >
            Forgot password?
          </button>
        )}
        {error && (
          <p role="alert" className="form-field__error">
            {error}
          </p>
        )}
        <button
          className="record-button record-button--primary"
          type="submit"
          disabled={busy}
        >
          {busy ? 'Please wait…' : label}
          <Icon name="arrowRight" />
        </button>
      </form>
      {mode !== 'recover' && (
        <p className="access__switch">
          {mode === 'login'
            ? 'New to GarageOS? '
            : mode === 'register'
              ? 'Already have an account? '
              : ''}
          <button
            className="access__link"
            type="button"
            disabled={busy}
            onClick={() => go(mode === 'login' ? 'register' : 'login')}
          >
            {mode === 'login'
              ? 'Create account'
              : mode === 'register'
                ? 'Sign in'
                : 'Back to sign in'}
          </button>
        </p>
      )}
    </>
  );
}
