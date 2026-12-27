import './AccountId.scss';

import { useState } from 'react';

export function AccountId({
  id,
  joining = false,
}: {
  id: string;
  joining?: boolean;
}) {
  const [result, setResult] = useState<'copied' | 'manual'>();
  async function copy() {
    try {
      await navigator.clipboard.writeText(id);
      setResult('copied');
    } catch {
      setResult('manual');
    }
  }
  return (
    <details className="account-id" onToggle={() => setResult(undefined)}>
      <summary>
        {joining ? 'Joining an existing workshop?' : 'Show my account ID'}
      </summary>
      <p>
        Share your account ID with the workshop owner so they can add you in
        Settings.
        {joining && ' Once added, select Refresh access.'}
      </p>
      <div>
        <code>{id}</code>
        <button type="button" className="record-button" onClick={copy}>
          Copy ID
        </button>
      </div>
      {result && (
        <p role="status">
          {result === 'copied'
            ? 'Account ID copied.'
            : 'Select and copy the ID above.'}
        </p>
      )}
    </details>
  );
}
