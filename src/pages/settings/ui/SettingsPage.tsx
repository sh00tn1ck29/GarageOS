import './SettingsPage.scss';

import { AccountId, SignOutButton } from '@/features/auth';
import { mocksEnabled } from '@/shared/config/api';
import { useUiStore } from '@/shared/model/useUiStore';
import { useWorkspaceSession } from '@/shared/model/workspace';

import { DemoData } from './DemoData';
import { TeamAccess } from './TeamAccess';
import { WorkshopForm } from './WorkshopForm';

export function SettingsPage() {
  const session = useWorkspaceSession();
  const theme = useUiStore((state) => state.theme);
  const setTheme = useUiStore((state) => state.setTheme);

  return (
    <div className="settings">
      <header className="record-heading">
        <div>
          <h1>Settings</h1>
          <p>Manage workshop details and workspace preferences.</p>
        </div>
      </header>
      <div className="settings__grid">
        <WorkshopForm />
        <div className="settings__preferences">
          <section
            className="record-panel settings__panel"
            aria-labelledby="appearance-heading"
          >
            <h2 id="appearance-heading">Appearance</h2>
            <p>Choose your theme on this browser.</p>
            <div className="settings__themes" role="group" aria-label="Theme">
              {(['dark', 'light'] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className="record-button"
                  aria-pressed={theme === value}
                  onClick={() => setTheme(value)}
                >
                  {value === 'dark' ? 'Dark' : 'Light'}
                </button>
              ))}
            </div>
          </section>
          {mocksEnabled && <DemoData />}
          {session && (
            <section
              className="record-panel settings__panel"
              aria-labelledby="account-heading"
            >
              <h2 id="account-heading">Account</h2>
              <p>
                {session.userEmail} · {session.current.role}
              </p>
              <AccountId id={session.userId} />
              <div className="settings__themes">
                <button
                  type="button"
                  className="record-button"
                  onClick={session.chooseWorkshop}
                >
                  Switch workshop
                </button>
                <SignOutButton />
              </div>
            </section>
          )}
        </div>
      </div>
      {session?.current.role === 'owner' && <TeamAccess />}
      <footer className="settings__footer">
        <span>GarageOS · Shop Operations</span>
        <span>
          {mocksEnabled
            ? 'Demo workspace · Data saved in this browser'
            : session
              ? 'Workshop data saved in Supabase'
              : 'Workshop settings are saved in this browser'}
        </span>
      </footer>
    </div>
  );
}
