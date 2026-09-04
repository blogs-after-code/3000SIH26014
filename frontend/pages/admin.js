import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useLang } from '../lib/i18n';
import api from '../lib/api';
import AccessRestrictedNotice from '../components/AccessRestrictedNotice';

export default function AdminPage() {
  const { isHindi } = useLang();

  const [user, setUser] = useState(null);
  const [requests, setRequests] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  useEffect(() => {
    loadAdminData();
  }, []);

  async function loadAdminData() {
    setLoading(true);
    setError('');

    // Check localStorage user
    let currentUser = null;
    if (typeof window !== 'undefined') {
      const stored = window.localStorage.getItem('user');
      if (stored) {
        try {
          currentUser = JSON.parse(stored);
        } catch (e) {}
      }
    }
    setUser(currentUser);

    try {
      const [reqRes, auditRes] = await Promise.all([
        api.get('/requests').catch(() => ({ data: [] })),
        api.get('/audit').catch(() => ({ data: [] })),
      ]);
      setRequests(reqRes.data || []);
      setAuditLogs(auditRes.data || []);
    } catch (err) {
      console.error(err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleStatusChange(id, nextStatus) {
    setActionSuccess('');
    try {
      await api.patch(`/requests/${id}/status`, { status: nextStatus });
      setActionSuccess(
        isHindi
          ? `अनुरोध #${id} को सफलतापूर्वक '${nextStatus}' में अद्यतन किया गया।`
          : `Request #${id} updated to '${nextStatus}' successfully.`
      );
      loadAdminData();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to update status');
    }
  }

  // Demo bypass: if not logged in as official/admin, give option to simulate official session
  function simulateOfficial() {
    const demoOfficial = {
      id: 99,
      name: 'Dr. Vivek Sharma (Revenue Officer)',
      email: 'ro.varanasi@bhoomigrid.gov.in',
      role: 'official',
      department: 'Revenue & Land Records',
    };
    window.localStorage.setItem('user', JSON.stringify(demoOfficial));
    setUser(demoOfficial);
  }

  return (
    <>
      <Head>
        <title>
          {isHindi ? 'विभागीय पोर्टल व ऑडिट — भूमिग्रिड' : 'Official Portal & Audit — BhoomiGrid'}
        </title>
      </Head>

      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '36px 20px 80px' }}>
        {/* Breadcrumb Navigation */}
        <div style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--slate)', marginBottom: 16 }}>
          <Link href="/" style={{ color: 'var(--slate)', textDecoration: 'none' }}>
            {isHindi ? 'होम' : 'Home'}
          </Link>
          <span>/</span>
          <span style={{ color: 'var(--ink)', fontWeight: 600 }}>
            {isHindi ? 'विभागीय कार्यक्षेत्र' : 'Official Workspace'}
          </span>
        </div>

        {/* Feature Header */}
        <div style={{ marginBottom: 32 }}>
          <span
            className="badge"
            style={{
              background: 'var(--badge-pending-bg)',
              color: 'var(--badge-pending-fg)',
              marginBottom: 10,
              fontSize: 12,
              letterSpacing: '0.04em',
            }}
          >
            {isHindi ? 'अंतर-विभागीय प्रशासनिक शासन' : 'Inter-Departmental Administrative Governance'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '8px 0 12px', color: 'var(--ink)' }}>
            {isHindi ? 'विभागीय अधिकारी कार्यक्षेत्र एवं लेखा परीक्षा' : 'Department Official Workspace & Audit Management'}
          </h1>
          <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 880, lineHeight: 1.6, margin: 0 }}>
            {isHindi
              ? 'तहसीलदार, उप-निबंधक (SRO) एवं नगर योजनाकारों के लिए अधिकृत कार्यक्षेत्र। दाखिल-खारिज व प्रमाणपत्र आवेदनों की 360° जांच करें और प्रत्येक निर्णय को अपरिवर्तनीय ऑडिट ट्रेल में दर्ज करें।'
              : 'Dedicated console for Revenue Officers, Sub-Registrars, and Urban Planners. Review citizen mutation requests against 8-layer records and satellite verification with permanent audit logging.'}
          </p>
        </div>

        {/* Point-wise Sub-Features in Easy Language */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16,
            marginBottom: 36,
          }}
        >
          <div
            className="card"
            style={{
              padding: 20,
              background: 'var(--surface)',
              border: '1px solid var(--slate-light)',
              borderRadius: 14,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 01</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '1. विभागीय समीक्षा कतार' : '1. Department Review Queue'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'अधिकारी अपने विभाग और क्षेत्र के लंबित आवेदनों को एक स्थान पर देखते हैं।'
                : 'Role-scoped queue where revenue and registration officers process incoming citizen files.'}
            </p>
          </div>

          <div
            className="card"
            style={{
              padding: 20,
              background: 'var(--surface)',
              border: '1px solid var(--slate-light)',
              borderRadius: 14,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 02</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '2. अपरिवर्तनीय ऑडिट ट्रेल' : '2. Tamper-Proof Audit Log'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'प्रत्येक अनुमोदन अथवा निरस्तीकरण अधिकारी की आईडी और समय के साथ स्थायी सुरक्षित होता है।'
                : 'Every record edit, approval, and objection is logged permanently with cryptographic timestamps.'}
            </p>
          </div>

          <div
            className="card"
            style={{
              padding: 20,
              background: 'var(--surface)',
              border: '1px solid var(--slate-light)',
              borderRadius: 14,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 03</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '3. बहु-विभागीय सत्यापन' : '3. Cross-Layer Verification'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'आवेदन स्वीकृत करने से पहले उपग्रह परिवर्तन और बैंक बंधक की एक-क्लिक में जांच।'
                : 'Cross-checks applicant claims against live satellite change detection and banking liens.'}
            </p>
          </div>

          <div
            className="card"
            style={{
              padding: 20,
              background: 'var(--surface)',
              border: '1px solid var(--slate-light)',
              borderRadius: 14,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 04</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '4. प्रशासनिक निस्तारण दर' : '4. Disposal Rate Analytics'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'समय सीमा के भीतर निस्तारित आवेदनों और नागरिक संतुष्टि का जिलावार विश्लेषण।'
                : 'Transparent service delivery metrics tracking disposal velocity across tehsils.'}
            </p>
          </div>
        </div>

        {/* Access Restriction Check */}
        {(!user || user.role === 'citizen') && (
          <div style={{ marginBottom: 32 }}>
            <AccessRestrictedNotice requiredRole="official / admin" />
            <div style={{ textAlign: 'center', marginTop: 12 }}>
              <button onClick={simulateOfficial} className="btn btn-sm btn-outline">
                {isHindi ? 'डेमो: अधिकारी मोड सक्रिय करें' : 'Demo: Switch to Official Mode'}
              </button>
            </div>
          </div>
        )}

        {/* Official Workspace View */}
        {user && user.role !== 'citizen' && (
          <div>
            {/* Officer Profile Banner */}
            <div
              className="card"
              style={{
                padding: 20,
                background: 'var(--surface)',
                border: '1px solid var(--teal)',
                borderRadius: 14,
                marginBottom: 28,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div>
                <span className="badge" style={{ background: 'var(--badge-positive-bg)', color: 'var(--badge-positive-fg)', marginBottom: 4 }}>
                  {isHindi ? 'अधिकृत विभागीय अधिकारी' : 'Authorized Department Official'}
                </span>
                <h3 style={{ fontSize: 18, margin: '4px 0', color: 'var(--ink)' }}>
                  {user.name}
                </h3>
                <div style={{ fontSize: 13, color: 'var(--slate)' }}>
                  {user.email} · {user.department || 'Revenue & Land Records'}
                </div>
              </div>
              <button
                onClick={() => {
                  window.localStorage.removeItem('user');
                  setUser(null);
                }}
                className="btn btn-outline btn-sm"
              >
                {isHindi ? 'अधिकारी सत्र समाप्त करें' : 'Exit Official Session'}
              </button>
            </div>

            {actionSuccess && (
              <div
                className="card"
                style={{
                  padding: 14,
                  background: 'var(--badge-positive-bg)',
                  color: 'var(--badge-positive-fg)',
                  borderRadius: 10,
                  marginBottom: 20,
                  fontWeight: 600,
                }}
              >
                {actionSuccess}
              </div>
            )}

            {/* Pending Requests Queue */}
            <div style={{ marginBottom: 36 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h2 style={{ fontSize: 20, margin: 0, color: 'var(--ink)' }}>
                  {isHindi ? 'नागरिक सेवा आवेदन समीक्षा कतार' : 'Citizen Service Application Queue'}
                </h2>
                <span className="badge" style={{ fontSize: 12 }}>
                  {requests.length} {isHindi ? 'कुल आवेदन' : 'Total Requests'}
                </span>
              </div>

              {requests.length === 0 && (
                <div className="card" style={{ padding: 24, textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                  <p style={{ margin: 0, color: 'var(--slate)' }}>
                    {isHindi ? 'वर्तमान में कोई लंबित आवेदन नहीं है।' : 'No pending applications in the queue.'}
                  </p>
                </div>
              )}

              {requests.map((r) => (
                <div
                  key={r.id}
                  className="card"
                  style={{
                    padding: 20,
                    marginBottom: 12,
                    background: 'var(--surface)',
                    border: '1px solid var(--slate-light)',
                    borderRadius: 14,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 16,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4 }}>
                      <span className="badge" style={{ fontSize: 11 }}>REQ-{r.id}</span>
                      <strong style={{ fontSize: 16, color: 'var(--ink)' }}>{r.type}</strong>
                      <span className={`badge badge-${r.status}`} style={{ fontSize: 11 }}>
                        {r.status}
                      </span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--slate)' }}>
                      ULPIN: <span style={{ fontFamily: 'var(--font-mono)' }}>{r.parcel_ulpin}</span> ·{' '}
                      {isHindi ? 'दिनांक:' : 'Date:'} {new Date(r.created_at || Date.now()).toLocaleDateString()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <Link href={`/parcel/${r.parcel_ulpin}`} className="btn btn-outline btn-sm">
                      {isHindi ? 'भूखंड जांचें →' : 'Inspect Parcel →'}
                    </Link>
                    {r.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(r.id, 'approved')}
                          className="btn btn-sm"
                          style={{ background: 'var(--teal)', color: '#ffffff', borderColor: 'var(--teal)' }}
                        >
                          {isHindi ? 'स्वीकृत करें' : 'Approve'}
                        </button>
                        <button
                          onClick={() => handleStatusChange(r.id, 'rejected')}
                          className="btn btn-sm"
                          style={{ background: 'var(--rust)', color: '#ffffff', borderColor: 'var(--rust)' }}
                        >
                          {isHindi ? 'अस्वीकृत करें' : 'Reject'}
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Immutable Audit Log Table */}
            <div>
              <h2 style={{ fontSize: 20, margin: '0 0 16px', color: 'var(--ink)' }}>
                {isHindi ? 'अपरिवर्तनीय प्रशासनिक ऑडिट ट्रेल' : 'Tamper-Proof Audit Trail (audit_log)'}
              </h2>

              <div
                className="card"
                style={{
                  padding: 0,
                  overflow: 'hidden',
                  background: 'var(--surface)',
                  border: '1px solid var(--slate-light)',
                  borderRadius: 14,
                }}
              >
                <div style={{ overflowX: 'auto' }}>
                  <table className="table" style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                    <thead>
                      <tr style={{ background: 'var(--page-bg)', textAlign: 'left', borderBottom: '1px solid var(--slate-light)' }}>
                        <th style={{ padding: '12px 16px' }}>{isHindi ? 'लॉग आईडी' : 'Log ID'}</th>
                        <th style={{ padding: '12px 16px' }}>{isHindi ? 'अधिकारी' : 'Officer'}</th>
                        <th style={{ padding: '12px 16px' }}>{isHindi ? 'विधिक कार्यवाही' : 'Action'}</th>
                        <th style={{ padding: '12px 16px' }}>{isHindi ? 'लक्षित अभिलेख' : 'Target Record'}</th>
                        <th style={{ padding: '12px 16px' }}>{isHindi ? 'समय व दिनांक' : 'Timestamp'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.length === 0 && (
                        <tr>
                          <td colSpan={5} style={{ padding: 20, textAlign: 'center', color: 'var(--slate)' }}>
                            {isHindi ? 'कोई ऑडिट प्रविष्टि उपलब्ध नहीं है।' : 'No audit records logged yet.'}
                          </td>
                        </tr>
                      )}
                      {auditLogs.map((log) => (
                        <tr key={log.id} style={{ borderBottom: '1px solid var(--slate-light)' }}>
                          <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)' }}>#{log.id}</td>
                          <td style={{ padding: '12px 16px' }}>{log.officer_name || `User #${log.user_id}`}</td>
                          <td style={{ padding: '12px 16px' }}>
                            <span className="badge" style={{ fontSize: 11 }}>{log.action}</span>
                          </td>
                          <td style={{ padding: '12px 16px', fontFamily: 'var(--font-mono)' }}>{log.target_record}</td>
                          <td style={{ padding: '12px 16px', color: 'var(--slate)' }}>
                            {new Date(log.timestamp || Date.now()).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
