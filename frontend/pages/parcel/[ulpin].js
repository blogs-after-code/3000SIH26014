import { useEffect, useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import FraudRiskCard from '../../components/FraudRiskCard';
import ChangeDetectionCard from '../../components/ChangeDetectionCard';
import api from '../../lib/api';
import { useLang } from '../../lib/i18n';

export default function ParcelDetail() {
  const router = useRouter();
  const { ulpin } = router.query;
  const { isHindi } = useLang();

  const [data, setData] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    if (!ulpin) return;
    api
      .get(`/parcels/${ulpin}`)
      .then((res) => setData(res.data))
      .catch((err) => {
        if (err.response?.status === 404) setNotFound(true);
        else {
          setLoadError(
            isHindi
              ? 'इस भूखंड का डेटा इस समय लोड नहीं किया जा सका। कृपया पुनः प्रयास करें।'
              : 'Could not load this parcel right now. Please try again.'
          );
        }
      });
  }, [ulpin, isHindi]);

  if (notFound) {
    return (
      <div>
        <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <span className="badge" style={{ background: 'var(--badge-negative-bg)', color: 'var(--badge-negative-fg)', marginBottom: 12 }}>
            {isHindi ? 'भूखंड नहीं मिला' : 'Parcel Not Found'}
          </span>
          <h2>ULPIN "{ulpin}" {isHindi ? 'दर्ज नहीं है' : 'is not in the registry'}</h2>
          <p style={{ color: 'var(--slate)', margin: '8px 0 24px' }}>
            {isHindi ? 'कृपया यूएलपीआईएन संख्या जांचें अथवा जीआईएस भू-नक्शे पर खोजें।' : 'Double-check the ULPIN number or search on the cadastral map.'}
          </p>
          <Link className="btn btn-primary" href="/search">
            {isHindi ? 'भू-नक्शे पर वापस जाएं' : 'Back to Search'}
          </Link>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div>
        <div className="container" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <p style={{ color: 'var(--rust)', fontWeight: 600 }}>{loadError}</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div>
        <div className="container" style={{ padding: '80px 20px', textAlign: 'center', color: 'var(--slate)' }}>
          {isHindi ? '8-स्तरीय अभिलेख लोड हो रहे हैं...' : 'Loading 8-layer unified records...'}
        </div>
      </div>
    );
  }

  const { parcel, ror, registration, zoning, building, encumbrance, disputes, utilities, tax } = data;

  const sources = [
    { label: isHindi ? 'राजस्व / खतौनी' : 'Revenue / RoR', ok: ror.length > 0 },
    { label: isHindi ? 'रजिस्ट्री विभाग' : 'Registration Dept.', ok: registration.length > 0 },
    { label: isHindi ? 'नियोजन / ज़ोनिंग' : 'Planning / Zoning', ok: zoning.length > 0 },
    { label: isHindi ? 'भवन अनुमति' : 'Building Authority', ok: building.length > 0 },
    { label: isHindi ? 'बैंक बंधक' : 'Banking / Encumbrance', ok: encumbrance.length > 0 },
    { label: isHindi ? 'अदालत / विवाद' : 'Courts / Disputes', ok: disputes.length > 0 },
    { label: isHindi ? 'उपयोगिताएं' : 'Utilities', ok: utilities.length > 0 },
    { label: isHindi ? 'नगरपालिका कर' : 'Municipal Tax', ok: tax.length > 0 },
  ];

  return (
    <div>
      <Head>
        <title>
          {isHindi ? `भूखंड ${parcel.ulpin} — 8-स्तरीय डॉसियर — भूमिग्रिड` : `Parcel ${parcel.ulpin} — 8-Layer Dossier — BhoomiGrid`}
        </title>
      </Head>

      <div className="container" style={{ paddingTop: 28, paddingBottom: 80 }}>
        {/* Breadcrumb Navigation */}
        <div style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--slate)', marginBottom: 16 }}>
          <Link href="/" style={{ color: 'var(--slate)', textDecoration: 'none' }}>
            {isHindi ? 'होम' : 'Home'}
          </Link>
          <span>/</span>
          <Link href="/search" style={{ color: 'var(--slate)', textDecoration: 'none' }}>
            {isHindi ? 'जीआईएस नक्शा' : 'GIS Map'}
          </Link>
          <span>/</span>
          <span style={{ color: 'var(--ink)', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>
            {parcel.ulpin}
          </span>
        </div>

        {/* Feature Header */}
        <div style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <span className="badge" style={{ background: 'var(--badge-positive-bg)', color: 'var(--badge-positive-fg)', marginBottom: 6 }}>
                {isHindi ? 'एकीकृत 8-स्तरीय भूखंड डॉसियर' : 'Unified 8-Layer Parcel Dossier'}
              </span>
              <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '4px 0 6px', color: 'var(--ink)' }}>
                {parcel.district}, {parcel.state}
              </h1>
              <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
                <span className="code" style={{ fontSize: 16, fontWeight: 700 }}>{parcel.ulpin}</span>
                <span style={{ color: 'var(--slate)', fontSize: 14 }}>· {parcel.area} sq.m ({((parcel.area || 0) / 10000).toFixed(4)} ha)</span>
              </div>
            </div>

            {/* Quick Action Navigation Buttons to Dedicated Feature Pages */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <Link href={`/satellite?ulpin=${parcel.ulpin}`} className="btn btn-sm btn-outline">
                {isHindi ? 'उपग्रह जांच' : 'Satellite Tool'}
              </Link>
              <Link href={`/fraud-detection?ulpin=${parcel.ulpin}`} className="btn btn-sm btn-outline">
                {isHindi ? 'धोखाधड़ी जांच' : 'Fraud Scanner'}
              </Link>
              <Link href={`/services?ulpin=${parcel.ulpin}`} className="btn btn-sm btn-primary">
                {isHindi ? 'सेवा आवेदन' : 'Apply Services'}
              </Link>
            </div>
          </div>
        </div>

        {/* Point-wise Sub-Features format in easy language */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 28 }}>
          <div className="card" style={{ padding: 14, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 10 }}>
            <strong style={{ fontSize: 13, color: 'var(--ink)' }}>1. {isHindi ? 'खतौनी मालिकाना हक' : '1. Title & Share'}</strong>
            <p style={{ fontSize: 12, color: 'var(--slate)', margin: '2px 0 0' }}>
              {ror.length > 0 ? ror.map(r => r.owner_name).join(', ') : (isHindi ? 'कोई रिकॉर्ड नहीं' : 'No RoR')}
            </p>
          </div>
          <div className="card" style={{ padding: 14, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 10 }}>
            <strong style={{ fontSize: 13, color: 'var(--ink)' }}>2. {isHindi ? 'मास्टर प्लान ज़ोनिंग' : '2. Master Plan Zoning'}</strong>
            <p style={{ fontSize: 12, color: 'var(--slate)', margin: '2px 0 0' }}>
              {zoning.length > 0 ? zoning[0].land_use_type : (isHindi ? 'अवर्गीकृत' : 'Unclassified')}
            </p>
          </div>
          <div className="card" style={{ padding: 14, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 10 }}>
            <strong style={{ fontSize: 13, color: 'var(--ink)' }}>3. {isHindi ? 'बैंक बंधक (Encumbrance)' : '3. Bank Mortgage'}</strong>
            <p style={{ fontSize: 12, color: encumbrance.length > 0 && encumbrance[0].status === 'mortgaged' ? 'var(--rust)' : 'var(--teal)', margin: '2px 0 0', fontWeight: 600 }}>
              {encumbrance.length > 0 ? encumbrance[0].status : (isHindi ? 'स्वच्छ / कोई नहीं' : 'Clean')}
            </p>
          </div>
          <div className="card" style={{ padding: 14, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 10 }}>
            <strong style={{ fontSize: 13, color: 'var(--ink)' }}>4. {isHindi ? 'अदालती मुकदमा (Dispute)' : '4. Court Disputes'}</strong>
            <p style={{ fontSize: 12, color: disputes.length > 0 && disputes[0].status === 'active' ? 'var(--rust)' : 'var(--teal)', margin: '2px 0 0', fontWeight: 600 }}>
              {disputes.length > 0 ? disputes[0].status : (isHindi ? 'कोई विवाद नहीं' : 'None')}
            </p>
          </div>
        </div>

        {/* Connected Department Systems Strip */}
        <div className="sources-strip" style={{ marginBottom: 28 }}>
          {sources.map((s) => (
            <span key={s.label} className={`source-chip ${s.ok ? 'source-chip-ok' : ''}`}>
              {s.ok ? '✓' : '·'} {s.label}
            </span>
          ))}
        </div>

        {/* 8-Layer Cards Grid */}
        <div className="layer-grid" style={{ marginBottom: 36 }}>
          {/* Layer 1: RoR */}
          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              {isHindi ? 'अभिलेख परत 1 · राजस्व विभाग' : 'Layer 1 · Revenue Dept.'}
            </span>
            <h3>{isHindi ? 'अधिकार अभिलेख (खतौनी / जमाबंदी)' : 'Ownership (Record of Rights)'}</h3>
            {ror.length === 0 && <p style={{ color: 'var(--slate)' }}>{isHindi ? 'कोई खतौनी दर्ज नहीं है।' : 'No RoR record on file.'}</p>}
            {ror.map((r) => (
              <p key={r.id}>
                <strong>{r.owner_name}</strong> — {r.ownership_type} ({r.share})
              </p>
            ))}
          </div>

          {/* Layer 2: Registration */}
          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              {isHindi ? 'अभिलेख परत 2 · उप-निबंधक (रजिस्ट्री)' : 'Layer 2 · Registration SRO'}
            </span>
            <h3>{isHindi ? 'बैनामा एवं रजिस्ट्री इतिहास' : 'Deed Registration History'}</h3>
            {registration.length === 0 && <p style={{ color: 'var(--slate)' }}>{isHindi ? 'कोई रजिस्ट्री रिकॉर्ड नहीं है।' : 'No registered deeds on file.'}</p>}
            {registration.map((reg) => (
              <p key={reg.id}>
                <strong>{reg.transaction_type}</strong> · {reg.transaction_date?.slice(0, 10)}
                <br />
                <small style={{ color: 'var(--slate)' }}>
                  {reg.parties} (Doc: {reg.doc_ref})
                </small>
              </p>
            ))}
          </div>

          {/* Layer 3: Zoning */}
          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              {isHindi ? 'अभिलेख परत 3 · नगर एवं ग्राम नियोजन' : 'Layer 3 · Town & Country Planning'}
            </span>
            <h3>{isHindi ? 'मास्टर प्लान एवं भू-उपयोग' : 'Master Plan & Zoning'}</h3>
            {zoning.length === 0 && <p style={{ color: 'var(--slate)' }}>{isHindi ? 'कोई ज़ोनिंग डेटा नहीं है।' : 'No zoning info on file.'}</p>}
            {zoning.map((z) => (
              <p key={z.id}>
                <strong>{z.land_use_type}</strong>
                <br />
                <small style={{ color: 'var(--slate)' }}>Master Plan: {z.master_plan_ref}</small>
              </p>
            ))}
          </div>

          {/* Layer 4: Building Permissions */}
          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              {isHindi ? 'अभिलेख परत 4 · विकास प्राधिकरण' : 'Layer 4 · Building Authority'}
            </span>
            <h3>{isHindi ? 'भवन निर्माण स्वीकृति' : 'Building Permissions'}</h3>
            {building.length === 0 && <p style={{ color: 'var(--slate)' }}>{isHindi ? 'कोई निर्माण अनुमति नहीं है।' : 'No building permissions on file.'}</p>}
            {building.map((b) => (
              <p key={b.id}>
                Status: <span className="badge badge-approved">{b.status}</span> · {b.approval_date?.slice(0, 10)}
                <br />
                <small style={{ color: 'var(--slate)' }}>Permit: {b.doc_ref}</small>
              </p>
            ))}
          </div>

          {/* Layer 5: Encumbrance */}
          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              {isHindi ? 'अभिलेख परत 5 · बैंकिंग व वित्तीय रजिस्ट्री' : 'Layer 5 · Financial Registry'}
            </span>
            <h3>{isHindi ? 'भारमुक्तता एवं बैंक बंधक' : 'Encumbrance & Mortgage'}</h3>
            {encumbrance.length === 0 && <p style={{ color: 'var(--teal)' }}>{isHindi ? 'कोई बैंक बंधक नहीं।' : 'Clean: No encumbrance.'}</p>}
            {encumbrance.map((e) => (
              <p key={e.id}>
                Status: <span className={`badge ${e.status === 'none' ? 'badge-approved' : 'badge-negative'}`}>{e.status}</span>
                {e.lender && <><br /><small style={{ color: 'var(--slate)' }}>Lender: {e.lender} ({e.details})</small></>}
              </p>
            ))}
          </div>

          {/* Layer 6: Disputes */}
          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              {isHindi ? 'अभिलेख परत 6 · राजस्व व दीवानी अदालत' : 'Layer 6 · Revenue Courts'}
            </span>
            <h3>{isHindi ? 'अदालती मुकदमे व स्थगनादेश' : 'Disputes & Injunctions'}</h3>
            {disputes.length === 0 && <p style={{ color: 'var(--teal)' }}>{isHindi ? 'कोई सक्रिय मुकदमा नहीं।' : 'Clean: No active disputes.'}</p>}
            {disputes.map((d) => (
              <p key={d.id}>
                Status: <span className={`badge ${d.status === 'none' ? 'badge-approved' : 'badge-negative'}`}>{d.status}</span>
                {d.case_ref && <><br /><small style={{ color: 'var(--slate)' }}>Case: {d.case_ref} — {d.details}</small></>}
              </p>
            ))}
          </div>

          {/* Layer 7: Utilities */}
          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              {isHindi ? 'अभिलेख परत 7 · सार्वजनिक उपयोगिताएं' : 'Layer 7 · Public Utilities'}
            </span>
            <h3>{isHindi ? 'बिजली, पानी व सीवरेज' : 'Municipal Utilities'}</h3>
            {utilities.length === 0 && <p style={{ color: 'var(--slate)' }}>{isHindi ? 'कोई उपयोगिता डेटा नहीं।' : 'No utility records on file.'}</p>}
            {utilities.map((u) => (
              <div key={u.id} style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                <span className="badge">{u.water ? '✓ Water' : '· Water N/A'}</span>
                <span className="badge">{u.electricity ? '✓ Power' : '· Power N/A'}</span>
                <span className="badge">{u.sewerage ? '✓ Sewer' : '· Sewer N/A'}</span>
              </div>
            ))}
          </div>

          {/* Layer 8: Municipal Tax */}
          <div className="card">
            <span className="eyebrow" style={{ marginBottom: 8 }}>
              {isHindi ? 'अभिलेख परत 8 · नगर निगम / पंचायत' : 'Layer 8 · Municipal Tax'}
            </span>
            <h3>{isHindi ? 'संपत्ति मूल्यांकन एवं कर' : 'Property Tax Status'}</h3>
            {tax.length === 0 && <p style={{ color: 'var(--slate)' }}>{isHindi ? 'कोई कर रिकॉर्ड नहीं।' : 'No tax records on file.'}</p>}
            {tax.map((t) => (
              <p key={t.id}>
                Assessed Value: <strong>₹{t.assessed_value?.toLocaleString('en-IN') || '—'}</strong>
                <br />
                Status: <span className={`badge ${t.tax_status === 'paid' ? 'badge-approved' : 'badge-pending'}`}>{t.tax_status}</span>
                <br />
                <small style={{ color: 'var(--slate)' }}>Last Paid: {t.last_paid?.slice(0, 10)}</small>
              </p>
            ))}
          </div>
        </div>

        {/* Embedded Live Intelligence Widgets */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 20 }}>
          <div>
            <FraudRiskCard ulpin={parcel.ulpin} />
          </div>
          <div>
            <ChangeDetectionCard ulpin={parcel.ulpin} />
          </div>
        </div>
      </div>
    </div>
  );
}
