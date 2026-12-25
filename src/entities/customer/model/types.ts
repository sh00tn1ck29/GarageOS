export type CustomerFields = {
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  notes: string;
};

export type CustomerRecord = CustomerFields & {
  id: string;
  code: string;
  registeredOn: string;
};

export type Customer = CustomerRecord & {
  vehicleCount: number;
  orderCount: number;
  completedCount: number;
  activeCount: number;
  totalSpending: number;
};

export const customerName = (
  customer: Pick<CustomerFields, 'firstName' | 'lastName'>,
) => customer.firstName + ' ' + customer.lastName;
