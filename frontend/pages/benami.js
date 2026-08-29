import Navbar from '../components/Navbar';
import EntityMatchPanel from '../components/EntityMatchPanel';

export default function BenamiPage() {
  return (
    <div>
      <Navbar />
      <div className="container" style={{ paddingTop: 20 }}>
        <span className="eyebrow">AI &amp; Machine Learning Hub</span>
        <h2>Entity Matching &amp; Benami Detection</h2>
        <p style={{ color: 'var(--slate)', maxWidth: 700, marginBottom: 24 }}>
          Analyze fuzzy ownership name variations across all land records (RoR) to detect
          proxy holdings, Benami property clusters, and disguised multi-parcel ownership networks.
        </p>

        <div className="card" style={{ padding: 24 }}>
          <EntityMatchPanel />
        </div>
      </div>
    </div>
  );
}
