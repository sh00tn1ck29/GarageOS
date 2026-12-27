import './TeamAccess.scss';

import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import type { Employee } from '@/entities/employee';
import { employeeName, useEmployees } from '@/entities/employee';
import { useWorkspaceSession } from '@/shared/model/workspace';
import { Dialog } from '@/shared/ui/dialog';
import { FormField } from '@/shared/ui/form-field';

import type { Member, TeamRole } from '../api/useTeamAccess';
import { useTeamAccess, useUpdateTeamAccess } from '../api/useTeamAccess';

const roleHelp = {
  viewer:
    'Viewers can read workshop records and payments. Internal order notes stay private.',
  manager:
    'Managers can manage customers, vehicles, employees, orders and payments.',
  mechanic:
    'Mechanics can update repair progress, items and notes on their assigned orders.',
};

type Action =
  { kind: 'edit'; member?: Member } | { kind: 'toggle'; member: Member };
type Fields = { userId: string; role: TeamRole; employeeId: string };

function AccessDialog({
  action,
  employees,
  close,
}: {
  action: Action;
  employees: Employee[];
  close: () => void;
}) {
  const save = useUpdateTeamAccess();
  const { member } = action;
  const {
    register,
    control,
    handleSubmit,
    formState: { isDirty },
  } = useForm<Fields>({
    defaultValues: {
      userId: member?.user_id ?? '',
      role: member && member.role !== 'owner' ? member.role : 'viewer',
      employeeId: member?.employee_id ?? '',
    },
  });
  const role = useWatch({ control, name: 'role' });
  const toggling = action.kind === 'toggle';
  const pausing = toggling && member?.is_active;
  const label = toggling
    ? pausing
      ? 'Pause access'
      : 'Restore access'
    : member
      ? 'Save changes'
      : 'Grant access';
  const title = toggling
    ? label + '?'
    : member
      ? 'Edit team access'
      : 'Add team member';
  const description = member
    ? 'Account ID ' + member.user_id
    : 'Ask the person to sign up in GarageOS and share their account ID. No email invitation is sent.';
  function submit(fields: Fields) {
    if (save.isPending) return;
    save.mutate(toggling ? action : { kind: 'save', member, ...fields }, {
      onSuccess: close,
    });
  }
  return (
    <Dialog
      id="team-access-dialog"
      title={title}
      description={description}
      size="compact"
      onClose={close}
      busy={save.isPending}
    >
      <form
        className="record-form record-form--compact"
        onSubmit={handleSubmit(submit)}
      >
        {toggling ? (
          <p>
            {pausing
              ? 'This member will lose access to this workshop. Their account and order history will be preserved. You can restore access later.'
              : 'This member will regain access as a ' +
                action.member.role +
                '. ' +
                (action.member.role === 'owner'
                  ? ''
                  : roleHelp[action.member.role])}
          </p>
        ) : (
          <fieldset disabled={save.isPending}>
            {!member && (
              <FormField
                id="team-account"
                label="Account ID"
                autoComplete="off"
                required
                {...register('userId')}
              />
            )}
            <div className="form-field">
              <label htmlFor="team-role">Role</label>
              <select
                id="team-role"
                aria-describedby="team-role-help"
                {...register('role')}
              >
                <option value="viewer">Viewer</option>
                <option value="manager">Manager</option>
                <option value="mechanic">Mechanic</option>
              </select>
              <p id="team-role-help" className="team-access__hint">
                {roleHelp[role]}
              </p>
            </div>
            <div className="form-field">
              <label htmlFor="team-employee">
                Employee {role === 'mechanic' ? '(required)' : '(optional)'}
              </label>
              <select
                id="team-employee"
                required={role === 'mechanic'}
                {...register('employeeId')}
              >
                <option value="">
                  {role === 'mechanic'
                    ? 'Choose an employee'
                    : 'No employee link'}
                </option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employeeName(employee)} · {employee.email}
                  </option>
                ))}
              </select>
              {role === 'mechanic' && !employees.length && (
                <p className="team-access__hint">
                  Add an employee or unlink an existing account first. Paused
                  accounts keep their employee link.
                </p>
              )}
            </div>
            {member && !member.is_active && (
              <p className="team-access__hint">
                Saving changes keeps access paused.
              </p>
            )}
          </fieldset>
        )}
        {save.error && (
          <p role="alert" className="form-field__error">
            {save.error.message}
          </p>
        )}
        <div className="settings__buttons">
          <button
            type="button"
            className="record-button"
            disabled={save.isPending}
            onClick={close}
          >
            Cancel
          </button>
          <button
            type="submit"
            className={
              'record-button record-button--' + (pausing ? 'danger' : 'primary')
            }
            disabled={
              save.isPending ||
              (!toggling &&
                ((!!member && !isDirty) ||
                  (role === 'mechanic' && !employees.length)))
            }
          >
            {save.isPending ? 'Saving…' : label}
          </button>
        </div>
      </form>
    </Dialog>
  );
}

export function TeamAccess() {
  const session = useWorkspaceSession();
  const team = useTeamAccess();
  const employees = useEmployees();
  const [action, setAction] = useState<Action | null>(null);
  if (session?.current.role !== 'owner') return null;
  const members = team.data ?? [];
  const staff = new Map(
    (employees.data ?? []).map((employee) => [employee.id, employee]),
  );
  const linked = new Set(members.map((member) => member.employee_id));
  const ready = team.isSuccess && employees.isSuccess;
  return (
    <section
      className="record-panel settings__panel team-access"
      aria-labelledby="team-heading"
    >
      <div className="team-access__heading">
        <div>
          <h2 id="team-heading">Team access</h2>
          <p className="team-access__hint">
            Manage who can open this workshop. Use an existing GarageOS account
            ID.
          </p>
        </div>
        <button
          type="button"
          className="record-button record-button--primary"
          aria-haspopup="dialog"
          disabled={!ready}
          onClick={() => setAction({ kind: 'edit' })}
        >
          Add team member
        </button>
      </div>
      {team.isError || employees.isError ? (
        <div className="record-message" role="alert">
          Unable to load the team.
          <button
            type="button"
            className="record-button"
            onClick={() => {
              void team.refetch();
              void employees.refetch();
            }}
          >
            Try again
          </button>
        </div>
      ) : !ready ? (
        <p role="status">Loading team…</p>
      ) : (
        <ul className="team-access__members">
          {members.map((member) => {
            const self = member.user_id === session.userId;
            const employee =
              member.employee_id && staff.get(member.employee_id);
            const name = self
              ? 'You'
              : employee
                ? employeeName(employee)
                : null;
            const toggle = member.is_active ? 'Pause access' : 'Restore access';
            const needsEmployee = member.role === 'mechanic' && !employee;
            return (
              <li key={member.id}>
                <div>
                  <strong>
                    {name && name + ' · '}
                    <span className="team-access__role">{member.role}</span>
                  </strong>
                  <span className="team-access__state">
                    {!member.is_active
                      ? 'Paused'
                      : needsEmployee
                        ? 'Link required'
                        : 'Active'}
                  </span>
                  <code>{member.user_id}</code>
                  {needsEmployee && (
                    <p className="team-access__hint">
                      Link an active employee to enable access.
                    </p>
                  )}
                </div>
                {!self && member.role !== 'owner' && (
                  <div
                    className="settings__buttons"
                    role="group"
                    aria-label={'Actions for ' + (name || member.user_id)}
                  >
                    <button
                      type="button"
                      className="record-button"
                      aria-haspopup="dialog"
                      onClick={() => setAction({ kind: 'edit', member })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="record-button"
                      aria-haspopup="dialog"
                      onClick={() => setAction({ kind: 'toggle', member })}
                    >
                      {toggle}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {action && (
        <AccessDialog
          action={action}
          employees={[...staff.values()].filter(
            (e) => e.id === action.member?.employee_id || !linked.has(e.id),
          )}
          close={() => setAction(null)}
        />
      )}
    </section>
  );
}
