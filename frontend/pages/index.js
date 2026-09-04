import Head from 'next/head';
import Link from 'next/link';
import { useLang } from '../lib/i18n';

export default function Home() {
  const { isHindi, t } = useLang();

  return (
    <div>
      <Head>
        <title>
          {isHindi
            ? 'भूमिग्रिड — राष्ट्रीय एकीकृत भू-नक्शा एवं भूमि प्रशासन'
            : 'BhoomiGrid — National Cadastral & Unified Land Governance'}
        </title>
      </Head>

      {/* ---------- Hero Section ---------- */}
      <div className="hero">
        <div className="hero-grid" />
        <div className="hero-inner">
          <div className="eyebrow">{t('heroEyebrow')}</div>
          <h1>{t('heroTitle')}</h1>
          <p className="lede">{t('heroSubtitle')}</p>

          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, flexWrap: 'wrap', marginTop: 28 }}>
            <Link className="btn" href="/search" style={{ padding: '12px 24px', fontSize: 15 }}>
              {t('heroCtaMap')}
            </Link>
            <Link className="btn btn-outline" href="/services" style={{ padding: '12px 24px', fontSize: 15 }}>
              {t('heroCtaServices')}
            </Link>
          </div>

          <div className="hero-stats" style={{ marginTop: 40 }}>
            <div className="hero-stat">
              <span className="num">8</span>
              <span className="label">
                {isHindi ? 'विभागीय अभिलेख परतें\n(एकल ULPIN से जुड़ी)' : 'departmental layers\nunified per parcel'}
              </span>
            </div>
            <div className="hero-stat">
              <span className="num">14</span>
              <span className="label">
                {isHindi ? 'अंकों का भू-आधार\n(मानकीकृत भूखंड पहचान)' : 'digit Bhu-Aadhaar\ncanonical parcel ID'}
              </span>
            </div>
            <div className="hero-stat">
              <span className="num">4</span>
              <span className="label">
                {isHindi ? 'एआई व सेटेलाइट मॉडल\n(धोखाधड़ी व उपग्रह जांच)' : 'AI & ML modules\n(RAG, Satellite, Fraud)'}
              </span>
            </div>
            <div className="hero-stat">
              <span className="num">100%</span>
              <span className="label">
                {isHindi ? 'अपरिवर्तनीय ऑडिट ट्रेल\n(पारदर्शी सरकारी रिकॉर्ड)' : 'immutable audit log\ntransparent governance'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* =========================================================================
          FEATURE 1: 8-Layer Unified Model
          ========================================================================= */}
      <div className="container" style={{ paddingTop: 60, paddingBottom: 60 }}>
        <section>
          <span className="badge" style={{ background: 'var(--badge-pending-bg)', color: 'var(--marigold-deep)', marginBottom: 10 }}>
            {isHindi ? 'सुविधा #1: 360° भूखंड प्रोफाइल' : 'Feature #1: 360° Parcel Dossier'}
          </span>
          <h2 style={{ fontSize: 28, margin: '8px 0 12px', color: 'var(--ink)' }}>
            {t('f1_header')}
          </h2>
          <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 840, lineHeight: 1.6, margin: '0 0 32px' }}>
            {t('f1_desc')}
          </p>

          {/* Point-wise sub-features */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 28 }}>
            <div className="card" style={{ padding: 18, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>1. {t('f1_p1_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f1_p1_desc')}</p>
            </div>
            <div className="card" style={{ padding: 18, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>2. {t('f1_p2_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f1_p2_desc')}</p>
            </div>
            <div className="card" style={{ padding: 18, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>3. {t('f1_p3_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f1_p3_desc')}</p>
            </div>
            <div className="card" style={{ padding: 18, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>4. {t('f1_p4_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f1_p4_desc')}</p>
            </div>
            <div className="card" style={{ padding: 18, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>5. {t('f1_p5_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f1_p5_desc')}</p>
            </div>
            <div className="card" style={{ padding: 18, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>6. {t('f1_p6_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f1_p6_desc')}</p>
            </div>
            <div className="card" style={{ padding: 18, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>7. {t('f1_p7_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f1_p7_desc')}</p>
            </div>
            <div className="card" style={{ padding: 18, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>8. {t('f1_p8_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f1_p8_desc')}</p>
            </div>
          </div>

          <Link href="/parcel/UP-VAR-0001" className="btn btn-outline" style={{ padding: '10px 20px' }}>
            {isHindi ? 'नमूना 8-स्तरीय भूखंड प्रोफाइल देखें (UP-VAR-0001) →' : 'View Sample 8-Layer Dossier (UP-VAR-0001) →'}
          </Link>
        </section>
      </div>

      {/* =========================================================================
          FEATURE 2: Interactive Cadastral GIS Map Engine
          ========================================================================= */}
      <div className="section-alt" style={{ padding: '60px 0' }}>
        <div className="container">
          <section>
            <span className="badge" style={{ background: 'var(--badge-positive-bg)', color: 'var(--badge-positive-fg)', marginBottom: 10 }}>
              {isHindi ? 'सुविधा #2: राष्ट्रीय भू-नक्शा' : 'Feature #2: Cadastral GIS Engine'}
            </span>
            <h2 style={{ fontSize: 28, margin: '8px 0 12px', color: 'var(--ink)' }}>
              {t('f2_header')}
            </h2>
            <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 840, lineHeight: 1.6, margin: '0 0 32px' }}>
              {t('f2_desc')}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 28 }}>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>1. {t('f2_p1_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f2_p1_desc')}</p>
              </div>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>2. {t('f2_p2_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f2_p2_desc')}</p>
              </div>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>3. {t('f2_p3_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f2_p3_desc')}</p>
              </div>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>4. {t('f2_p4_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f2_p4_desc')}</p>
              </div>
            </div>

            <Link href="/search" className="btn btn-primary" style={{ padding: '10px 22px' }}>
              {isHindi ? 'सजीव जीआईएस भू-नक्शा खोलें →' : 'Open Cadastral GIS Map →'}
            </Link>
          </section>
        </div>
      </div>

      {/* =========================================================================
          FEATURE 3: AI & Geospatial ML Intelligence Suite
          ========================================================================= */}
      <div className="container" style={{ paddingTop: 60, paddingBottom: 60 }}>
        <section>
          <span className="badge" style={{ background: 'var(--forest-soft, rgba(34, 197, 94, 0.15))', color: 'var(--forest, #15803d)', marginBottom: 10 }}>
            {isHindi ? 'सुविधा #3: एआई व मशीन लर्निंग' : 'Feature #3: AI & Geospatial ML Suite'}
          </span>
          <h2 style={{ fontSize: 28, margin: '8px 0 12px', color: 'var(--ink)' }}>
            {t('f3_header')}
          </h2>
          <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 840, lineHeight: 1.6, margin: '0 0 32px' }}>
            {t('f3_desc')}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 18, marginBottom: 28 }}>
            <div className="card" style={{ padding: 22, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>1. {t('f3_p1_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '6px 0 16px', lineHeight: 1.5 }}>{t('f3_p1_desc')}</p>
              </div>
              <Link href="/knowledge-hub" className="btn btn-outline btn-sm" style={{ width: 'fit-content' }}>
                {isHindi ? 'विधिक केंद्र व एआई →' : 'Knowledge Hub & AI →'}
              </Link>
            </div>

            <div className="card" style={{ padding: 22, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>2. {t('f3_p2_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '6px 0 16px', lineHeight: 1.5 }}>{t('f3_p2_desc')}</p>
              </div>
              <Link href="/satellite" className="btn btn-outline btn-sm" style={{ width: 'fit-content' }}>
                {isHindi ? 'उपग्रह जांच खोलें →' : 'Launch Satellite Tool →'}
              </Link>
            </div>

            <div className="card" style={{ padding: 22, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>3. {t('f3_p3_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '6px 0 16px', lineHeight: 1.5 }}>{t('f3_p3_desc')}</p>
              </div>
              <Link href="/fraud-detection" className="btn btn-outline btn-sm" style={{ width: 'fit-content' }}>
                {isHindi ? 'धोखाधड़ी स्कैनर खोलें →' : 'Open Fraud Scanner →'}
              </Link>
            </div>

            <div className="card" style={{ padding: 22, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>4. {t('f3_p4_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '6px 0 16px', lineHeight: 1.5 }}>{t('f3_p4_desc')}</p>
              </div>
              <Link href="/benami" className="btn btn-outline btn-sm" style={{ width: 'fit-content' }}>
                {isHindi ? 'बेनामी जांच खोलें →' : 'Launch Benami Scanner →'}
              </Link>
            </div>
          </div>
        </section>
      </div>

      {/* =========================================================================
          FEATURE 4: Citizen Land Services & Applications
          ========================================================================= */}
      <div className="section-alt" style={{ padding: '60px 0' }}>
        <div className="container">
          <section>
            <span className="badge" style={{ background: 'var(--badge-pending-bg)', color: 'var(--marigold-deep)', marginBottom: 10 }}>
              {isHindi ? 'सुविधा #4: नागरिक सेवाएं' : 'Feature #4: Citizen Land Services'}
            </span>
            <h2 style={{ fontSize: 28, margin: '8px 0 12px', color: 'var(--ink)' }}>
              {t('f4_header')}
            </h2>
            <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 840, lineHeight: 1.6, margin: '0 0 32px' }}>
              {t('f4_desc')}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 28 }}>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>1. {t('f4_p1_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f4_p1_desc')}</p>
              </div>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>2. {t('f4_p2_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f4_p2_desc')}</p>
              </div>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>3. {t('f4_p3_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f4_p3_desc')}</p>
              </div>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>4. {t('f4_p4_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f4_p4_desc')}</p>
              </div>
            </div>

            <Link href="/services" className="btn btn-primary" style={{ padding: '10px 22px' }}>
              {isHindi ? 'ऑनलाइन सेवाओं हेतु आवेदन करें →' : 'Apply for Online Services →'}
            </Link>
          </section>
        </div>
      </div>

      {/* =========================================================================
          FEATURE 5: Legal Knowledge Hub & FAQs
          ========================================================================= */}
      <div className="container" style={{ paddingTop: 60, paddingBottom: 60 }}>
        <section>
          <span className="badge" style={{ background: 'var(--badge-positive-bg)', color: 'var(--badge-positive-fg)', marginBottom: 10 }}>
            {isHindi ? 'सुविधा #5: विधिक साक्षरता' : 'Feature #5: Legal Knowledge Hub'}
          </span>
          <h2 style={{ fontSize: 28, margin: '8px 0 12px', color: 'var(--ink)' }}>
            {t('f5_header')}
          </h2>
          <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 840, lineHeight: 1.6, margin: '0 0 32px' }}>
            {t('f5_desc')}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 28 }}>
            <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>1. {t('f5_p1_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f5_p1_desc')}</p>
            </div>
            <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>2. {t('f5_p2_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f5_p2_desc')}</p>
            </div>
            <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>3. {t('f5_p3_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f5_p3_desc')}</p>
            </div>
            <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
              <strong style={{ fontSize: 15, color: 'var(--ink)' }}>4. {t('f5_p4_title')}</strong>
              <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f5_p4_desc')}</p>
            </div>
          </div>

          <Link href="/knowledge-hub" className="btn btn-outline" style={{ padding: '10px 22px' }}>
            {isHindi ? 'विधिक केंद्र व प्रश्नोत्तरी खोलें →' : 'Explore Legal Knowledge Hub & FAQs →'}
          </Link>
        </section>
      </div>

      {/* =========================================================================
          FEATURE 6: Department Official Workspace & Audit Management
          ========================================================================= */}
      <div className="section-alt" style={{ padding: '60px 0' }}>
        <div className="container">
          <section>
            <span className="badge" style={{ background: 'var(--badge-pending-bg)', color: 'var(--marigold-deep)', marginBottom: 10 }}>
              {isHindi ? 'सुविधा #6: विभागीय कार्यक्षेत्र' : 'Feature #6: Official Workspace'}
            </span>
            <h2 style={{ fontSize: 28, margin: '8px 0 12px', color: 'var(--ink)' }}>
              {t('f6_header')}
            </h2>
            <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 840, lineHeight: 1.6, margin: '0 0 32px' }}>
              {t('f6_desc')}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginBottom: 28 }}>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>1. {t('f6_p1_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f6_p1_desc')}</p>
              </div>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>2. {t('f6_p2_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f6_p2_desc')}</p>
              </div>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>3. {t('f6_p3_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f6_p3_desc')}</p>
              </div>
              <div className="card" style={{ padding: 20, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
                <strong style={{ fontSize: 15, color: 'var(--ink)' }}>4. {t('f6_p4_title')}</strong>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.5 }}>{t('f6_p4_desc')}</p>
              </div>
            </div>

            <Link href="/admin" className="btn btn-primary" style={{ padding: '10px 22px' }}>
              {isHindi ? 'विभागीय पोर्टल व ऑडिट लॉग खोलें →' : 'Access Official Console & Audit Logs →'}
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
