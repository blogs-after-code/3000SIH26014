import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useLang } from '../lib/i18n';

export default function Sidebar({ isOpen, onClose }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const { isHindi } = useLang();

  useEffect(() => {
    const stored = window.localStorage.getItem('user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (e) {}
    }
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen) onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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
            <span>{isHindi ? 'भूमिग्रिड मेन्यू' : 'BhoomiGrid Menu'}</span>
          </div>
          <button className="sidebar-close-btn" onClick={onClose} aria-label="Close menu">✕</button>
        </div>

        {user && (
          <div className="sidebar-user-box">
            <div className="sidebar-user-name">{user.name}</div>
            <div className="sidebar-user-role">
              {isHindi ? 'पद/भूमिका:' : 'Role:'}{' '}
              <span className="badge badge-approved" style={{ fontSize: 11 }}>{user.role}</span>
            </div>
          </div>
        )}

        <nav className="sidebar-nav">
          {/* Core Platform Section */}
          <div className="sidebar-section-title">
            {isHindi ? 'सार्वजनिक नागरिक मंच' : 'Core Public Platform'}
          </div>
          <Link href="/" className={`sidebar-link ${router.pathname === '/' ? 'active' : ''}`}>
            {isHindi ? 'मुख्य अवलोकन (होम)' : 'Home Overview'}
          </Link>
          <Link href="/search" className={`sidebar-link ${router.pathname === '/search' ? 'active' : ''}`}>
            {isHindi ? 'जीआईएस भू-नक्शा एवं पार्सल सर्च' : 'Cadastral GIS Map & Search'}
          </Link>
          <Link href="/services" className={`sidebar-link ${router.pathname === '/services' ? 'active' : ''}`}>
            {isHindi ? 'नागरिक सेवाएं एवं दाखिल-खारिज' : 'Citizen Land Services & Mutation'}
          </Link>
          <Link href="/knowledge-hub" className={`sidebar-link ${router.pathname === '/knowledge-hub' ? 'active' : ''}`}>
            {isHindi ? 'विधिक ज्ञान केंद्र व शब्दावली' : 'Legal Knowledge Hub & FAQs'}
          </Link>

          {/* AI & ML Intelligence Section */}
          <div className="sidebar-section-title">
            {isHindi ? 'आर्टिफिशियल इंटेलिजेंस एवं सेटेलाइट' : 'AI & Geospatial ML Intelligence'}
          </div>
          <Link href="/satellite" className={`sidebar-link ${router.pathname === '/satellite' ? 'active' : ''}`}>
            {isHindi ? 'उपग्रह परिवर्तन अन्वेषण (NDVI)' : 'Satellite Land Change (NDVI)'}
          </Link>
          <Link href="/fraud-detection" className={`sidebar-link ${router.pathname === '/fraud-detection' ? 'active' : ''}`}>
            {isHindi ? 'धोखाधड़ी व जोखिम स्कैनर' : 'Fraud & Anomaly Risk Scanner'}
          </Link>
          <Link href="/benami" className={`sidebar-link ${router.pathname === '/benami' ? 'active' : ''}`}>
            {isHindi ? 'बेनामी व नाम मिलान स्कैनर' : 'Benami & Entity Scanner'}
          </Link>

          {/* Dashboards Section */}
          <div className="sidebar-section-title">
            {isHindi ? 'प्रशासनिक व उपयोगकर्ता डैशबोर्ड' : 'Dashboards & Administration'}
          </div>
          <Link href="/dashboard" className={`sidebar-link ${router.pathname === '/dashboard' ? 'active' : ''}`}>
            {isHindi ? 'नागरिक भूमि डैशबोर्ड' : 'Citizen Land Dashboard'}
          </Link>
          <Link href="/admin" className={`sidebar-link ${router.pathname === '/admin' ? 'active' : ''}`}>
            {isHindi ? 'विभागीय अधिकारी पोर्टल व ऑडिट' : 'Official Portal & Audit Log'}
          </Link>

          {/* Sample Parcels */}
          <div className="sidebar-section-title">
            {isHindi ? 'नमूना भूखंड (ULPIN)' : 'Sample Parcels'}
          </div>
          <div className="sidebar-parcels-grid">
            <Link href="/parcel/UP-VAR-0001" className="sidebar-parcel-chip">UP-VAR-0001</Link>
            <Link href="/parcel/UP-VAR-0002" className="sidebar-parcel-chip">UP-VAR-0002</Link>
            <Link href="/parcel/UP-LKO-0014" className="sidebar-parcel-chip">UP-LKO-0014</Link>
            <Link href="/parcel/TN-CHN-8821" className="sidebar-parcel-chip">TN-CHN-8821</Link>
          </div>
        </nav>
      </aside>
    </>
  );
}
