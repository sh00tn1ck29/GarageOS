import { useMutation, useQueryClient } from '@tanstack/react-query';

import type { Customer, CustomerFields } from '@/entities/customer';
import { customerKey, customersKey } from '@/entities/customer';
import { apiBaseUrl } from '@/shared/config/api';

export function useSaveCustomer(id?: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (
      values: CustomerFields | Pick<CustomerFields, 'notes'> | null,
    ): Promise<Customer | null> => {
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
