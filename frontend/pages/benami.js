import Head from 'next/head';
import Link from 'next/link';
import EntityMatchPanel from '../components/EntityMatchPanel';
import { useLang } from '../lib/i18n';

export default function BenamiPage() {
  const { isHindi } = useLang();

  return (
    <div>
      <Head>
        <title>
          {isHindi ? 'बेनामी संपत्ति एवं नाम मिलान — भूमिग्रिड' : 'Benami & Entity Matching — BhoomiGrid'}
        </title>
      </Head>

      <div className="container" style={{ paddingTop: 28, paddingBottom: 60 }}>
        {/* Breadcrumb Navigation */}
        <div style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--slate)', marginBottom: 16 }}>
          <Link href="/" style={{ color: 'var(--slate)', textDecoration: 'none' }}>
            {isHindi ? 'होम' : 'Home'}
          </Link>
          <span>/</span>
          <span style={{ color: 'var(--ink)', fontWeight: 600 }}>
            {isHindi ? 'बेनामी व नाम मिलान' : 'Benami & Entity Matching'}
          </span>
        </div>

        {/* Feature Header */}
        <div style={{ marginBottom: 28 }}>
          <span
            className="badge"
            style={{
              background: 'var(--badge-pending-bg)',
              color: 'var(--badge-pending-fg)',
              marginBottom: 8,
              fontSize: 12,
            }}
          >
            {isHindi ? 'एआई स्वामित्व एवं सतर्कता आसूचना' : 'AI Ownership & Vigilance Intelligence'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '6px 0 10px', color: 'var(--ink)' }}>
            {isHindi ? 'बेनामी संपत्ति एवं संदेहास्पद स्वामित्व जांच' : 'Benami Property & Fuzzy Entity Matching Intelligence'}
          </h1>
          <p style={{ color: 'var(--slate)', maxWidth: 840, fontSize: 15, lineHeight: 1.6, margin: 0 }}>
            {isHindi
              ? 'खतौनी और रजिस्ट्री अभिलेखों में नामों की वर्तनी (Spelling) के हेर-फेर, उपनामों, संक्षिप्त नामों और फर्जी मुखौटा कंपनियों के पीछे छिपी बेनामी जमीनों और संदेहास्पद भूखंड समूहों को आर्टिफिशियल इंटेलिजेंस से उजागर करें।'
              : 'Detect proxy holdings, Benami property clusters, and disguised multi-parcel ownership networks across revenue records using phonetic and RapidFuzz token matching algorithms.'}
          </p>
        </div>

        {/* Point-wise Sub-Features in Easy Language */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginBottom: 28 }}>
          <div className="card" style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--rust)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 01</div>
            <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
              {isHindi ? '1. स्पेलिंग व उपनाम मिलान' : '1. Fuzzy Name Matching'}
            </strong>
            <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.4 }}>
              {isHindi
                ? 'राजेश कुमार, आर.के. सिंह, और राजेश के. जैसे मिलते-जुलते नामों का स्वतः मिलान।'
                : 'Identifies spelling typos, initials, and phonetic aliases with high confidence.'}
            </p>
          </div>

          <div className="card" style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--rust)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 02</div>
            <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
              {isHindi ? '2. बेनामी भूखंड समूह पहचान' : '2. Cluster Detection'}
            </strong>
            <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.4 }}>
              {isHindi
                ? 'एक ही वास्तविक व्यक्ति अथवा गिरोह द्वारा अलग-अलग नामों से खरीदी गई जमीनों का क्लस्टर।'
                : 'Uncovers hidden clusters of parcels accumulated across multiple alias identities.'}
            </p>
          </div>

          <div className="card" style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--rust)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 03</div>
            <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
              {isHindi ? '3. सीलिंग चोरी व मुखौटा जांच' : '3. Ceiling Evasion Scanner'}
            </strong>
            <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.4 }}>
              {isHindi
                ? 'कृषि भूमि सीमा (Land Ceiling) से बचने के लिए रिश्तेदारों के नाम ली गई जमीन पकड़ना।'
                : 'Detects disproportionate land holdings designed to bypass state agricultural ceiling limits.'}
            </p>
          </div>

          <div className="card" style={{ padding: 16, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--rust)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 04</div>
            <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
              {isHindi ? '4. सतर्कता व आयकर सहयोग' : '4. Anti-Corruption Vigilance'}
            </strong>
            <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.4 }}>
              {isHindi
                ? 'सतर्कता विभाग और राजस्व अधिकारियों हेतु तत्काल जांच रिपोर्ट व साक्ष्य तालिका।'
                : 'Provides revenue enforcement and income tax authorities with instant audit trails.'}
            </p>
          </div>
        </div>

        {/* Entity Match Panel Card */}
        <div className="card" style={{ padding: 28, background: 'var(--surface)', border: '1px solid var(--slate-light)', borderRadius: 16 }}>
          <EntityMatchPanel />
        </div>
      </div>
    </div>
  );
}
