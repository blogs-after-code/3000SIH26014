import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import EntityMatchPanel from '../components/EntityMatchPanel';
import api from '../lib/api';

const STATUS_OPTIONS = ['pending', 'approved', 'rejected', 'resolved'];

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = window.localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  if (!user) return null;

  return user.role === 'citizen' ? <CitizenDashboard user={user} /> : <StaffDashboard user={user} />;
}

// A citizen's own service requests.
function CitizenDashboard({ user }) {
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/requests/mine')
      .then((res) => setRequests(res.data))
      .catch(() => setError('Could not load your requests right now. Please try again.'));
  }, []);

  return (
    <div>
      <Navbar />
      <div className="container">
        <span className="eyebrow">Citizen Dashboard</span>
        <h2>{user.name}</h2>

        <section style={{ paddingTop: 8 }}>
          <div className="section-header" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 20 }}>My Service Requests</h2>
          </div>
          {error && <p style={{ color: 'var(--rust)' }}>{error}</p>}
          {!error && requests.length === 0 && (
            <div className="card">
              <p style={{ margin: 0, color: 'var(--slate)' }}>
                No requests yet. <a href="/search" style={{ color: 'var(--marigold-deep)' }}>Search a parcel</a> to raise one.
              </p>
            </div>
          )}
          {requests.map((r) => (
            <div key={r.id} className="card">
              <strong>{r.type}</strong> — <span className="code">{r.parcel_ulpin}</span>
              <p style={{ margin: '6px 0 0' }}>
                Status: <span className={`badge badge-${r.status}`}>{r.status}</span>
              </p>
            </div>
          ))}
        </section>

        <EntityMatchPanel />
      </div>
    </div>
  );
}

// Official/admin dashboard: analytics summary, all service requests with
// approve/reject/resolve controls, and the audit log.
function StaffDashboard({ user }) {
  const [summary, setSummary] = useState(null);
  const [requests, setRequests] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [error, setError] = useState('');
  const [loadErrors, setLoadErrors] = useState({ summary: false, requests: false, auditLog: false });

  function loadAll() {
    api
      .get('/analytics/summary')
      .then((res) => setSummary(res.data))
      .catch(() => setLoadErrors((prev) => ({ ...prev, summary: true })));
    api
      .get('/requests')
      .then((res) => setRequests(res.data))
      .catch(() => setLoadErrors((prev) => ({ ...prev, requests: true })));
    api
      .get('/audit-log')
      .then((res) => setAuditLog(res.data))
      .catch(() => setLoadErrors((prev) => ({ ...prev, auditLog: true })));
  }

  useEffect(loadAll, []);

  async function handleStatusChange(id, status) {
    setError('');
    try {
      await api.patch(`/requests/${id}/status`, { status });
      loadAll(); // refresh requests + audit log together, since the update affects both
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update request');
    }
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <span className="eyebrow">Staff Dashboard · {user.department || user.role}</span>
        <h2>{user.name}</h2>

        <section style={{ paddingTop: 8 }}>
          <div className="section-header" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 20 }}>Overview</h2>
          </div>
          {loadErrors.summary ? (
            <p style={{ color: 'var(--rust)' }}>Could not load analytics right now.</p>
          ) : summary ? (
            <div className="impact-stats" style={{ marginBottom: 8 }}>
              <div className="impact-stat"><span className="num">{summary.totalParcels}</span><span className="label">Total Parcels</span></div>
              <div className="impact-stat"><span className="num">{summary.totalRequests}</span><span className="label">Total Requests</span></div>
              <div className="impact-stat"><span className="num">{summary.requestsByStatus.pending}</span><span className="label">Pending</span></div>
              <div className="impact-stat"><span className="num">{summary.requestsByStatus.approved}</span><span className="label">Approved</span></div>
              <div className="impact-stat"><span className="num">{summary.requestsByStatus.rejected}</span><span className="label">Rejected</span></div>
              <div className="impact-stat"><span className="num">{summary.requestsByStatus.resolved}</span><span className="label">Resolved</span></div>
              <div className="impact-stat"><span className="num">{summary.taxByStatus.paid || 0}</span><span className="label">Tax Paid</span></div>
              <div className="impact-stat"><span className="num">{summary.taxByStatus.pending || 0}</span><span className="label">Tax Pending</span></div>
            </div>
          ) : (
            <p style={{ color: 'var(--slate)' }}>Loading analytics...</p>
          )}
        </section>

        <section>
          <div className="section-header" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 20 }}>Service Requests</h2>
          </div>
          {error && <p style={{ color: 'var(--rust)' }}>{error}</p>}
          {loadErrors.requests && <p style={{ color: 'var(--rust)' }}>Could not load service requests right now.</p>}
          {!loadErrors.requests && requests.length === 0 && <p style={{ color: 'var(--slate)' }}>No requests yet.</p>}
          {requests.map((r) => (
            <div key={r.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <div>
                <strong>{r.type}</strong> — <span className="code">{r.parcel_ulpin}</span>
                <p style={{ margin: '6px 0 0' }}>
                  Status: <span className={`badge badge-${r.status}`}>{r.status}</span>
                </p>
              </div>
              <select
                className="input"
                value={r.status}
                onChange={(e) => handleStatusChange(r.id, e.target.value)}
                style={{ width: 'auto' }}
              >
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          ))}
        </section>

        <section>
          <div className="section-header" style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 20 }}>Audit Log</h2>
          </div>
          {loadErrors.auditLog && <p style={{ color: 'var(--rust)' }}>Could not load the audit log right now.</p>}
          {!loadErrors.auditLog && auditLog.length === 0 && <p style={{ color: 'var(--slate)' }}>No audit entries yet.</p>}
          {auditLog.map((a) => (
            <div key={a.id} className="card">
              <strong>{a.action}</strong> on <span className="code">{a.target_record}</span>
              <p style={{ margin: '6px 0 0', color: 'var(--slate)' }}>
                By {a.user_name || 'unknown'} ({a.user_role || 'n/a'}) — {new Date(a.timestamp).toLocaleString()}
              </p>
            </div>
          ))}
        </section>

        <EntityMatchPanel />
      </div>
    </div>
  );
}
