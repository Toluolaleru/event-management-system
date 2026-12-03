export interface ExpenseRecord {
  id?: number;
  description: string;
  amount: number;
  eventId?: number;
}

export interface PaymentRecord {
  id?: number;
  description: string;
  amount: number;
  eventId?: number;
}

export interface Vendor {
  id?: number;
  name: string;
  serviceType?: string;
  cost?: number;
  assignedEventId?: number | null;
}

export interface EventItem {
  id?: number;
  eventName: string;
  eventDate: string;
  location: string;
  category: string;
  allocatedBudget: number;
  expenses?: ExpenseRecord[];
  payments?: PaymentRecord[];
}