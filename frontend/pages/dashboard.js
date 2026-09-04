import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import EntityMatchPanel from '../components/EntityMatchPanel';
import api from '../lib/api';
import { useLang } from '../lib/i18n';

const STATUS_OPTIONS = ['pending', 'approved', 'rejected', 'resolved'];

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = window.localStorage.getItem('user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (e) {}
    }
  }, []);

  if (!user) {
    return (
      <div>
        <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <h2>Please log in to view your dashboard</h2>
          <div style={{ marginTop: 20 }}>
            <Link href="/login" className="btn btn-primary">
              Log In →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return user.role === 'citizen' ? <CitizenDashboard user={user} /> : <StaffDashboard user={user} />;
}

// A citizen's personal dashboard
function CitizenDashboard({ user }) {
  const { isHindi } = useLang();
  const [requests, setRequests] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/requests/mine')
      .then((res) => setRequests(res.data))
      .catch(() => setError(isHindi ? 'आवेदन लोड करने में समस्या आई।' : 'Could not load your requests right now.'));
  }, [isHindi]);

  return (
    <div>
      <Head>
        <title>
          {isHindi ? `नागरिक डैशबोर्ड — ${user.name}` : `Citizen Dashboard — ${user.name}`}
        </title>
      </Head>

      <div className="container" style={{ paddingTop: 28, paddingBottom: 80 }}>
        {/* Feature Header */}
        <div style={{ marginBottom: 28 }}>
          <span className="badge" style={{ background: 'var(--badge-positive-bg)', color: 'var(--badge-positive-fg)', marginBottom: 8 }}>
            {isHindi ? 'नागरिक स्वावलंबन पोर्टल' : 'Citizen Land Records & Services Portal'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '6px 0 10px', color: 'var(--ink)' }}>
            {isHindi ? `स्वागतम्, ${user.name}` : `Welcome, ${user.name}`}
          </h1>
          <p style={{ color: 'var(--slate)', maxWidth: 840, fontSize: 15, lineHeight: 1.6, margin: 0 }}>
            {isHindi
              ? 'आपके नाम से जुड़े सभी भूखंडों के अभिलेख देखें, दाखिल-खारिज व प्रमाणपत्र आवेदनों की स्थिति ट्रैक करें और एआई विधिक मार्गदर्शन प्राप्त करें।'
              : 'Access all land parcels linked to your digital identity, monitor real-time mutation progress, and review certified revenue records.'}
          </p>
        </div>

        {/* Quick Access Services Action Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 32 }}>
          <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>GIS MAP</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? 'जीआईएस भू-नक्शा खोजें' : 'Explore Cadastral GIS Map'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: '0 0 14px', lineHeight: 1.5 }}>
              {isHindi ? 'किसी भी खेत या प्लॉट की सीमाएं और 8-स्तरीय विवरण नक्शे पर देखें।' : 'View vector boundary coordinates and public cadastral records.'}
            </p>
            <Link href="/search" className="btn btn-outline btn-sm">
              {isHindi ? 'भू-नक्शा खोलें →' : 'Open GIS Map →'}
            </Link>
          </div>

          <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>SERVICES</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? 'नई सेवा हेतु आवेदन करें' : 'Apply for Land Services'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: '0 0 14px', lineHeight: 1.5 }}>
              {isHindi ? 'दाखिल-खारिज, भारमुक्त प्रमाण पत्र (EC) अथवा खतौनी नकल।' : 'File online mutation, encumbrance certificates, and title copies.'}
            </p>
            <Link href="/services" className="btn btn-outline btn-sm">
              {isHindi ? 'सेवाएं देखें →' : 'Apply Services →'}
            </Link>
          </div>

          <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>LEGAL HUB</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? 'विधिक केंद्र व एआई' : 'Legal Knowledge Hub'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: '0 0 14px', lineHeight: 1.5 }}>
              {isHindi ? 'भूमि कानून, रजिस्ट्री शब्दावली और भूमिसहायक एआई परामर्श।' : 'Indian land laws, pre-purchase checklist, and citizen FAQs.'}
            </p>
            <Link href="/knowledge-hub" className="btn btn-outline btn-sm">
              {isHindi ? 'विधिक केंद्र खोलें →' : 'Open Legal Hub →'}
            </Link>
          </div>
        </div>

        {/* My Service Requests Section */}
        <section style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 20, margin: 0, color: 'var(--ink)' }}>
              {isHindi ? 'मेरे सेवा अनुरोध एवं आवेदन स्थिति' : 'My Service Requests & Application Tracking'}
            </h2>
            <Link href="/services" className="btn btn-primary btn-sm">
              {isHindi ? '+ नया आवेदन भरें' : '+ New Application'}
            </Link>
          </div>

          {error && <p style={{ color: 'var(--rust)' }}>{error}</p>}
          {!error && requests.length === 0 && (
            <div className="card" style={{ padding: 24, textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <p style={{ margin: 0, color: 'var(--slate)' }}>
                {isHindi ? 'वर्तमान में कोई सक्रिय अनुरोध नहीं है।' : 'No requests yet.'}{' '}
                <Link href="/services" style={{ color: 'var(--marigold-deep)', fontWeight: 600 }}>
                  {isHindi ? 'नया आवेदन करें' : 'Submit a request'}
                </Link>.
              </p>
            </div>
          )}

          {requests.map((r) => (
            <div
              key={r.id}
              className="card"
              style={{
                padding: 18,
                marginBottom: 12,
                background: 'var(--surface)',
                border: '1px solid var(--slate-light)',
                borderRadius: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>{r.type}</strong> —{' '}
                <span className="code" style={{ fontSize: 13 }}>{r.parcel_ulpin}</span>
                <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--slate)' }}>
                  {isHindi ? 'आवेदन स्थिति:' : 'Status:'}{' '}
                  <span className={`badge badge-${r.status}`}>{r.status}</span>
                </p>
              </div>
              <Link href={`/parcel/${r.parcel_ulpin}`} className="btn btn-outline btn-sm">
                {isHindi ? 'भूखंड विवरण देखें →' : 'View Parcel →'}
              </Link>
            </div>
          ))}
        </section>

        {/* Entity Match Panel */}
        <div className="card" style={{ padding: 24, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 14 }}>
          <EntityMatchPanel />
        </div>
      </div>
    </div>
  );
}

// Staff/Admin Dashboard
function StaffDashboard({ user }) {
  const { isHindi } = useLang();
  const [summary, setSummary] = useState(null);
  const [requests, setRequests] = useState([]);
  const [auditLog, setAuditLog] = useState([]);
  const [error, setError] = useState('');

  function loadAll() {
    api.get('/analytics/summary').then((res) => setSummary(res.data)).catch(() => {});
    api.get('/requests').then((res) => setRequests(res.data)).catch(() => {});
    api.get('/audit-log').then((res) => setAuditLog(res.data)).catch(() => {});
  }

  useEffect(loadAll, []);

  async function handleStatusChange(id, status) {
    setError('');
    try {
      await api.patch(`/requests/${id}/status`, { status });
      loadAll();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update request');
    }
  }

  return (
    <div>
      <Head>
        <title>{isHindi ? 'विभागीय डैशबोर्ड' : 'Official Dashboard'}</title>
      </Head>

      <div className="container" style={{ paddingTop: 28, paddingBottom: 80 }}>
        {/* Feature Header */}
        <div style={{ marginBottom: 28 }}>
          <span className="badge" style={{ background: 'var(--badge-pending-bg)', color: 'var(--badge-pending-fg)', marginBottom: 8 }}>
            {isHindi ? 'विभागीय प्रशासनिक कार्यक्षेत्र' : 'Departmental Administrative Operations'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '6px 0 10px', color: 'var(--ink)' }}>
            {user.name} <span style={{ fontSize: 18, color: 'var(--slate)' }}>({user.department || user.role})</span>
          </h1>
          <p style={{ color: 'var(--slate)', maxWidth: 840, fontSize: 15, lineHeight: 1.6, margin: 0 }}>
            {isHindi
              ? 'आवेदनों की समीक्षा करें, स्थिति अद्यतन करें और विभागीय ऑडिट ट्रेल का निरीक्षण करें।'
              : 'Review citizen mutation files, update application statuses, and inspect tamper-proof audit trails.'}
          </p>
        </div>

        {summary && (
          <div className="impact-stats" style={{ marginBottom: 32 }}>
            <div className="impact-stat">
              <span className="num">{summary.totalParcels}</span>
              <span className="label">{isHindi ? 'कुल भूखंड' : 'Total Parcels'}</span>
            </div>
            <div className="impact-stat">
              <span className="num">{summary.totalRequests}</span>
              <span className="label">{isHindi ? 'कुल अनुरोध' : 'Total Requests'}</span>
            </div>
            <div className="impact-stat">
              <span className="num">{summary.requestsByStatus?.pending || 0}</span>
              <span className="label">{isHindi ? 'प्रक्रियाधीन' : 'Pending'}</span>
            </div>
            <div className="impact-stat">
              <span className="num">{summary.requestsByStatus?.approved || 0}</span>
              <span className="label">{isHindi ? 'स्वीकृत' : 'Approved'}</span>
            </div>
            <div className="impact-stat">
              <span className="num">{summary.taxByStatus?.paid || 0}</span>
              <span className="label">{isHindi ? 'कर जमा' : 'Tax Paid'}</span>
            </div>
          </div>
        )}

        {/* Requests Queue */}
        <section style={{ marginBottom: 36 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 20, margin: 0, color: 'var(--ink)' }}>
              {isHindi ? 'सेवा आवेदन समीक्षा कतार' : 'Service Request Processing'}
            </h2>
            <Link href="/admin" className="btn btn-outline btn-sm">
              {isHindi ? 'विस्तृत ऑडिट पोर्टल खोलें →' : 'Full Audit Portal →'}
            </Link>
          </div>

          {error && <p style={{ color: 'var(--rust)' }}>{error}</p>}
          {requests.map((r) => (
            <div
              key={r.id}
              className="card"
              style={{
                padding: 18,
                marginBottom: 12,
                background: 'var(--surface)',
                border: '1px solid var(--slate-light)',
                borderRadius: 12,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>{r.type}</strong> —{' '}
                <span className="code" style={{ fontSize: 13 }}>{r.parcel_ulpin}</span>
                <p style={{ margin: '6px 0 0', fontSize: 12, color: 'var(--slate)' }}>
                  {isHindi ? 'स्थिति:' : 'Status:'} <span className={`badge badge-${r.status}`}>{r.status}</span>
                </p>
              </div>
              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <select
                  className="input"
                  value={r.status}
                  onChange={(e) => handleStatusChange(r.id, e.target.value)}
                  style={{ width: 'auto', fontSize: 13 }}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
                <Link href={`/parcel/${r.parcel_ulpin}`} className="btn btn-outline btn-sm">
                  {isHindi ? 'जांचें' : 'Inspect'}
                </Link>
              </div>
            </div>
          ))}
        </section>

        {/* Audit Log Table */}
        <section style={{ marginBottom: 36 }}>
          <h2 style={{ fontSize: 20, margin: '0 0 16px', color: 'var(--ink)' }}>
            {isHindi ? 'प्रशासनिक ऑडिट ट्रेल' : 'Administrative Audit Trail'}
          </h2>
          {auditLog.map((a) => (
            <div key={a.id} className="card" style={{ padding: 14, marginBottom: 8, background: 'var(--surface)', borderRadius: 10, border: '1px solid var(--slate-light)' }}>
              <strong>{a.action}</strong> on <span className="code">{a.target_record}</span>
              <p style={{ margin: '4px 0 0', color: 'var(--slate)', fontSize: 12 }}>
                By {a.user_name || 'officer'} — {new Date(a.timestamp).toLocaleString()}
              </p>
            </div>
          ))}
        </section>

        <div className="card" style={{ padding: 24, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 14 }}>
          <EntityMatchPanel />
        </div>
      </div>
    </div>
  );
}
