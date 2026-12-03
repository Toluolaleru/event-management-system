import { useState } from 'react';
import { EventsPanel } from './components/EventsPanel';
import { FinancePanel } from './components/FinancePanel';
import './App.css';

type ActiveTab = 'events' | 'finance' | 'vendors';

function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('events');

  return (
    <div className="layout-shell">
      <aside className="sidebar">
        <div>
          <div className="brand-box">
            <div className="brand-icon">E</div>
            <div>
              <div className="brand-title">EventFlow</div>
              <div className="brand-subtitle">Event &amp; Budget Suite</div>
            </div>
          </div>

          <nav className="nav-list">
            <button
              type="button"
              className={`nav-item ${activeTab === 'events' ? 'active' : ''}`}
              onClick={() => setActiveTab('events')}
            >
              Events Directory
            </button>
            <button
              type="button"
              className={`nav-item ${activeTab === 'finance' ? 'active' : ''}`}
              onClick={() => setActiveTab('finance')}
            >
              Budgets &amp; Finances
            </button>
            <button
              type="button"
              className={`nav-item ${activeTab === 'vendors' ? 'active' : ''}`}
              onClick={() => setActiveTab('vendors')}
            >
              Vendors &amp; Services
            </button>
          </nav>
        </div>

        <div style={{ padding: '0.75rem', borderTop: '1px solid #f1f5f9', fontSize: '0.8rem', color: '#64748b' }}>
          Workspace Ready
        </div>
      </aside>

      <main className="main-workspace">
        <header className="topbar">
          <div>
            <h1>
              {activeTab === 'events' && 'Events Directory'}
              {activeTab === 'finance' && 'Budgets & Financial Reports'}
              {activeTab === 'vendors' && 'Vendors & Event Assignments'}
            </h1>
            <p>
              {activeTab === 'events' && 'Plan, schedule, search, and manage upcoming events.'}
              {activeTab === 'finance' && 'Track event expenses, settle payments, and monitor budget utilization.'}
              {activeTab === 'vendors' && 'Manage event vendors and assign services to active events.'}
            </p>
          </div>
        </header>

        {activeTab === 'events' && <EventsPanel />}
        {activeTab === 'finance' && <FinancePanel />}
        {activeTab === 'vendors' && (
          <div className="card">
            <h2 className="card-title">Vendors &amp; Services</h2>
            <p style={{ color: '#64748b', margin: 0 }}>
              Coming next: Add vendors, view vendor directory, assign vendors to events, and filter by service type.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;