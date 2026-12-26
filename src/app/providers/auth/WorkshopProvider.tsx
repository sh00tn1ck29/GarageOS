import type { User } from '@supabase/supabase-js';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { PropsWithChildren } from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import type { Workshop } from '@/entities/workshop';
import { WorkshopFields } from '@/entities/workshop';
import { AccessPanel, AccountId, SignOutButton } from '@/features/auth';
import { getSupabase } from '@/shared/api/supabase';
import { routePaths } from '@/shared/config/routes';
import type { Workspace } from '@/shared/model/workspace';
import { WorkspaceContext } from '@/shared/model/workspace';
import { Icon } from '@/shared/ui/icon';

import { QueryProvider } from '../query';
import { router } from '../router';

function preferredWorkshop(userId: string) {
  try {
    return localStorage.getItem('garageos.workshop.' + userId);
  } catch {
    return null;
  }
}

async function getMemberships(
  userId: string,
  signal: AbortSignal,
): Promise<Workspace[]> {
  const { data, error } = await getSupabase()
    .from('workshop_members')
    .select(
      'role,employee_id,workshops!inner(id,name,address,phone,email,currency,timezone)',
    )
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('created_at')
    .abortSignal(signal);
  if (error) throw error;
  return data.map(({ workshops, role, employee_id }) => ({
    ...workshops,
    role,
    employeeId: employee_id,
  }));
}

function CreateWorkshop({
  email,
  created,
  cancel,
}: {
  email: string;
  created: (id: string) => Promise<void>;
  cancel?: () => void;
}) {
  const form = useForm<Workshop>({
    defaultValues: { name: '', address: '', phone: '', email },
  });
  const { isSubmitting, errors } = form.formState;
  async function submit(values: Workshop) {
    try {
      const { data, error } = await getSupabase().rpc('create_workshop', {
        p_name: values.name,
        p_phone: values.phone,
        p_address: values.address,
        p_email: values.email,
      });
      if (error) throw error;
      await created(data);
    } catch {
      form.setError('root', {
        message:
          'Could not create the workshop. Check your details and connection, then try again.',
      });
    }
  }
  return (
    <>
      <div>
        <h1>Set up your workshop</h1>
        <p>These details will appear in your team’s workspace.</p>
      </div>
      <form
        className="access__form"
        noValidate
        onSubmit={form.handleSubmit(submit)}
      >
        <WorkshopFields form={form} />
        {errors.root && (
          <p className="form-field__error" role="alert">
            {errors.root.message}
          </p>
        )}
        <button
          className="record-button record-button--primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating…' : 'Create workshop'}
        </button>
        {cancel && (
          <button
            className="access__link"
            type="button"
            disabled={isSubmitting}
            onClick={cancel}
          >
            Back to workshops
          </button>
        )}
      </form>
    </>
  );
}

export function WorkshopProvider({
  user,
  children,
}: PropsWithChildren<{ user: User }>) {
  const client = useQueryClient();
  const key = ['memberships', user.id];
  const {
    data: workshops,
    isPending,
    isError,
    isFetching,
    refetch,
  } = useQuery({
    queryKey: key,
    queryFn: ({ signal }) => getMemberships(user.id, signal),
    refetchInterval: 60000,
  });
  const [selected, setSelected] = useState(() => preferredWorkshop(user.id));
  const [mode, setMode] = useState<'default' | 'choose' | 'add'>('default');
  const current =
    workshops?.find((w) => w.id === selected) ??
    (workshops?.length === 1 ? workshops[0] : undefined);
  function open(id: string) {
    try {
      localStorage.setItem('garageos.workshop.' + user.id, id);
    } catch {
      /* The current session can still use the selection. */
    }
    setSelected(id);
    setMode('default');
    void router.navigate(routePaths.dashboard, { replace: true });
  }
  async function updateWorkshop({ name, address, email, phone }: Workshop) {
    if (!current || current.role !== 'owner')
      throw new Error('Owner access required.');
    await client.cancelQueries({ queryKey: key });
    const { data, error } = await getSupabase()
      .from('workshops')
      .update({ name, address, email, phone })
      .eq('id', current.id)
      .select('id,name,address,email,phone')
      .single();
    if (error) throw error;
    client.setQueryData<Workspace[]>(key, (old) =>
      old?.map((w) => (w.id === current.id ? { ...w, ...data } : w)),
    );
  }
  if (isPending)
    return (
      <AccessPanel>
        <p role="status">Opening your workshops…</p>
      </AccessPanel>
    );
  if (isError)
    return (
      <AccessPanel>
        <h1>Could not load workshops</h1>
        <p role="alert">Check your connection or sign in again.</p>
        <button
          className="record-button record-button--primary"
          disabled={isFetching}
          onClick={() => refetch()}
        >
          Try again
        </button>
        <SignOutButton />
      </AccessPanel>
    );

  if (!current || mode !== 'default')
    return (
      <AccessPanel>
        {mode === 'add' || !workshops.length ? (
          <CreateWorkshop
            email={user.email ?? ''}
            cancel={workshops.length ? () => setMode('choose') : undefined}
            created={async (id) => {
              const result = await refetch();
              if (result.isError || !result.data?.some((w) => w.id === id))
                throw new Error('Membership unavailable.');
              open(id);
            }}
          />
        ) : (
          <>
            <div>
              <h1>Choose a workshop</h1>
              <p>{user.email}</p>
            </div>
            <div className="access__choices">
              {workshops.map((w) => (
                <button
                  type="button"
                  className="record-button"
                  key={w.id}
                  onClick={() => open(w.id)}
                >
                  <span>
                    {w.name}
                    <small>
                      {w.role} · {w.address}
                    </small>
                  </span>
                  <Icon name="arrowRight" />
                </button>
              ))}
            </div>
            <button
              type="button"
              className="access__link"
              onClick={() => setMode('add')}
            >
              Create another workshop
            </button>
          </>
        )}
        {!workshops.length && <AccountId id={user.id} joining />}
        <div className="access__actions">
          {!workshops.length && (
            <button
              type="button"
              className="record-button"
              disabled={isFetching}
              onClick={() => refetch()}
            >
              Refresh access
            </button>
          )}
          <SignOutButton />
        </div>
      </AccessPanel>
    );
  // A new QueryClient per identity and workshop keeps late responses isolated.
  return (
    <WorkspaceContext.Provider
      value={{
        current,
        userId: user.id,
        userEmail: user.email ?? '',
        chooseWorkshop: () => setMode('choose'),
        updateWorkshop,
      }}
    >
      <QueryProvider
        key={[current.id, current.role, current.employeeId].join(':')}
      >
        {children}
      </QueryProvider>
    </WorkspaceContext.Provider>
  );
}
