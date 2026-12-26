import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import type { Tables } from '@/shared/api/database.types';
import { fetchAll, getSupabase } from '@/shared/api/supabase';
import { useWorkspace, useWorkspaceSession } from '@/shared/model/workspace';

export type Member = Pick<
  Tables<'workshop_members'>,
  'id' | 'user_id' | 'employee_id' | 'role' | 'is_active' | 'updated_at'
>;
export type TeamRole = Exclude<Member['role'], 'owner'>;

type Change =
  | { kind: 'toggle'; member: Member }
  | {
      kind: 'save';
      member?: Member;
      userId: string;
      role: TeamRole;
      employeeId: string;
    };

const accountId = /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i;
const teamKey = (id?: string) => ['team-access', id] as const;

export function useTeamAccess() {
  const workspace = useWorkspace();
  return useQuery({
    queryKey: teamKey(workspace?.id),
    enabled: workspace?.role === 'owner',
    queryFn: ({ signal }) => {
      if (workspace?.role !== 'owner')
        throw new Error('Owner access required.');
      return fetchAll<Member>(
        (from, to) =>
          getSupabase()
            .from('workshop_members')
            .select('id,user_id,employee_id,role,is_active,updated_at')
            .eq('workshop_id', workspace.id)
            .order('created_at')
            .order('id')
            .range(from, to)
            .abortSignal(signal),
        signal,
      );
    },
  });
}

export function useUpdateTeamAccess() {
  const client = useQueryClient();
  const session = useWorkspaceSession();
  const workspace = session?.current;
  return useMutation({
    mutationFn: async (change: Change) => {
      if (!session || workspace?.role !== 'owner')
        throw new Error('Owner access required.');
      const { member } = change;
      const userId = (
        change.kind === 'toggle'
          ? change.member.user_id
          : (member?.user_id ?? change.userId)
      )
        .trim()
        .toLowerCase();
      if (!accountId.test(userId))
        throw new Error('Enter the complete account ID from GarageOS.');
      if (userId === session.userId || member?.role === 'owner')
        throw new Error('Owner access cannot be changed here.');

      const role = change.kind === 'toggle' ? change.member.role : change.role;
      const employeeId =
        change.kind === 'toggle'
          ? change.member.employee_id
          : change.employeeId || null;
      const pausing = change.kind === 'toggle' && change.member.is_active;
      const db = getSupabase();
      if (!pausing && role === 'mechanic') {
        if (!employeeId) throw new Error('Choose an active employee.');
        const { data, error } = await db
          .from('employees')
          .select('id')
          .eq('workshop_id', workspace.id)
          .eq('id', employeeId)
          .is('archived_at', null)
          .maybeSingle();
        if (error || !data)
          throw new Error(
            'Check the employee link. Mechanics need an active employee record.',
          );
      }

      const members = db.from('workshop_members');
      const fields = { role, employee_id: employeeId };
      const request = member
        ? members
            .update(
              change.kind === 'toggle'
                ? { is_active: !member.is_active }
                : fields,
            )
            .eq('workshop_id', workspace.id)
            .eq('id', member.id)
            .eq('updated_at', member.updated_at)
            .neq('role', 'owner')
            .neq('user_id', session.userId)
        : members.insert({
            workshop_id: workspace.id,
            user_id: userId,
            ...fields,
          });
      const { error } = await request.select('id').single();
      if (error?.code === '23505')
        throw new Error(
          'This account or employee already has a link. Check active and paused members.',
        );
      if (error?.code === '23503')
        throw new Error(
          'Check the account ID and employee. The person must sign up first.',
        );
      if (error?.code === 'PGRST116')
        throw new Error(
          'Access has changed. Close this dialog and refresh the team list.',
        );
      if (error)
        throw new Error(
          'Unable to update access. Check your permissions and try again.',
        );
    },
    onSettled: () =>
      client.invalidateQueries({ queryKey: teamKey(workspace?.id) }),
  });
}
