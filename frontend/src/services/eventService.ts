import { api } from './api';
import type { EventItem } from '../types/event';

export const eventService = {
  getAll: () => api.get<EventItem[]>('/events'),

  create: (event: EventItem) => api.post<EventItem>('/events', event),

  delete: (id: number) => api.delete<void>(`/events/${id}`),

  findByName: (name: string) =>
    api.get<EventItem[]>(`/events?name=${encodeURIComponent(name.trim())}`),
};