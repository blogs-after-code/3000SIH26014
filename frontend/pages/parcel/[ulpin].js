import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../../components/Navbar';
import FraudRiskCard from '../../components/FraudRiskCard';
import ChangeDetectionCard from '../../components/ChangeDetectionCard';
import api from '../../lib/api';

export default function ParcelDetail() {
  const router = useRouter();
  const { ulpin } = router.query;
  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (!ulpin) return;
    api
      .get(`/parcels/${ulpin}`)
      .then((res) => setData(res.data))
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true);
        else setLoadError('Could not load this parcel right now. Please try again.');
      });
  }, [ulpin]);

  useEffect(() => {
    const stored = window.localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  if (notFound) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <span className="eyebrow">Not Found</span>
          <h2>No parcel with ULPIN "{ulpin}"</h2>
          <p style={{ color: 'var(--slate)' }}>Double-check the ID, or try a new search.</p>
          <a className="btn" href="/search">Back to Search</a>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div>
        <Navbar />
        <div className="container">
          <p style={{ color: 'var(--rust)' }}>{loadError}</p>
        </div>
      </div>
    );
  }

  if (!data) return <div className="container">Loading...</div>;

  const { parcel, ror, registration, zoning, building, encumbrance, disputes, utilities, tax } = data;

  const sources = [
    { label: 'Revenue / RoR', ok: ror.length > 0 },
    { label: 'Registration Dept.', ok: registration.length > 0 },
    { label: 'Planning / Zoning', ok: zoning.length > 0 },
    { label: 'Building Authority', ok: building.length > 0 },
    { label: 'Banking / Encumbrance', ok: encumbrance.length > 0 },
    { label: 'Courts / Disputes', ok: disputes.length > 0 },
    { label: 'Utilities', ok: utilities.length > 0 },
    { label: 'Municipal Tax', ok: tax.length > 0 },
  ];

  return (
    <div>
      <Navbar />
      <div className="container">
        <span className="eyebrow">Unified Parcel View · {sources.filter((s) => s.ok).length} connected systems</span>
        <span className="code" style={{ fontSize: 15, display: 'block', marginTop: 6 }}>{parcel.ulpin}</span>
        <h2 style={{ marginTop: 8 }}>{parcel.district}, {parcel.state}</h2>
        <p style={{ color: 'var(--slate)' }}>{parcel.area} sq.m</p>

        {/* Makes explicit that this page = one parcel, pulled live from N department systems —
            not a single property record — per the SIH brief's interoperability framing. */}
        <div className="sources-strip">
          {sources.map((s) => (
            <span key={s.label} className={`source-chip ${s.ok ? 'source-chip-ok' : ''}`}>
              {s.ok ? '✓' : '·'} {s.label}
            </span>
          ))}
        </div>

        <div className="layer-grid">
          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>Essential Layer · Revenue Dept.</span>
            <h3>Ownership (Record of Rights)</h3>
            {ror.length === 0 && <p style={{ color: 'var(--slate)' }}>No RoR record on file.</p>}
            {ror.map((r) => (
              <p key={r.id}>{r.owner_name} — {r.ownership_type} ({r.share})</p>
            ))}
          </div>

          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>Essential Layer · Registration Dept.</span>
            <h3>Registration</h3>
            {registration.length === 0 && <p style={{ color: 'var(--slate)' }}>No registration on file.</p>}
            {registration.map((r) => (
              <p key={r.id}>{r.transaction_type} — {r.parties}<br />
                <span className="code" style={{ marginTop: 4, display: 'inline-block' }}>{r.doc_ref}</span> · {r.transaction_date}</p>
            ))}
          </div>

          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>Essential Layer · Planning Dept.</span>
            <h3>Zoning &amp; Land Use</h3>
            {zoning.length === 0 && <p style={{ color: 'var(--slate)' }}>No zoning record on file.</p>}
            {zoning.map((z) => (
              <p key={z.id}>{z.land_use_type} — {z.master_plan_ref}</p>
            ))}
          </div>

          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>Essential Layer · Building Authority</span>
            <h3>Building Permission</h3>
            {building.length === 0 && <p style={{ color: 'var(--slate)' }}>No building permission record.</p>}
            {building.map((b) => (
              <p key={b.id}>
                <span className={`badge ${b.status === 'approved' ? 'badge-approved' : 'badge-pending'}`}>{b.status.replace('_', ' ')}</span>
                {b.doc_ref && <> — <span className="code">{b.doc_ref}</span></>}
              </p>
            ))}
          </div>

          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>Use-Case Layer · Banking</span>
            <h3>Encumbrance / Mortgage</h3>
            {encumbrance.length === 0 && <p style={{ color: 'var(--slate)' }}>No encumbrance record.</p>}
            {encumbrance.map((e) => (
              <p key={e.id}>
                <span className={`badge ${e.status === 'none' ? 'badge-approved' : 'badge-pending'}`}>{e.status === 'none' ? 'no active mortgage' : 'mortgaged'}</span>
                {e.lender && <> — {e.lender}</>}
              </p>
            ))}
          </div>

          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>Use-Case Layer · Courts</span>
            <h3>Dispute Status</h3>
            {disputes.length === 0 && <p style={{ color: 'var(--slate)' }}>No dispute record.</p>}
            {disputes.map((d) => (
              <p key={d.id}>
                <span className={`badge ${d.status === 'none' ? 'badge-approved' : 'badge-rejected'}`}>{d.status === 'none' ? 'no active dispute' : 'active dispute'}</span>
                {d.case_ref && <> — {d.case_ref}</>}
              </p>
            ))}
          </div>

          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>Use-Case Layer · Utilities</span>
            <h3>Utilities</h3>
            {utilities.length === 0 && <p style={{ color: 'var(--slate)' }}>No utilities record.</p>}
            {utilities.map((u) => (
              <p key={u.id}>
                Water {u.water ? '✓' : '✕'} &nbsp; Electricity {u.electricity ? '✓' : '✕'} &nbsp; Sewerage {u.sewerage ? '✓' : '✕'}
              </p>
            ))}
          </div>

          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>Use-Case Layer · Municipal</span>
            <h3>Tax Status</h3>
            {tax.length === 0 && <p style={{ color: 'var(--slate)' }}>No tax record on file.</p>}
            {tax.map((t) => (
              <p key={t.id}>
                ₹{t.assessed_value} <span className={`badge badge-${t.tax_status}`}>{t.tax_status}</span> (last paid: {t.last_paid})
              </p>
            ))}
          </div>
        </div>

        {/* ---- AI / ML Intelligence Section ---- */}
        <div className="ai-section-header">
          <span className="eyebrow">AI-Powered Intelligence</span>
        </div>
        <FraudRiskCard ulpin={parcel.ulpin} />
        <ChangeDetectionCard ulpin={parcel.ulpin} />

        {(!user || user.role === 'citizen') && (
          <ServiceRequestForm ulpin={parcel.ulpin} loggedIn={!!user} />
        )}
      </div>
    </div>
  );
}

const REQUEST_TYPES = [
  'Mutation (Ownership Transfer)',
  'Ownership / RoR Verification',
  'Property Registration Status',
  'Land Use Certificate',
  'Building Permission',
  'Encumbrance Certificate',
  'Tax Clearance Certificate',
];

function ServiceRequestForm({ ulpin, loggedIn }) {
  const [type, setType] = useState(REQUEST_TYPES[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/requests', { parcel_ulpin: ulpin, type });
      setSubmitted(true);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit request');
    } finally {
      setSubmitting(false);
    }
  }

  if (!loggedIn) {
    return (
      <div className="card">
        <span className="eyebrow" style={{ marginBottom: 8 }}>Service Request</span>
        <h3>Request a Service</h3>
        <p><a href="/login" style={{ color: 'var(--marigold-deep)' }}>Log in</a> as a citizen to
        request a mutation, certificate, or other service for this parcel.</p>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="card">
        <span className="eyebrow" style={{ marginBottom: 8 }}>Service Request</span>
        <h3>Request Submitted</h3>
        <p>Track its status on your <a href="/dashboard" style={{ color: 'var(--marigold-deep)' }}>dashboard</a>.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <span className="eyebrow" style={{ marginBottom: 8 }}>Service Request</span>
      <h3>Request a Service</h3>
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        <select className="input" style={{ width: 'auto' }} value={type} onChange={(e) => setType(e.target.value)}>
          {REQUEST_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
        <button className="btn" type="submit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit Request'}
        </button>
      </form>
      {error && <p style={{ color: 'var(--rust)' }}>{error}</p>}
    </div>
  );
}
