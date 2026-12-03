import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { eventService } from '../services/eventService';
import { financeService } from '../services/financeService';
import type { EventItem } from '../types/event';

export function FinancePanel() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<number | ''>('');
  const [expenseDesc, setExpenseDesc] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [paymentDesc, setPaymentDesc] = useState('');
  const [paymentAmount, setPaymentAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await eventService.getAll();
      setEvents(data);
      if (data.length > 0 && selectedEventId === '' && data[0].id) {
        setSelectedEventId(data[0].id);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load events.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  const selectedEvent = events.find((e) => e.id === Number(selectedEventId));

  const totalExpenses = (selectedEvent?.expenses ?? []).reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );
  const totalPayments = (selectedEvent?.payments ?? []).reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );
  const allocatedBudget = Number(selectedEvent?.allocatedBudget || 0);
  const remainingBudget = allocatedBudget - totalExpenses;
  const utilizationPct =
    allocatedBudget > 0 ? Math.min(100, Math.round((totalExpenses / allocatedBudget) * 100)) : 0;

  const handleAddExpense = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEvent?.id || !expenseDesc.trim() || Number(expenseAmount) <= 0) return;

    setError(null);
    setStatusMessage(null);
    try {
      await financeService.addExpense(selectedEvent.id, {
        description: expenseDesc.trim(),
        amount: Number(expenseAmount),
      });
      setExpenseDesc('');
      setExpenseAmount('');
      setStatusMessage('Expense recorded.');
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add expense.');
    }
  };

  const handleAddPayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedEvent?.id || !paymentDesc.trim() || Number(paymentAmount) <= 0) return;

    setError(null);
    setStatusMessage(null);
    try {
      await financeService.addPayment(selectedEvent.id, {
        description: paymentDesc.trim(),
        amount: Number(paymentAmount),
      });
      setPaymentDesc('');
      setPaymentAmount('');
      setStatusMessage('Payment recorded.');
      await loadEvents();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to record payment.');
    }
  };

  if (loading && events.length === 0) {
    return <p style={{ color: '#64748b' }}>Loading financial workspace...</p>;
  }

  return (
    <section style={{ display: 'grid', gap: '1.5rem' }}>
      {/* Event Selector Bar */}
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h2 className="card-title">Event Financial Workspace</h2>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.85rem', color: '#64748b' }}>
            Select an event to log expenses, record payments, and inspect budget health.
          </p>
        </div>

        <div style={{ minWidth: '260px' }}>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(Number(e.target.value))}
          >
            {events.length === 0 && <option value="">No events available</option>}
            {events.map((ev) => (
              <option key={ev.id} value={ev.id}>
                {ev.eventName} ({ev.eventDate})
              </option>
            ))}
          </select>
        </div>
      </div>

      {statusMessage && <div className="alert-success">{statusMessage}</div>}
      {error && <div className="alert-error">{error}</div>}

      {selectedEvent && (
        <>
          {/* Financial & Budget Report KPI Cards (Menu #5) */}
          <div className="kpi-grid">
            <div className="kpi-card">
              <div className="kpi-label">Allocated Budget</div>
              <div className="kpi-value">${allocatedBudget.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              <div className="kpi-sub">Approved event ceiling</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Total Expenses</div>
              <div className="kpi-value">${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${utilizationPct}%`,
                    backgroundColor: remainingBudget < 0 ? '#dc2626' : '#2563eb',
                  }}
                />
              </div>
              <div className="kpi-sub">{utilizationPct}% of budget used</div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Payments Settled</div>
              <div className="kpi-value">${totalPayments.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
              <div className="kpi-sub">
                Unpaid balance: ${Math.max(0, totalExpenses - totalPayments).toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Remaining Budget</div>
              <div
                className="kpi-value"
                style={{ color: remainingBudget < 0 ? '#dc2626' : '#047857' }}
              >
                ${remainingBudget.toLocaleString(undefined, { minimumFractionDigits: 2 })}
              </div>
              <div className="kpi-sub">
                {remainingBudget < 0 ? 'Over budget' : 'Within budget'}
              </div>
            </div>
          </div>

          {/* Add Expense (Menu #3) & Record Payment (Menu #4) */}
          <div className="two-col-grid">
            <form onSubmit={handleAddExpense} className="card">
              <h3 className="card-title" style={{ marginBottom: '1rem' }}>
                Add Expense
              </h3>
              <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1rem' }}>
                <div className="field-group">
                  <label>Expense Description</label>
                  <input
                    type="text"
                    placeholder="e.g., Venue deposit, Catering, AV Setup"
                    value={expenseDesc}
                    onChange={(e) => setExpenseDesc(e.target.value)}
                    required
                  />
                </div>
                <div className="field-group">
                  <label>Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={expenseAmount}
                    onChange={(e) => setExpenseAmount(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary">
                + Log Expense
              </button>
            </form>

            <form onSubmit={handleAddPayment} className="card">
              <h3 className="card-title" style={{ marginBottom: '1rem' }}>
                Record Payment
              </h3>
              <div style={{ display: 'grid', gap: '0.85rem', marginBottom: '1rem' }}>
                <div className="field-group">
                  <label>Payment Note / Reference</label>
                  <input
                    type="text"
                    placeholder="e.g., Wire transfer #104, Deposit paid"
                    value={paymentDesc}
                    onChange={(e) => setPaymentDesc(e.target.value)}
                    required
                  />
                </div>
                <div className="field-group">
                  <label>Amount ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="0.00"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button type="submit" className="btn-primary">
                + Record Payment
              </button>
            </form>
          </div>

          {/* Expense & Payment Ledger Tables */}
          <div className="two-col-grid">
            <div className="card">
              <h3 className="card-title" style={{ marginBottom: '1rem' }}>
                Recorded Expenses ({selectedEvent.expenses?.length ?? 0})
              </h3>
              {!selectedEvent.expenses || selectedEvent.expenses.length === 0 ? (
                <p style={{ color: '#64748b', margin: 0, fontSize: '0.9rem' }}>
                  No expenses logged for this event yet.
                </p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Description</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedEvent.expenses.map((exp, idx) => (
                      <tr key={exp.id ?? idx}>
                        <td>{exp.description}</td>
                        <td style={{ fontWeight: 600 }}>
                          ${Number(exp.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            <div className="card">
              <h3 className="card-title" style={{ marginBottom: '1rem' }}>
                Recorded Payments ({selectedEvent.payments?.length ?? 0})
              </h3>
              {!selectedEvent.payments || selectedEvent.payments.length === 0 ? (
                <p style={{ color: '#64748b', margin: 0, fontSize: '0.9rem' }}>
                  No payments recorded for this event yet.
                </p>
              ) : (
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Reference</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedEvent.payments.map((pay, idx) => (
                      <tr key={pay.id ?? idx}>
                        <td>{pay.description}</td>
                        <td style={{ fontWeight: 600, color: '#047857' }}>
                          ${Number(pay.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}