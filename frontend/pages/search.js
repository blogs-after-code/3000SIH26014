import { useState } from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import ParcelMap from '../components/ParcelMap';
import api from '../lib/api';

export default function Search() {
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
      setActiveQuery(q); // triggers the map to reload with the same filter
      setSearched(true);
    } catch (err) {
      setError('Search failed. Please check your connection and try again.');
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
      <Navbar />
      <div className="container">
        <span className="eyebrow">Base Layer · Cadastral Parcels</span>
        <h2>Search Parcel</h2>
        <p style={{ color: 'var(--slate)', maxWidth: 520, marginTop: -6 }}>
          Find a parcel by its ULPIN or district. No account needed to view what's on record.
        </p>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, margin: '20px 0 24px' }}>
          <input
            className="input"
            placeholder="e.g. UP-VAR-00142 or Varanasi"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn" type="submit" disabled={loading}>
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>

        <div className="demo-row">
          <span className="demo-label">Try a demo parcel:</span>
          <button type="button" className="demo-chip" onClick={() => tryDemo('UP-VAR-0001')}>
            <span className="code">UP-VAR-0001</span> Varanasi, UP
          </button>
          <button type="button" className="demo-chip" onClick={() => tryDemo('UP-VAR-0002')}>
            <span className="code">UP-VAR-0002</span> Varanasi, UP
          </button>
          <button type="button" className="demo-chip" onClick={() => tryDemo('TN-CHN-8821')}>
            <span className="code">TN-CHN-8821</span> Sholinganallur, TN
          </button>
          <button type="button" className="demo-chip" onClick={() => tryDemo('TN-CHN-8822')}>
            <span className="code">TN-CHN-8822</span> Sholinganallur, TN
          </button>
          <button type="button" className="demo-chip" onClick={() => tryDemo('UP-LKO-0014')}>
            <span className="code">UP-LKO-0014</span> Lucknow · active dispute
          </button>
          <button type="button" className="demo-chip" onClick={() => tryDemo('UP-AGR-0042')}>
            <span className="code">UP-AGR-0042</span> Agra · tax overdue
          </button>
        </div>

        <ParcelMap query={activeQuery} />

        {error && <p style={{ color: 'var(--rust)' }}>{error}</p>}
        {!loading && !error && searched && results.length === 0 && (
          <div className="card">
            <p style={{ margin: 0 }}>No parcels matched "{activeQuery || 'your search'}". Try a
            ULPIN, or just a district name like "Varanasi" or "Chennai".</p>
          </div>
        )}

        {results.map((p) => (
          <Link key={p.ulpin} href={`/parcel/${p.ulpin}`} style={{ textDecoration: 'none' }}>
            <div className="card">
              <span className="code">{p.ulpin}</span>
              <p style={{ margin: '8px 0 0', color: 'var(--slate)' }}>{p.district}, {p.state} — {p.area} sq.m</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
