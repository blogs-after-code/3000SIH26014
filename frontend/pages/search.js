import { useState } from 'react';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import api from '../lib/api';

export default function Search() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.get('/parcels', { params: { query } });
      setResults(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <h2>Search Parcel</h2>
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          <input
            className="input"
            placeholder="Search by ULPIN or district"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn" type="submit">Search</button>
        </form>

        {loading && <p>Loading...</p>}

        {results.map((p) => (
          <Link key={p.ulpin} href={`/parcel/${p.ulpin}`} style={{ textDecoration: 'none' }}>
            <div className="card">
              <strong>{p.ulpin}</strong>
              <p>{p.district}, {p.state} — {p.area} sq.m</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
