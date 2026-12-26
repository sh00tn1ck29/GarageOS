import { createContext, useContext } from 'react';

import type { Enums, Tables } from '@/shared/api/database.types';

export type Workspace = Pick<
  Tables<'workshops'>,
  'id' | 'name' | 'phone' | 'email' | 'address' | 'timezone' | 'currency'
> & {
  role: Enums<'workshop_role'>;
  employeeId: string | null;
};

type WorkspaceSession = {
  current: Workspace;
  userId: string;
  userEmail: string;
  chooseWorkshop: () => void;
  updateWorkshop: (
    changes: Pick<Workspace, 'name' | 'phone' | 'email' | 'address'>,
  ) => Promise<void>;
};

export const WorkspaceContext = createContext<WorkspaceSession | null>(null);

export function useWorkspaceSession() {
  return useContext(WorkspaceContext);
}

export function useWorkspace() {
  return useWorkspaceSession()?.current ?? null;
}

export function useCanManage() {
  const workspace = useWorkspace();
  return (
    !workspace || workspace.role === 'owner' || workspace.role === 'manager'
  );
}
