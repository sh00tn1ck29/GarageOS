export type WorkOrderFormValues = {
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

export type WorkOrderFormErrors = Partial<
  Record<keyof WorkOrderFormValues, string>
>;
