import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';

export default function Sidebar({ isOpen, onClose }) {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = window.localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, [isOpen]);

  // Close sidebar on ESC key
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Close sidebar when route changes
  useEffect(() => {
    onClose();
  }, [router.asPath]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="sidebar-backdrop" onClick={onClose} />

      {/* Drawer */}
      <aside className="sidebar-drawer">
        <div className="sidebar-header">
          <div className="sidebar-brand">
            <svg className="brand-mark" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" style={{ width: 22, height: 22 }}>
              <rect x="1.5" y="1.5" width="21" height="21" rx="1.5" stroke="var(--marigold)" strokeWidth="1.4" opacity="0.55" />
              <path d="M1.5 8.5H22.5M1.5 15.5H22.5M8.5 1.5V22.5M15.5 1.5V22.5" stroke="var(--marigold)" strokeWidth="1.1" opacity="0.55" />
              <rect x="8.5" y="8.5" width="7" height="7" fill="var(--marigold)" />
            </svg>
            <span>BhoomiGrid Menu</span>
          </div>
          <button className="sidebar-close-btn" onClick={onClose} aria-label="Close menu">✕</button>
        </div>

        {user && (
          <div className="sidebar-user-box">
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-role">Role: <span className="badge badge-approved" style={{ fontSize: 11 }}>{user.role}</span></div>
          </div>
        )}

        <nav className="sidebar-nav">
          <div className="sidebar-section-title">Navigation</div>
          <Link href="/" className={`sidebar-link ${router.pathname === '/' ? 'active' : ''}`}>
            🏠 Home Overview
          </Link>
          <Link href="/search" className={`sidebar-link ${router.pathname === '/search' ? 'active' : ''}`}>
            🔍 Parcel Search &amp; GIS Map
          </Link>
          <Link href="/dashboard" className={`sidebar-link ${router.pathname === '/dashboard' ? 'active' : ''}`}>
            📊 User &amp; Staff Dashboard
          </Link>

          <div className="sidebar-section-title">AI &amp; ML Intelligence</div>
          <Link href="/benami" className={`sidebar-link ${router.pathname === '/benami' ? 'active' : ''}`}>
            🕵️ Benami &amp; Entity Scanner
          </Link>
          <Link href="/parcel/UP-VAR-0001" className="sidebar-link">
            🛡️ Title Risk Score (UP-VAR-0001)
          </Link>
          <Link href="/parcel/UP-LKO-0014" className="sidebar-link">
            ⚠️ High Risk Anomaly (UP-LKO-0014)
          </Link>
          <Link href="/parcel/UP-VAR-0001" className="sidebar-link">
            🛰️ Satellite Land Change (NDVI)
          </Link>

          <div className="sidebar-section-title">Sample Parcels</div>
          <div className="sidebar-parcels-grid">
            <Link href="/parcel/UP-VAR-0001" className="sidebar-parcel-chip">UP-VAR-0001</Link>
            <Link href="/parcel/UP-VAR-0002" className="sidebar-parcel-chip">UP-VAR-0002</Link>
            <Link href="/parcel/UP-LKO-0014" className="sidebar-parcel-chip">UP-LKO-0014</Link>
            <Link href="/parcel/UP-AGR-0042" className="sidebar-parcel-chip">UP-AGR-0042</Link>
            <Link href="/parcel/TN-CHN-8821" className="sidebar-parcel-chip">TN-CHN-8821</Link>
            <Link href="/parcel/TN-CHN-8822" className="sidebar-parcel-chip">TN-CHN-8822</Link>
          </div>

          <div className="sidebar-section-title">Microservice API Links</div>
          <a href="http://localhost:8001/docs" target="_blank" rel="noreferrer" className="sidebar-link sidebar-link-ext">
            ⚡ ML API Swagger (Port 8001) ↗
          </a>
          <a href="http://localhost:8000/docs" target="_blank" rel="noreferrer" className="sidebar-link sidebar-link-ext">
            🤖 RAG API Docs (Port 8000) ↗
          </a>
          <a href="http://localhost:5000/api/health" target="_blank" rel="noreferrer" className="sidebar-link sidebar-link-ext">
            🗄️ Backend API (Port 5000) ↗
          </a>
        </nav>
      </aside>
    </>
  );
}
