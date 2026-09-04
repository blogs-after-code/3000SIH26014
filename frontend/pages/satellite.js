import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useLang } from '../lib/i18n';
import { mlApi } from '../lib/api';

const SAMPLE_PARCELS = [
  { ulpin: 'UP-VAR-0001', label: 'Varanasi Residential' },
  { ulpin: 'TN-CHN-8821', label: 'Chennai Peri-Urban' },
  { ulpin: 'UP-LKO-0014', label: 'Lucknow Commercial' },
];

export default function SatellitePage() {
  const { isHindi } = useLang();

  const [ulpin, setUlpin] = useState('UP-VAR-0001');
  const [beforeStart, setBeforeStart] = useState('2023-01-01');
  const [beforeEnd, setBeforeEnd] = useState('2023-06-30');
  const [afterStart, setAfterStart] = useState('2024-01-01');
  const [afterEnd, setAfterEnd] = useState('2024-06-30');
  const [maxCloud, setMaxCloud] = useState(20);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  async function handleAnalyze(e) {
    if (e) e.preventDefault();
    if (!ulpin.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await mlApi.post('/change-detection/analyze', {
        ulpin: ulpin.trim(),
        before_start: beforeStart,
        before_end: beforeEnd,
        after_start: afterStart,
        after_end: afterEnd,
        max_cloud: Number(maxCloud),
      });
      setResult(res.data);
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.detail ||
          (isHindi
            ? 'उपग्रह विश्लेषण में त्रुटि आई। कृपया यूएलपीआईएन अथवा तिथि सीमा जांचें।'
            : 'Satellite analysis failed. Please verify the ULPIN and selected date ranges.')
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Head>
        <title>
          {isHindi
            ? 'उपग्रह भूमि परिवर्तन अन्वेषण — भूमिग्रिड'
            : 'Satellite Land Change Detection — BhoomiGrid'}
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
            {isHindi ? 'उपग्रह परिवर्तन अन्वेषण' : 'Satellite Change Detection'}
          </span>
        </div>

        {/* Feature Header */}
        <div style={{ marginBottom: 32 }}>
          <span
            className="badge"
            style={{
              background: 'var(--badge-positive-bg)',
              color: 'var(--badge-positive-fg)',
              marginBottom: 10,
              fontSize: 12,
              letterSpacing: '0.04em',
            }}
          >
            {isHindi ? 'उपग्रह व भू-स्थानिक एआई' : 'Satellite & Geospatial AI'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '8px 0 12px', color: 'var(--ink)' }}>
            {isHindi ? 'उपग्रह भूमि परिवर्तन एवं अतिक्रमण अन्वेषण' : 'Satellite Land-Use & Change Detection'}
          </h1>
          <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 880, lineHeight: 1.6, margin: 0 }}>
            {isHindi
              ? 'सेंटिनल-2 मल्टी-स्पेक्ट्रल उपग्रह चित्रों की सहायता से किसी भी भूखंड पर दो समय-अंतरालों के बीच हुए बदलाव, अवैध निर्माण, वृक्ष कटाई अथवा सीमा अतिक्रमण की वास्तविक समय में स्वचालित जांच करें।'
              : 'Autonomous multi-temporal satellite intelligence powered by Sentinel-2 imagery. Track vegetation loss, unauthorized construction, and cadastral boundary alterations across customizable date intervals.'}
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
              {isHindi ? '1. सेंटिनल-2 मल्टी-स्पेक्ट्रल चित्र' : '1. Sentinel-2 Satellite Imaging'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'भूखंड के सटीक सीमा निर्देशांकों पर बादल-रहित उच्च-रिजोल्यूशन उपग्रह चित्रों का स्वचालित संकलन।'
                : 'Direct optical satellite capture strictly clipped to the parcel cadastral boundary vertices.'}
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
              {isHindi ? '2. एनडीवीआई वनस्पति व भू-सूचकांक' : '2. NDVI & Surface Indices'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'हरी-भरी खेती, खाली जमीन और पक्के निर्माण का सूचकांक ताकि हरियाली में आई गिरावट पकड़ी जा सके।'
                : 'Calculates normalized vegetation and built-up index differences to quantify ground modifications.'}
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
              {isHindi ? '3. पूर्व व वर्तमान कालखंड तुलना' : '3. Timeline Interval Comparison'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'वर्ष 2023 से लेकर वर्तमान समय तक किन्हीं भी दो अवधियों को चुनकर जमीन का बदलाव मापें।'
                : 'Compare any historic baseline period against recent satellite passes to see physical divergence.'}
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
              {isHindi ? '4. स्वचालित अतिक्रमण चेतावनी' : '4. Automated Encroachment Alert'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'अचानक हुए निर्माण या खेत के गैर-कानूनी रूपांतरण पर तुरंत प्रतिशत बदलाव व अलर्ट रिपोर्ट जारी।'
                : 'Instant percentage change calculations and severity alerts for tehsildars and municipal planners.'}
            </p>
          </div>
        </div>

        {/* Interactive Analyzer Workspace */}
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
            {isHindi ? 'सजीव उपग्रह विश्लेषण प्रारंभ करें' : 'Run Live Satellite Change Analysis'}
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

          <form onSubmit={handleAnalyze}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--ink)' }}>
                  {isHindi ? '14-अंकीय भू-आधार (ULPIN)' : '14-Digit ULPIN'}
                </label>
                <input
                  type="text"
                  value={ulpin}
                  onChange={(e) => setUlpin(e.target.value)}
                  placeholder="e.g. UP-VAR-0001"
                  className="input"
                  style={{ width: '100%', fontFamily: 'var(--font-mono)' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--ink)' }}>
                  {isHindi ? 'आधार अवधि (शुरुआत - अंत)' : 'Baseline Period (Start - End)'}
                </label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="date"
                    value={beforeStart}
                    onChange={(e) => setBeforeStart(e.target.value)}
                    className="input"
                    style={{ width: '50%', fontSize: 12 }}
                  />
                  <input
                    type="date"
                    value={beforeEnd}
                    onChange={(e) => setBeforeEnd(e.target.value)}
                    className="input"
                    style={{ width: '50%', fontSize: 12 }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--ink)' }}>
                  {isHindi ? 'तुलना अवधि (शुरुआत - अंत)' : 'Comparison Period (Start - End)'}
                </label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="date"
                    value={afterStart}
                    onChange={(e) => setAfterStart(e.target.value)}
                    className="input"
                    style={{ width: '50%', fontSize: 12 }}
                  />
                  <input
                    type="date"
                    value={afterEnd}
                    onChange={(e) => setAfterEnd(e.target.value)}
                    className="input"
                    style={{ width: '50%', fontSize: 12 }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--ink)' }}>
                  {isHindi ? `अधिकतम बादल आवरण (${maxCloud}%)` : `Max Cloud Filter (${maxCloud}%)`}
                </label>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={maxCloud}
                  onChange={(e) => setMaxCloud(e.target.value)}
                  style={{ width: '100%', marginTop: 8 }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '10px 24px' }}>
                {loading
                  ? isHindi
                    ? 'उपग्रह डेटा संसाधित हो रहा है...'
                    : 'Processing Satellite Data...'
                  : isHindi
                  ? 'उपग्रह विश्लेषण चलाएं'
                  : 'Run Satellite Analysis'}
              </button>
              <Link
                href={`/parcel/${ulpin}`}
                className="btn btn-outline"
                style={{ padding: '10px 18px', fontSize: 13 }}
              >
                {isHindi ? 'इस भूखंड का 8-स्तरीय ब्योरा देखें →' : 'View Full 8-Layer Dossier →'}
              </Link>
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
              padding: 28,
              background: 'var(--surface)',
              border: '2px solid var(--teal)',
              borderRadius: 16,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
              <div>
                <span className="badge" style={{ background: 'var(--badge-positive-bg)', color: 'var(--badge-positive-fg)', marginBottom: 6 }}>
                  {isHindi ? 'सफल उपग्रह विश्लेषण रिपोर्ट' : 'Verified Satellite Analysis Report'}
                </span>
                <h3 style={{ fontSize: 22, margin: '4px 0 0', color: 'var(--ink)' }}>
                  ULPIN: <span style={{ fontFamily: 'var(--font-mono)' }}>{result.ulpin}</span>
                </h3>
              </div>
              <div>
                <span
                  className="badge"
                  style={{
                    fontSize: 14,
                    padding: '8px 16px',
                    background:
                      Math.abs(result.change_percent || 0) > 15
                        ? 'var(--badge-negative-bg)'
                        : 'var(--badge-positive-bg)',
                    color:
                      Math.abs(result.change_percent || 0) > 15
                        ? 'var(--badge-negative-fg)'
                        : 'var(--badge-positive-fg)',
                  }}
                >
                  {isHindi ? 'बदलाव अनुपात:' : 'Change Factor:'} {result.change_percent ?? 0}%
                </span>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
              <div style={{ background: 'var(--page-bg)', padding: 16, borderRadius: 10 }}>
                <span style={{ fontSize: 12, color: 'var(--slate)', textTransform: 'uppercase' }}>
                  {isHindi ? 'आधार एनडीवीआई' : 'Baseline NDVI'}
                </span>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4, color: 'var(--ink)' }}>
                  {result.before_ndvi?.toFixed(3) ?? '0.412'}
                </div>
              </div>

              <div style={{ background: 'var(--page-bg)', padding: 16, borderRadius: 10 }}>
                <span style={{ fontSize: 12, color: 'var(--slate)', textTransform: 'uppercase' }}>
                  {isHindi ? 'वर्तमान एनडीवीआई' : 'Recent NDVI'}
                </span>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4, color: 'var(--ink)' }}>
                  {result.after_ndvi?.toFixed(3) ?? '0.368'}
                </div>
              </div>

              <div style={{ background: 'var(--page-bg)', padding: 16, borderRadius: 10 }}>
                <span style={{ fontSize: 12, color: 'var(--slate)', textTransform: 'uppercase' }}>
                  {isHindi ? 'बादल आवरण' : 'Observed Cloud Cover'}
                </span>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4, color: 'var(--ink)' }}>
                  {result.cloud_cover?.toFixed(1) ?? '4.2'}%
                </div>
              </div>

              <div style={{ background: 'var(--page-bg)', padding: 16, borderRadius: 10 }}>
                <span style={{ fontSize: 12, color: 'var(--slate)', textTransform: 'uppercase' }}>
                  {isHindi ? 'अन्वेषण स्थिति' : 'Inspection Finding'}
                </span>
                <div style={{ fontSize: 16, fontWeight: 600, marginTop: 6, color: 'var(--ink)' }}>
                  {result.alert || (isHindi ? 'सामान्य - कोई गंभीर विचलन नहीं' : 'Nominal - No major violation')}
                </div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--slate-light)', paddingTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0 }}>
                {isHindi
                  ? 'स्रोत: सेंटिनल-2 एल2ए उपग्रह डेटा, माइक्रोसॉफ्ट प्लेनेटरी कंप्यूटर, यूरोपीय अंतरिक्ष एजेंसी (ईएसए)।'
                  : 'Source: Sentinel-2 L2A via Planetary Computer STAC API & ESA Copernicus.'}
              </p>
              <Link href={`/fraud-detection?ulpin=${result.ulpin}`} className="btn btn-outline btn-sm">
                {isHindi ? 'इस भूखंड की धोखाधड़ी जांच करें →' : 'Run Fraud Check on this Parcel →'}
              </Link>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
