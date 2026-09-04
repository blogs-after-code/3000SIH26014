import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useLang } from '../lib/i18n';
import Sidebar from './Sidebar';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { isHindi, t } = useLang();

  useEffect(() => {
    const stored = window.localStorage.getItem('user');
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch (e) {}
    }
  }, []);

  function handleLogout() {
    window.localStorage.removeItem('token');
    window.localStorage.removeItem('user');
    setUser(null);
    router.push('/');
  }

  return (
    <>
      <nav className="navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {/* Hamburger Menu Toggle Button */}
          <button
            type="button"
            className="navbar-menu-btn"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open navigation menu"
            title="Open Menu"
          >
            <span className="navbar-menu-icon">☰</span>
            <span className="navbar-menu-text">{isHindi ? 'मेन्यू' : 'Menu'}</span>
          </button>

          <Link href="/" className="brand">
            <svg className="brand-mark" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <rect x="1.5" y="1.5" width="21" height="21" rx="1.5" stroke="var(--marigold)" strokeWidth="1.4" opacity="0.55" />
              <path d="M1.5 8.5H22.5M1.5 15.5H22.5M8.5 1.5V22.5M15.5 1.5V22.5" stroke="var(--marigold)" strokeWidth="1.1" opacity="0.55" />
              <rect x="8.5" y="8.5" width="7" height="7" fill="var(--marigold)" />
            </svg>
            {t('brand')}
          </Link>
        </div>

        <div className="navbar-links" style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <Link href="/search" className={`nav-link ${router.pathname === '/search' ? 'active' : ''}`}>
            {isHindi ? 'भू-नक्शा' : 'GIS Map'}
          </Link>
          <Link href="/services" className={`nav-link ${router.pathname === '/services' ? 'active' : ''}`}>
            {isHindi ? 'नागरिक सेवाएं' : 'Services'}
          </Link>
          <Link href="/satellite" className={`nav-link ${router.pathname === '/satellite' ? 'active' : ''}`}>
            {isHindi ? 'उपग्रह जांच' : 'Satellite'}
          </Link>
          <Link href="/fraud-detection" className={`nav-link ${router.pathname === '/fraud-detection' ? 'active' : ''}`}>
            {isHindi ? 'धोखाधड़ी जांच' : 'Fraud Check'}
          </Link>
          <Link href="/benami" className={`nav-link ${router.pathname === '/benami' ? 'active' : ''}`}>
            {isHindi ? 'बेनामी जांच' : 'Benami Scan'}
          </Link>
          <Link href="/knowledge-hub" className={`nav-link ${router.pathname === '/knowledge-hub' ? 'active' : ''}`}>
            {isHindi ? 'विधिक केंद्र' : 'Legal Hub'}
          </Link>

          {user ? (
            <>
              <Link href={user.role === 'citizen' ? '/dashboard' : '/admin'} className="nav-link" style={{ fontWeight: 600 }}>
                {user.name} <span className="nav-role">· {user.role}</span>
              </Link>
              <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
                {t('navLogout')}
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link">{t('navLogin')}</Link>
              <Link href="/signup" className="btn btn-sm">{t('navSignup')}</Link>
            </>
          )}
        </div>
      </nav>

      {/* Slide-out Sidebar Menu */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
    </>
  );
}
