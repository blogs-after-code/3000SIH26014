import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../../components/Navbar';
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

  const { parcel, ror, zoning, tax } = data;

  return (
    <div>
      <Navbar />
      <div className="container">
        <span className="code" style={{ fontSize: 15 }}>{parcel.ulpin}</span>
        <h2 style={{ marginTop: 8 }}>{parcel.district}, {parcel.state}</h2>
        <p style={{ color: 'var(--slate)' }}>{parcel.area} sq.m</p>

        <div className="card">
          <span className="eyebrow" style={{ marginBottom: 8 }}>Essential Layer</span>
          <h3>Ownership (Record of Rights)</h3>
          {ror.length === 0 && <p style={{ color: 'var(--slate)' }}>No RoR record on file.</p>}
          {ror.map((r) => (
            <p key={r.id}>{r.owner_name} — {r.ownership_type} ({r.share})</p>
          ))}
        </div>

        <div className="card">
          <span className="eyebrow" style={{ marginBottom: 8 }}>Essential Layer</span>
          <h3>Zoning &amp; Land Use</h3>
          {zoning.length === 0 && <p style={{ color: 'var(--slate)' }}>No zoning record on file.</p>}
          {zoning.map((z) => (
            <p key={z.id}>{z.land_use_type} — {z.master_plan_ref}</p>
          ))}
        </div>

        <div className="card">
          <span className="eyebrow" style={{ marginBottom: 8 }}>Use-Case Layer</span>
          <h3>Tax Status</h3>
          {tax.length === 0 && <p style={{ color: 'var(--slate)' }}>No tax record on file.</p>}
          {tax.map((t) => (
            <p key={t.id}>
              ₹{t.assessed_value} <span className={`badge badge-${t.tax_status}`}>{t.tax_status}</span> (last paid: {t.last_paid})
            </p>
          ))}
        </div>

        {(!user || user.role === 'citizen') && (
          <ServiceRequestForm ulpin={parcel.ulpin} loggedIn={!!user} />
        )}
      </div>
    </div>
  );
}

const REQUEST_TYPES = [
  'Mutation (Ownership Transfer)',
  'Ownership Certificate',
  'Land Use Certificate',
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
