import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useLang } from '../lib/i18n';
import { mlApi } from '../lib/api';

const SAMPLE_PARCELS = [
  { ulpin: 'UP-VAR-0001', label: 'Clean Freehold Title (Varanasi)' },
  { ulpin: 'UP-VAR-0002', label: 'Mortgaged to SBI (Varanasi)' },
  { ulpin: 'UP-LKO-0014', label: 'High-Risk Disputed (Lucknow)' },
];

export default function FraudDetectionPage() {
  const { isHindi } = useLang();

  const [ulpin, setUlpin] = useState('UP-VAR-0001');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleCheck(e) {
    if (e) e.preventDefault();
    if (!ulpin.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await mlApi.post('/fraud-detection/check', {
        ulpin: ulpin.trim(),
      });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          (isHindi
            ? 'धोखाधड़ी जांच में त्रुटि आई। कृपया यूएलपीआईएन संख्या जांचें।'
            : 'Fraud check failed. Please verify the ULPIN number.')
      );
    } finally {
      setLoading(false);
    }
  }

  const score = result?.risk_score ?? 0;
  const isHighRisk = score >= 60;
  const isMediumRisk = score >= 30 && score < 60;

  return (
    <>
      <Head>
        <title>
          {isHindi
            ? 'धोखाधड़ी व जोखिम स्कैनर — भूमिग्रिड'
            : 'Fraud & Anomaly Risk Scanner — BhoomiGrid'}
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
            {isHindi ? 'धोखाधड़ी व जोखिम स्कैनर' : 'Fraud Risk Scanner'}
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
            {isHindi ? 'एआई विधिक व जोखिम सुरक्षा' : 'AI Title & Legal Integrity Intelligence'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '8px 0 12px', color: 'var(--ink)' }}>
            {isHindi ? 'स्वचालित भूमि धोखाधड़ी व विसंगति जांच' : 'Automated Fraud & Anomaly Risk Scanner'}
          </h1>
          <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 880, lineHeight: 1.6, margin: 0 }}>
            {isHindi
              ? 'जमीन खरीदने या लोन लेने से पहले किसी भी भूखंड पर चल रहे अदालती मुकदमों, गुप्त बैंक बंधक, बार-बार हुई संदेहास्पद खरीद-बिक्री और कर बकाए की स्वचालित जांच करके 0 से 100 का पारदर्शी सुरक्षा स्कोर प्राप्त करें।'
              : 'Protect citizens and lenders from property disputes. BhoomiGrid evaluates land records across courts, banks, and revenue registrations to compute an instant risk score with clear warning flags.'}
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
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--rust)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 01</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '1. अदालती मुकदमा व स्थगनादेश जांच' : '1. Active Court Dispute Discovery'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'राजस्व या दीवानी अदालत में चल रहे मुकदमों और स्टे आर्डर (Stay Order) की सजीव जांच।'
                : 'Scans revenue and civil court databases to identify injunctions, partition suits, or title litigation.'}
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
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--rust)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 02</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '2. गुप्त बैंक बंधक व ऋण की खोज' : '2. Bank Encumbrance & Mortgage Check'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'जमीन पर चल रहे सक्रिय बैंक ऋण और बंधक (Mortgage) को उजागर करता है ताकि खरीदार न ठगा जाए।'
                : 'Cross-checks financial registries to ensure the land is not pledged as collateral for an unpaid loan.'}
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
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--rust)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 03</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '3. बार-बार खरीद-बिक्री (Flipping) पकड़ना' : '3. Rapid Ownership Flipping Alert'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'कम समय में कई बार बेची गई जमीन को संदेहास्पद मानकर तुरंत चेतावनी जारी करता है।'
                : 'Identifies suspicious multiple resale transactions within short intervals designed to mask disputes.'}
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
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--rust)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 04</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '4. एकीकृत 0-100 सुरक्षा स्कोर' : '4. Dynamic 0-100 Risk Score'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'कम जोखिम (हरा), मध्यम (पीला), उच्च जोखिम (लाल) के साथ स्पष्ट विधिक सलाह और चेकलिस्ट।'
                : 'Consolidates all eight departmental layers into one transparent risk rating with action guidance.'}
            </p>
          </div>
        </div>

        {/* Interactive Query Workspace */}
        <div
          className="card"
          style={{
            padding: 28,
            background: 'var(--surface)',
            border: '1px solid var(--slate-light)',
            borderRadius: 16,
            marginBottom: 32,
          }}
        >
          <h2 style={{ fontSize: 20, margin: '0 0 16px', color: 'var(--ink)' }}>
            {isHindi ? 'भूखंड सुरक्षा व धोखाधड़ी जांच चलाएं' : 'Verify Title Integrity for Any Land Parcel'}
          </h2>

          {/* Quick Select Sample Parcels */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
            <span style={{ fontSize: 13, color: 'var(--slate)' }}>
              {isHindi ? 'नमूना भूखंड चुनें:' : 'Quick Select Sample:'}
            </span>
            {SAMPLE_PARCELS.map((p) => (
              <button
                key={p.ulpin}
                type="button"
                onClick={() => setUlpin(p.ulpin)}
                className="btn btn-sm"
                style={{
                  background: ulpin === p.ulpin ? 'var(--panel-dark)' : 'var(--page-bg)',
                  color: ulpin === p.ulpin ? '#ffffff' : 'var(--ink)',
                  borderColor: ulpin === p.ulpin ? 'var(--panel-dark)' : 'var(--slate-light)',
                  fontSize: 12,
                }}
              >
                {p.ulpin} ({p.label})
              </button>
            ))}
          </div>

          <form onSubmit={handleCheck}>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>
              <input
                type="text"
                value={ulpin}
                onChange={(e) => setUlpin(e.target.value)}
                placeholder="e.g. UP-VAR-0001"
                className="input"
                style={{ flex: 1, minWidth: 280, fontFamily: 'var(--font-mono)' }}
                required
              />
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '10px 24px' }}>
                {loading
                  ? isHindi
                    ? 'कानूनी अभिलेख जांचे जा रहे हैं...'
                    : 'Verifying Records...'
                  : isHindi
                  ? 'धोखाधड़ी जांच चलाएं'
                  : 'Run Fraud Check'}
              </button>
            </div>
          </form>
        </div>

        {/* Error Notification */}
        {error && (
          <div
            className="card"
            style={{
              padding: 16,
              background: 'var(--badge-negative-bg)',
              color: 'var(--badge-negative-fg)',
              borderRadius: 12,
              marginBottom: 24,
            }}
          >
            <strong>{isHindi ? 'त्रुटि:' : 'Error:'}</strong> {error}
          </div>
        )}

        {/* Live Analysis Output Report */}
        {result && (
          <div
            className="card"
            style={{
              padding: 32,
              background: 'var(--surface)',
              border: `2px solid ${isHighRisk ? 'var(--rust)' : isMediumRisk ? 'var(--marigold)' : 'var(--teal)'}`,
              borderRadius: 16,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 24 }}>
              <div>
                <span
                  className="badge"
                  style={{
                    background: isHighRisk
                      ? 'var(--badge-negative-bg)'
                      : isMediumRisk
                      ? 'var(--badge-pending-bg)'
                      : 'var(--badge-positive-bg)',
                    color: isHighRisk
                      ? 'var(--badge-negative-fg)'
                      : isMediumRisk
                      ? 'var(--badge-pending-fg)'
                      : 'var(--badge-positive-fg)',
                    marginBottom: 6,
                    fontSize: 13,
                  }}
                >
                  {isHighRisk
                    ? isHindi
                      ? 'उच्च जोखिम — सावधान!'
                      : 'High Risk Title'
                    : isMediumRisk
                    ? isHindi
                      ? 'मध्यम जोखिम — सावधानी जरूरी'
                      : 'Moderate Attention Needed'
                    : isHindi
                    ? 'सुरक्षित एवं स्वच्छ टाइटल'
                    : 'Clean & Verified Title'}
                </span>
                <h3 style={{ fontSize: 24, margin: '4px 0 0', color: 'var(--ink)' }}>
                  ULPIN: <span style={{ fontFamily: 'var(--font-mono)' }}>{result.ulpin}</span>
                </h3>
              </div>

              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: 13, color: 'var(--slate)', textTransform: 'uppercase' }}>
                  {isHindi ? 'जोखिम रेटिंग' : 'Risk Score'}
                </div>
                <div
                  style={{
                    fontSize: 36,
                    fontWeight: 800,
                    color: isHighRisk ? 'var(--rust)' : isMediumRisk ? 'var(--marigold-deep)' : 'var(--teal)',
                  }}
                >
                  {score} / 100
                </div>
              </div>
            </div>

            {/* Reasons and Flags */}
            <div style={{ marginBottom: 24 }}>
              <h4 style={{ fontSize: 16, margin: '0 0 10px', color: 'var(--ink)' }}>
                {isHindi ? 'पाए गए विधिक निष्कर्ष एवं विसंगतियां:' : 'Legal Findings & Anomaly Flags:'}
              </h4>
              {result.reasons && result.reasons.length > 0 ? (
                <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--ink)', fontSize: 14, lineHeight: 1.7 }}>
                  {result.reasons.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              ) : (
                <p style={{ margin: 0, color: 'var(--teal)', fontSize: 14 }}>
                  {isHindi
                    ? 'इस भूखंड पर कोई सक्रिय मुकदमा, बैंक बंधक अथवा संदेहास्पद बैनामा नहीं पाया गया है।'
                    : 'No active litigation, bank liens, or anomalous transaction spikes detected.'}
                </p>
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--slate-light)', paddingTop: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <Link href={`/parcel/${result.ulpin}`} className="btn btn-primary btn-sm">
                {isHindi ? 'इस भूखंड का 8-स्तरीय ब्योरा खोलें →' : 'Open 8-Layer Dossier →'}
              </Link>
              <Link href={`/services?ulpin=${result.ulpin}`} className="btn btn-outline btn-sm">
                {isHindi ? 'भारमुक्त प्रमाण पत्र (EC) हेतु आवेदन करें →' : 'Apply for Encumbrance Certificate →'}
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
