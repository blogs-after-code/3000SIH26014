import Link from 'next/link';
import { useLang } from '../lib/i18n';

export default function AccessRestrictedNotice({ requiredRole = 'official' }) {
  const { isHindi } = useLang();

  return (
    <div
      className="card"
      style={{
        maxWidth: 640,
        margin: '60px auto',
        padding: 36,
        textAlign: 'center',
        background: 'var(--surface)',
        border: '1px solid var(--slate-light)',
        borderRadius: 16,
      }}
    >
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: 'var(--badge-pending-bg)',
          color: 'var(--marigold-deep)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
          fontSize: 24,
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z"/>
        </svg>
      </div>
      <h2 style={{ fontSize: 22, margin: '0 0 12px', color: 'var(--ink)' }}>
        {isHindi ? 'विभागीय प्रमाणीकरण आवश्यक है' : 'Department Authorization Required'}
      </h2>
      <p style={{ color: 'var(--slate)', fontSize: 14, lineHeight: 1.6, margin: '0 0 24px' }}>
        {isHindi
          ? `यह कार्यक्षेत्र केवल अधिकृत सरकारी अधिकारियों (${requiredRole === 'official' ? 'राजस्व/निबंधन अधिकारी' : 'प्रशासक'}) के लिए आरक्षित है। कृपया जारी रखने के लिए अपने विभागीय क्रेडेंशियल्स के साथ लॉगिन करें।`
          : `This administrative portal is restricted to authorized government personnel (${requiredRole}). Please log in with your official departmental credentials to access this queue.`}
      </p>
      <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
        <Link href="/login" className="btn btn-primary">
          {isHindi ? 'अधिकारी लॉगिन →' : 'Official Login →'}
        </Link>
        <Link href="/" className="btn btn-outline">
          {isHindi ? 'मुख्य पृष्ठ पर लौटें' : 'Return to Home'}
        </Link>
      </div>
    </div>
  );
}
