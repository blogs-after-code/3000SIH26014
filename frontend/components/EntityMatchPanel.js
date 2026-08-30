import { useState } from 'react';
import { mlApi } from '../lib/api';

/**
 * EntityMatchPanel — Fuzzy name matching and Benami cluster scanning tool
 * for officials on the Staff Dashboard.
 */
export default function EntityMatchPanel() {
  // ---- Name match state ----
  const [name, setName] = useState('');
  const [matches, setMatches] = useState(null);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchError, setMatchError] = useState('');

  // ---- Benami scan state ----
  const [clusters, setClusters] = useState(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState('');

  async function handleMatch() {
    const q = name.trim();
    if (!q) return;
    setMatchLoading(true);
    setMatchError('');
    setMatches(null);
    try {
      const res = await mlApi.post('/entity-matching/match', { name: q });
      setMatches(res.data);
    } catch {
      setMatchError('Could not run name match.');
    } finally {
      setMatchLoading(false);
    }
  }

  async function handleBenamiScan() {
    setScanLoading(true);
    setScanError('');
    setClusters(null);
    try {
      const res = await mlApi.get('/entity-matching/benami-scan');
      setClusters(res.data);
    } catch {
      setScanError('Could not run Benami scan.');
    } finally {
      setScanLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleMatch();
    }
  }

  return (
    <section className="entity-panel">
      <div className="section-header" style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: 20 }}>🔎 Entity Matching & Benami Scanner</h2>
      </div>

      <p className="entity-panel-desc">
        Search for fuzzy name matches across all ownership records (RoR). Detects
        proxy ownership patterns and name-variant clusters.
      </p>

      {/* --- Name match --- */}
      <div className="entity-search-row">
        <input
          type="text"
          placeholder="Enter owner name to match (e.g. Ram Prasad)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={matchLoading}
        />
        <button className="btn" onClick={handleMatch} disabled={matchLoading || !name.trim()}>
          {matchLoading ? 'Searching…' : 'Search'}
        </button>
      </div>

      {matchError && <p style={{ color: 'var(--rust)' }}>{matchError}</p>}

      {matches && (
        <div className="card" style={{ marginBottom: 20 }}>
          <span className="eyebrow" style={{ marginBottom: 8 }}>
            Results for "{matches.query_name}" — {matches.matches.length} match{matches.matches.length !== 1 ? 'es' : ''}
          </span>
          {matches.matches.length === 0 ? (
            <p style={{ color: 'var(--slate)', margin: '8px 0 0' }}>No similar names found.</p>
          ) : (
            <table className="entity-table">
              <thead>
                <tr>
                  <th>Owner Name</th>
                  <th>Similarity</th>
                  <th>Parcel ULPIN</th>
                  <th>Ownership</th>
                </tr>
              </thead>
              <tbody>
                {matches.matches.map((m, i) => (
                  <tr key={i}>
                    <td>{m.owner_name}</td>
                    <td>
                      <span className="entity-similarity">
                        <span className="entity-sim-bar">
                          <span className="entity-sim-fill" style={{ width: `${m.similarity}%` }} />
                        </span>
                        {m.similarity.toFixed(0)}%
                      </span>
                    </td>
                    <td>
                      <a href={`/parcel/${m.parcel_ulpin}`}>{m.parcel_ulpin}</a>
                    </td>
                    <td>{m.ownership_type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* --- Benami scan --- */}
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
        <button className="entity-benami-btn" onClick={handleBenamiScan} disabled={scanLoading}>
          {scanLoading ? 'Scanning…' : '🕵️ Run Benami Cluster Scan'}
        </button>
        {scanLoading && <span style={{ color: 'var(--slate)', fontSize: 13 }}>Scanning all ownership records…</span>}
      </div>

      {scanError && <p style={{ color: 'var(--rust)' }}>{scanError}</p>}

      {clusters && (
        <div>
          <span className="eyebrow" style={{ marginBottom: 12, display: 'block' }}>
            {clusters.cluster_count} cluster{clusters.cluster_count !== 1 ? 's' : ''} found (threshold: {clusters.threshold}%)
          </span>
          {clusters.clusters.length === 0 ? (
            <p style={{ color: 'var(--slate)' }}>No suspicious name-variant clusters detected.</p>
          ) : (
            clusters.clusters.map((c, i) => (
              <div key={i} className="entity-cluster">
                <div className="entity-cluster-header">
                  <strong>Cluster #{i + 1}</strong>
                  <span className="entity-cluster-count">{c.names?.length || c.members?.length || '?'} name variants</span>
                </div>
                <div className="entity-cluster-members">
                  {(c.names || c.members || []).map((n, j) => (
                    <span key={j} className="entity-cluster-member">
                      {typeof n === 'string' ? n : `${n.owner_name} (${n.parcel_ulpin})`}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}
