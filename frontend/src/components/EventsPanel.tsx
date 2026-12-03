import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { eventService } from '../services/eventService';
import type { EventItem } from '../types/event';

const emptyForm: EventItem = {
  eventName: '',
  eventDate: '',
  location: '',
  category: '',
  allocatedBudget: 0,
};

export function EventsPanel() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [form, setForm] = useState<EventItem>(emptyForm);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const loadEvents = async (nameFilter = '') => {
    setLoading(true);
    setError(null);
    try {
      const data = nameFilter.trim()
        ? await eventService.findByName(nameFilter)
        : await eventService.getAll();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.eventName.trim() || !form.eventDate.trim()) {
      setError('Event name and event date are required.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setStatusMessage(null);
    try {
      await eventService.create({
        ...form,
        allocatedBudget: Number(form.allocatedBudget) || 0,
      });
      setForm(emptyForm);
      setStatusMessage('Event added successfully.');
      await loadEvents(searchQuery);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create event.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id?: number, name?: string) => {
    if (!id) return;
    setError(null);
    setStatusMessage(null);
    try {
      await eventService.delete(id);
      setStatusMessage(`Deleted "${name || `Event #${id}`}".`);
      setEvents((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete event.');
    }
  };

  const handleSearch = async (e: FormEvent) => {
    e.preventDefault();
    await loadEvents(searchQuery);
  };

  const handleClearSearch = async () => {
    setSearchQuery('');
    await loadEvents('');
  };

  return (
    <section style={{ display: 'grid', gap: '1.75rem' }}>
      {/* Add New Event */}
      <form onSubmit={handleCreate} className="card">
        <h2 className="card-title">Add New Event</h2>

        <div className="form-grid">
          <div className="field-group">
            <label htmlFor="event-name">Event Name</label>
            <input
              id="event-name"
              type="text"
              placeholder="e.g., Annual Tech Summit"
              value={form.eventName}
              onChange={(e) => setForm({ ...form, eventName: e.target.value })}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="event-date">Event Date</label>
            <input
              id="event-date"
              type="date"
              value={form.eventDate}
              onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="event-location">Location</label>
            <input
              id="event-location"
              type="text"
              placeholder="e.g., Toronto Convention Centre"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="event-category">Category</label>
            <input
              id="event-category"
              type="text"
              placeholder="e.g., Corporate, Wedding"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
          </div>

          <div className="field-group">
            <label htmlFor="event-budget">Allocated Budget ($)</label>
            <input
              id="event-budget"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.allocatedBudget || ''}
              onChange={(e) =>
                setForm({ ...form, allocatedBudget: Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
          <button type="submit" className="btn-primary" disabled={submitting}>
            {submitting ? 'Saving...' : '+ Add Event'}
          </button>
        </div>
      </form>

      {/* Events Directory */}
      <div className="card" style={{ display: 'grid', gap: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <h2 className="card-title" style={{ margin: 0 }}>
            Events
          </h2>

          <form
            onSubmit={handleSearch}
            style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}
          >
            <input
              type="text"
              placeholder="Search by event name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ width: '240px' }}
            />
            <button type="submit" className="btn-secondary">
              Search
            </button>
            {searchQuery && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleClearSearch}
              >
                Reset
              </button>
            )}
          </form>
        </div>

        {statusMessage && <div className="alert-success">{statusMessage}</div>}
        {error && <div className="alert-error">{error}</div>}

        {loading ? (
          <p style={{ color: '#64748b', margin: 0 }}>Loading events...</p>
        ) : events.length === 0 ? (
          <p style={{ color: '#64748b', margin: 0, padding: '1rem 0' }}>
            No events found. Add your first event above to get started.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Category</th>
                  <th>Budget</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.id ?? ev.eventName}>
                    <td style={{ fontWeight: 600 }}>{ev.eventName}</td>
                    <td>{ev.eventDate}</td>
                    <td>{ev.location || '—'}</td>
                    <td>{ev.category || '—'}</td>
                    <td>
                      $
                      {Number(ev.allocatedBudget).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                      })}
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-danger"
                        onClick={() => handleDelete(ev.id, ev.eventName)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}