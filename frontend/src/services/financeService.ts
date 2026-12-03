import { api } from './api';
import type { ExpenseRecord, PaymentRecord } from '../types/event';

export interface EventFinancialSummary {
  eventId: number;
  eventName: string;
  allocatedBudget: number;
  totalExpenses: number;
  totalPayments: number;
  remainingBudget: number;
}

export const financeService = {
  addExpense: (eventId: number, expense: Omit<ExpenseRecord, 'id' | 'eventId'>) =>
    api.post<ExpenseRecord>(`/events/${eventId}/expenses`, expense),

  addPayment: (eventId: number, payment: Omit<PaymentRecord, 'id' | 'eventId'>) =>
    api.post<PaymentRecord>(`/events/${eventId}/payments`, payment),

  getReport: (eventId: number) =>
    api.get<EventFinancialSummary>(`/events/${eventId}/financial-report`),
};