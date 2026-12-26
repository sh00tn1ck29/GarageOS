import type { Session } from '@supabase/supabase-js';
import type { PropsWithChildren } from 'react';
import { useEffect, useState } from 'react';

import { AccessPanel, AccountForm, SignOutButton } from '@/features/auth';
import { configurationError, getSupabase } from '@/shared/api/supabase';
import { routePaths } from '@/shared/config/routes';

import { QueryProvider } from '../query';
import { router } from '../router';
import { WorkshopProvider } from './WorkshopProvider';

function readAuthLink() {
  const hash = new URLSearchParams(location.hash.slice(1));
  return {
    recoveryLink: hash.get('type') === 'recovery' && hash.has('access_token'),
    linkError:
      hash.has('error') ||
      new URLSearchParams(location.search).has('error_description'),
  };
}

const { recoveryLink, linkError } = readAuthLink();

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>();
  const [recovery, setRecovery] = useState(recoveryLink);

  useEffect(() => {
    if (configurationError) return;
    const {
      data: { subscription },
    } = getSupabase().auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === 'PASSWORD_RECOVERY') setRecovery(true);
      if (event === 'INITIAL_SESSION' && !next) setRecovery(false);
      if (event === 'SIGNED_OUT') {
        setRecovery(false);
        void router.navigate(routePaths.dashboard, { replace: true });
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  if (configurationError)
    return (
      <AccessPanel>
        <h1>Connection unavailable</h1>
        <p>
          Check the Supabase URL and publishable key, then restart GarageOS.
        </p>
      </AccessPanel>
    );
  if (session === undefined)
    return (
      <AccessPanel>
        <p role="status">Restoring your session…</p>
      </AccessPanel>
    );
  if (!session || recovery)
    return (
      <AccessPanel>
        <AccountForm
          key={session ? 'recover' : 'sign-in'}
          recovery={Boolean(session && recovery)}
          linkError={linkError}
          onRecovered={() => setRecovery(false)}
        />
        {session && <SignOutButton />}
      </AccessPanel>
    );
  return (
    <QueryProvider key={session.user.id}>
      <WorkshopProvider user={session.user}>{children}</WorkshopProvider>
    </QueryProvider>
  );
}
