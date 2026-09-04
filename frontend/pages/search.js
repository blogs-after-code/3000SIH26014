import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import ParcelMap from '../components/ParcelMap';
import api from '../lib/api';
import { useLang } from '../lib/i18n';

export default function Search() {
  const { isHindi } = useLang();
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  async function runSearch(q) {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/parcels', { params: { query: q } });
      setResults(res.data);
      setActiveQuery(q);
      setSearched(true);
    } catch (err) {
      setError(
        isHindi
          ? 'खोज विफल रही। कृपया अपना इंटरनेट कनेक्शन जांचें अथवा पुनः प्रयास करें।'
          : 'Search failed. Please check your connection and try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  function handleSearch(e) {
    e.preventDefault();
    runSearch(query);
  }

  function tryDemo(ulpin) {
    setQuery(ulpin);
    runSearch(ulpin);
  }

  return (
    <div>
      <Head>
        <title>
          {isHindi ? 'जीआईएस भू-नक्शा एवं पार्सल सर्च — भूमिग्रिड' : 'Cadastral GIS Map & Parcel Search — BhoomiGrid'}
        </title>
      </Head>

      <div className="container" style={{ paddingTop: 28, paddingBottom: 60 }}>
        {/* Breadcrumb Navigation */}
        <div style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--slate)', marginBottom: 16 }}>
          <Link href="/" style={{ color: 'var(--slate)', textDecoration: 'none' }}>
            {isHindi ? 'होम' : 'Home'}
          </Link>
          <span>/</span>
          <span style={{ color: 'var(--ink)', fontWeight: 600 }}>
            {isHindi ? 'जीआईएस भू-नक्शा एवं पार्सल खोज' : 'Cadastral GIS Map & Search'}
          </span>
        </div>

        {/* Feature Header */}
        <div style={{ marginBottom: 28 }}>
          <span className="badge" style={{ background: 'var(--badge-positive-bg)', color: 'var(--badge-positive-fg)', marginBottom: 8 }}>
            {isHindi ? 'राष्ट्रीय भू-स्थानिक सार्वजनिक अवसंरचना' : 'National Cadastral Spatial Infrastructure'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '6px 0 10px', color: 'var(--ink)' }}>
            {isHindi ? 'इंटरैक्टिव जीआईएस भू-नक्शा एवं पार्सल खोज' : 'Interactive Cadastral GIS Map & Parcel Search'}
          </h1>
          <p style={{ color: 'var(--slate)', maxWidth: 840, fontSize: 15, lineHeight: 1.6, margin: 0 }}>
            {isHindi
              ? 'राष्ट्रीय भू-नक्शा ग्रिड पर 14-अंकीय भू-आधार (ULPIN), जिला अथवा तहसील द्वारा किसी भी भूखंड को खोजें। मानचित्र पर क्लिक करके उसकी सीमाएं, क्षेत्रफल और 8-स्तरीय अधिकार अभिलेख देखें।'
              : 'Explore georeferenced cadastral boundaries on vector GIS maps. Search by 14-digit ULPIN, State, District, or coordinates to inspect physical parcel boundaries and 8-layer unified records.'}
          </p>
        </div>

        {/* Point-wise Sub-Features in Easy Language */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginBottom: 28 }}>
          <div className="card" style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
            <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
              {isHindi ? '1. सजीव वेक्टर सीमाएं' : '1. Vector Boundary Polygons'}
            </strong>
            <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.4 }}>
              {isHindi
                ? 'नक्शे पर किसी भी खेत या प्लॉट पर क्लिक करके उसका क्षेत्रफल, सीमाएं और यूएलपीआईएन नंबर देखें।'
                : 'Click any parcel polygon to view exact dimensions, coordinates, and cadastral limits.'}
            </p>
          </div>

          <div className="card" style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
            <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
              {isHindi ? '2. बहु-मापदंड त्वरित खोज' : '2. Multi-Attribute Lookup'}
            </strong>
            <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.4 }}>
              {isHindi
                ? '14-अंकीय ULPIN, राज्य, जिला, तहसील अथवा नाम से तुरंत खोजें।'
                : 'Lookup by 14-digit ULPIN, State, District, or GPS coordinates with auto-zoom.'}
            </p>
          </div>

          <div className="card" style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
            <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
              {isHindi ? '3. मेड़ व सीमांकन सत्यापन' : '3. Boundary Demarcation Check'}
            </strong>
            <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.4 }}>
              {isHindi
                ? 'जमीन की मेड़ों, पड़ोसी भूखंडों और गांव की राजस्व सीमा रेखाओं का वास्तविक समय में मिलान।'
                : 'Inspect parcel survey vertices, adjacent plots, and revenue boundaries in real time.'}
            </p>
          </div>

          <div className="card" style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
            <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
              {isHindi ? '4. 360° डॉसियर से सीधा जुड़ाव' : '4. Direct 8-Layer Integration'}
            </strong>
            <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.4 }}>
              {isHindi
                ? 'खोजे गए किसी भी भूखंड पर क्लिक करके उसका खतौनी, रजिस्ट्री और बैंक बंधक ब्योरा खोलें।'
                : 'One click navigates from spatial boundaries to complete ownership, zoning, and tax records.'}
            </p>
          </div>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 10, margin: '0 0 16px', flexWrap: 'wrap' }}>
          <input
            className="input"
            placeholder={
              isHindi
                ? 'ULPIN (उदा. UP-VAR-0001) अथवा जिला नाम (उदा. Varanasi)...'
                : 'Enter ULPIN (e.g. UP-VAR-0001) or district (e.g. Varanasi, Lucknow)...'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            style={{ flex: 1, minWidth: 280, fontFamily: 'var(--font-mono)' }}
          />
          <button className="btn btn-primary" type="submit" disabled={loading} style={{ padding: '10px 24px' }}>
            {loading ? (isHindi ? 'खोज रहे हैं…' : 'Searching…') : (isHindi ? 'खोजें' : 'Search')}
          </button>
        </form>

        {/* Demo Chips */}
        <div className="demo-row" style={{ marginBottom: 24 }}>
          <span className="demo-label" style={{ fontSize: 13, color: 'var(--slate)' }}>
            {isHindi ? 'नमूना भूखंड क्लिक करें:' : 'Try a demo parcel:'}
          </span>
          <button type="button" className="demo-chip" onClick={() => tryDemo('UP-VAR-0001')}>
            <span className="code">UP-VAR-0001</span> Varanasi, UP
          </button>
          <button type="button" className="demo-chip" onClick={() => tryDemo('UP-VAR-0002')}>
            <span className="code">UP-VAR-0002</span> Varanasi · {isHindi ? 'बंधक' : 'Mortgage'}
          </button>
          <button type="button" className="demo-chip" onClick={() => tryDemo('UP-LKO-0014')}>
            <span className="code">UP-LKO-0014</span> Lucknow · {isHindi ? 'विवादित' : 'Dispute'}
          </button>
          <button type="button" className="demo-chip" onClick={() => tryDemo('TN-CHN-8821')}>
            <span className="code">TN-CHN-8821</span> Chennai, TN
          </button>
        </div>

        {/* Vector Map */}
        <div style={{ marginBottom: 28 }}>
          <ParcelMap query={activeQuery} />
        </div>

        {error && <p style={{ color: 'var(--rust)', fontWeight: 600 }}>{error}</p>}

        {!loading && !error && searched && results.length === 0 && (
          <div className="card" style={{ padding: 24, textAlign: 'center', background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
            <p style={{ margin: 0, color: 'var(--slate)' }}>
              {isHindi
                ? `"${activeQuery || 'आपकी खोज'}" से कोई भूखंड मेल नहीं खाया। कृपया 14-अंकीय ULPIN अथवा "Varanasi" या "Chennai" जैसे जिले का नाम आजमाएं।`
                : `No parcels matched "${activeQuery || 'your search'}". Try a ULPIN, or a district name like "Varanasi" or "Chennai".`}
            </p>
          </div>
        )}

        {/* Results List */}
        {results.length > 0 && (
          <div>
            <h3 style={{ fontSize: 18, margin: '0 0 14px', color: 'var(--ink)' }}>
              {isHindi ? `मिले हुए भूखंड (${results.length})` : `Matching Cadastral Parcels (${results.length})`}
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 14 }}>
              {results.map((p) => (
                <Link key={p.ulpin} href={`/parcel/${p.ulpin}`} style={{ textDecoration: 'none' }}>
                  <div
                    className="card"
                    style={{
                      padding: 20,
                      background: 'var(--surface)',
                      border: '1px solid var(--slate-light)',
                      borderRadius: 14,
                      transition: 'transform 0.15s ease, border-color 0.15s ease',
                      cursor: 'pointer',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                      <span className="code" style={{ fontSize: 13, fontWeight: 700 }}>{p.ulpin}</span>
                      <span className="badge" style={{ fontSize: 11, background: 'var(--page-bg)', color: 'var(--ink)' }}>
                        {p.area} sq.m
                      </span>
                    </div>
                    <p style={{ margin: '0 0 10px', color: 'var(--slate)', fontSize: 13 }}>
                      {p.district}, {p.state}
                    </p>
                    <span style={{ fontSize: 12, color: 'var(--marigold-deep)', fontWeight: 600 }}>
                      {isHindi ? '8-स्तरीय डॉसियर खोलें →' : 'Open 8-Layer Dossier →'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
