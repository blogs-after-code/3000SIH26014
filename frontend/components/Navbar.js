import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useLang } from '../lib/i18n';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const { t } = useLang();

  useEffect(() => {
    const stored = window.localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  function handleLogout() {
    window.localStorage.removeItem('token');
    window.localStorage.removeItem('user');
    setUser(null);
    router.push('/');
  }

  return (
    <nav className="navbar">
      <Link href="/" className="brand">
        <svg className="brand-mark" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="3" y="3" width="18" height="18" stroke="#C97A1A" strokeWidth="2" />
          <path d="M3 9H21M9 3V21" stroke="#C97A1A" strokeWidth="1" opacity="0.6" />
          <circle cx="9" cy="9" r="1.6" fill="#C97A1A" />
        </svg>
        {t('brand')}
      </Link>
      <div className="navbar-links">
        <Link href="/search" className="nav-link">{t('navSearch')}</Link>
        {user ? (
          <>
            <Link href="/dashboard" className="nav-link">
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
  );
}
