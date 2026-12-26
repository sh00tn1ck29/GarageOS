export type WorkOrderFormValues = {
  customerId: string;
  vehicleId: string;
  customerName: string;
  phone: string;
  email: string;
  make: string;
  model: string;
  registration: string;
  vin: string;
  mileage: string;
  title: string;
  description: string;
  priority: 'normal' | 'high' | 'urgent';
  assignedTo: string;
  scheduledDate: string;
  dueDate: string;
  notes: string;
};
