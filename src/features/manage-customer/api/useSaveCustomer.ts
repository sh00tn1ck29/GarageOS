import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Customer, CustomerFields } from '@/entities/customer';
import { customerKey, customersKey, fetchCustomer } from '@/entities/customer';
import { getSupabase } from '@/shared/api/supabase';
import { apiBaseUrl } from '@/shared/config/api';
import { useCanManage, useWorkspace } from '@/shared/model/workspace';

type Changes = CustomerFields | Pick<CustomerFields, 'notes'> | null;

function saveRequest(
  workshopId: string,
  id: string | undefined,
  values: Changes,
) {
  const table = getSupabase().from('customers');
  const notes = values?.notes.trim() || null;
  const fields =
    values && 'firstName' in values
      ? {
          first_name: values.firstName.trim(),
          last_name: values.lastName.trim(),
          phone: values.phone.trim(),
          email: values.email.trim() || null,
          city: values.city.trim() || null,
          address: values.address.trim() || null,
          notes,
        }
      : null;
  if (!id) {
    if (!fields) throw new Error('Enter the customer details.');
    return table.insert({ workshop_id: workshopId, ...fields });
  }
  const request = values ? table.update(fields ?? { notes }) : table.delete();
  return request.eq('workshop_id', workshopId).eq('id', id);
}

async function saveCustomer(
  workshopId: string,
  id: string | undefined,
  values: Changes,
) {
  const { data, error } = await saveRequest(workshopId, id, values)
    .select('id')
    .single();
  if (error?.code === '23505')
    throw new Error('This email address is already in use.');
  if (error?.code === '23503')
    throw new Error('This customer has linked vehicles or work orders.');
  if (error || !data)
    throw new Error(
      'Unable to save customer. Check the details and try again.',
    );
  if (!values) return null;
  const customer = await fetchCustomer(workshopId, data.id);
  if (!customer) throw new Error('Unable to reload the saved customer.');
  return customer;
}

export function useSaveCustomer(id?: string) {
  const client = useQueryClient();
  const workspace = useWorkspace();
  const canManage = useCanManage();
  return useMutation({
    mutationFn: async (values: Changes): Promise<Customer | null> => {
      if (!canManage) throw new Error('Customer records are read-only.');
      if (workspace) return saveCustomer(workspace.id, id, values);
      if (!apiBaseUrl) throw new Error('Customer data is unavailable.');
      const response = await fetch(
        apiBaseUrl + '/customers' + (id ? '/' + encodeURIComponent(id) : ''),
        {
          method: values === null ? 'DELETE' : id ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: values === null ? undefined : JSON.stringify(values),
        },
      );
      if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(
          error?.message || 'Unable to save customer. Please try again.',
        );
      }
      return values === null ? null : response.json();
    },
    onSuccess: async (customer) => {
      if (customer) client.setQueryData(customerKey(customer.id), customer);
      else if (id) client.removeQueries({ queryKey: customerKey(id) });
      await Promise.all(
        [
          customersKey,
          ['vehicles'],
          ['vehicle-owners'],
          ['dashboard'],
          ['work-orders'],
        ].map((queryKey) => client.invalidateQueries({ queryKey })),
      );
    },
  });
}
