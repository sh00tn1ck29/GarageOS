import type { ReactNode } from 'react';
import { useRef } from 'react';
import { useLocation, useSearchParams } from 'react-router';

type Props = {
  tabs: readonly (readonly [string, string])[];
  active: string;
  children: ReactNode;
};
export function RecordTabs({ tabs, active, children }: Props) {
  const [params, setParams] = useSearchParams();
  const { state } = useLocation();
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  function select(index: number) {
    const id = tabs[index]?.[0];
    if (!id) return;
    const next = new URLSearchParams(params);
    if (id !== active) next.delete('page');
    if (index === 0) next.delete('tab');
    else next.set('tab', id);
    setParams(next, { replace: true, preventScrollReset: true, state });
    tabRefs.current[index]?.focus();
  }

  return (
    <>
      <div
        className="record-profile__tabs"
        role="tablist"
        aria-label="Record sections"
      >
        {tabs.map(([id, label], index) => (
          <button
            type="button"
            role="tab"
            id={'record-tab-' + id}
            key={id}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            tabIndex={active === id ? 0 : -1}
            aria-selected={active === id}
            aria-controls="record-panel"
            onClick={() => select(index)}
            onKeyDown={(event) => {
              const position: Record<string, number> = {
                ArrowLeft: (index + tabs.length - 1) % tabs.length,
                ArrowRight: (index + 1) % tabs.length,
                Home: 0,
                End: tabs.length - 1,
              };
              const next = position[event.key];
              if (next !== undefined) {
                event.preventDefault();
                select(next);
              }
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        role="tabpanel"
        id="record-panel"
        aria-labelledby={'record-tab-' + active}
        tabIndex={0}
        className="record-profile__content"
      >
        {children}
      </div>
    </>
  );
}
