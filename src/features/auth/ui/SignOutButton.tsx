import { useState } from 'react';

import { getSupabase } from '@/shared/api/supabase';

export function SignOutButton() {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function signOut() {
    setBusy(true);
    setFailed(false);
    try {
      const { error } = await getSupabase().auth.signOut({ scope: 'local' });
      if (error) setFailed(true);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <button
        className="record-button"
        type="button"
        onClick={signOut}
        disabled={busy}
      >
        {busy ? 'Signing out…' : 'Sign out'}
      </button>
      {failed && (
        <p className="form-field__error" role="alert">
          Could not sign out. Check your connection and try again.
        </p>
      )}
    </>
  );
}
