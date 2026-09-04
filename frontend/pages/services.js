import { useState, useEffect } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useLang } from '../lib/i18n';
import api from '../lib/api';

const SERVICE_TYPES = [
  {
    id: 'mutation',
    titleEn: 'Dakhil Kharij (Land Mutation)',
    titleHi: 'दाखिल-खारिज (नामांतरण)',
    descEn: 'Update ownership records after sale deed registration, gift, or inheritance.',
    descHi: 'बैनामा रजिस्ट्री, उपहार अथवा वसीयत के बाद खतौनी में नया नाम दर्ज कराने हेतु।',
    tag: 'MUTATION',
  },
  {
    id: 'encumbrance_certificate',
    titleEn: 'Encumbrance Certificate (EC)',
    titleHi: 'भारमुक्त प्रमाण पत्र (EC)',
    descEn: 'Official certification that the parcel has no bank mortgage or court lien.',
    descHi: 'प्रमाणित पत्र कि जमीन पर कोई पूर्व बैंक ऋण अथवा अदालती कुर्की नहीं है।',
    tag: 'CERTIFICATE',
  },
  {
    id: 'certified_ror',
    titleEn: 'Certified RoR / Khatauni Copy',
    titleHi: 'प्रमाणित खतौनी / नकल',
    descEn: 'Digitally signed copy of current land record for banking or legal use.',
    descHi: 'सरकारी व बैंक कार्यों हेतु प्रमाणित डिजिटल हस्ताक्षरित खतौनी।',
    tag: 'ROR COPY',
  },
  {
    id: 'boundary_demarcation',
    titleEn: 'Boundary Survey & Demarcation',
    titleHi: 'मेड़ व सीमांकन पैमाइश',
    descEn: 'Request official revenue surveyor to demarcate plot boundary on ground.',
    descHi: 'जमीन की मेड़ व सीमा पर सरकारी कानूनगो / लेखपाल द्वारा पैमाइश हेतु।',
    tag: 'SURVEY',
  },
];

export default function ServicesPage() {
  const { isHindi } = useLang();
  const router = useRouter();

  const [selectedService, setSelectedService] = useState('mutation');
  const [ulpin, setUlpin] = useState('');
  const [notes, setNotes] = useState('');
  const [applicantName, setApplicantName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [requests, setRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  useEffect(() => {
    if (router.query.ulpin) {
      setUlpin(String(router.query.ulpin));
    }
    loadRequests();
  }, [router.query.ulpin]);

  async function loadRequests() {
    setLoadingRequests(true);
    try {
      const res = await api.get('/requests');
      setRequests(res.data || []);
    } catch (err) {
      console.warn('Could not fetch requests:', err.message);
    } finally {
      setLoadingRequests(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!ulpin.trim()) {
      setError(isHindi ? 'कृपया 14-अंकीय यूएलपीआईएन दर्ज करें।' : 'Please enter a 14-digit ULPIN.');
      return;
    }

    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      await api.post('/requests', {
        parcel_ulpin: ulpin.trim(),
        type: selectedService,
        notes: notes.trim(),
        applicant_name: applicantName.trim(),
      });
      setMessage(
        isHindi
          ? `आपका ${selectedService} आवेदन सफलतापूर्वक दर्ज कर लिया गया है। आवेदन ट्रैकर नीचे देखें।`
          : `Your application for ${selectedService} has been registered successfully. View live status below.`
      );
      setNotes('');
      loadRequests();
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.error ||
          (isHindi
            ? 'आवेदन दर्ज करने में समस्या आई। कृपया पुनः प्रयास करें अथवा लॉगिन की जांच करें।'
            : 'Failed to submit application. Please check your login status.')
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Head>
        <title>
          {isHindi ? 'नागरिक भूमि सेवाएं — भूमिग्रिड' : 'Citizen Land Services — BhoomiGrid'}
        </title>
      </Head>

      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '36px 20px 80px' }}>
        {/* Breadcrumb Navigation */}
        <div style={{ display: 'flex', gap: 8, fontSize: 13, color: 'var(--slate)', marginBottom: 16 }}>
          <Link href="/" style={{ color: 'var(--slate)', textDecoration: 'none' }}>
            {isHindi ? 'होम' : 'Home'}
          </Link>
          <span>/</span>
          <span style={{ color: 'var(--ink)', fontWeight: 600 }}>
            {isHindi ? 'नागरिक भूमि सेवाएं' : 'Citizen Land Services'}
          </span>
        </div>

        {/* Feature Header */}
        <div style={{ marginBottom: 32 }}>
          <span
            className="badge"
            style={{
              background: 'var(--forest-soft, rgba(34, 197, 94, 0.15))',
              color: 'var(--forest, #15803d)',
              marginBottom: 10,
              fontSize: 12,
              letterSpacing: '0.04em',
            }}
          >
            {isHindi ? 'प्रत्यक्ष नागरिक सेवा वितरण' : 'Direct Citizen Public Service Delivery'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '8px 0 12px', color: 'var(--ink)' }}>
            {isHindi ? 'नागरिक भूमि सेवाएं एवं ऑनलाइन आवेदन' : 'Citizen Land Services & Digital Applications'}
          </h1>
          <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 880, lineHeight: 1.6, margin: 0 }}>
            {isHindi
              ? 'तहसील अथवा रजिस्ट्री कार्यालय के चक्कर काटे बिना दाखिल-खारिज (नामांतरण), भारमुक्त प्रमाण पत्र (EC), प्रमाणित खतौनी और सीमांकन पैमाइश हेतु सीधे ऑनलाइन आवेदन करें एवं सजीव स्थिति ट्रैक करें।'
              : 'Empowering landowners and citizens across India. Submit applications for land mutations, encumbrance certificates, certified title records, and boundary surveys with transparent digital tracking.'}
          </p>
        </div>

        {/* Point-wise Sub-Features in Easy Language */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 16,
            marginBottom: 36,
          }}
        >
          <div
            className="card"
            style={{
              padding: 20,
              background: 'var(--surface)',
              border: '1px solid var(--slate-light)',
              borderRadius: 14,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 01</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '1. ऑनलाइन दाखिल-खारिज (Mutation)' : '1. Digital Mutation (Dakhil Kharij)'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'जमीन खरीदने, वसीयत या बंटवारे के बाद राजस्व खतौनी में अपना नाम दर्ज कराने का सीधा आवेदन।'
                : 'Direct application for ownership transfer in revenue records following a registered sale or inheritance.'}
            </p>
          </div>

          <div
            className="card"
            style={{
              padding: 20,
              background: 'var(--surface)',
              border: '1px solid var(--slate-light)',
              borderRadius: 14,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 02</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '2. भारमुक्त प्रमाण पत्र (EC)' : '2. Encumbrance Certificate (EC)'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'बैंक ऋण हेतु आधिकारिक सरकारी प्रमाण पत्र कि जमीन पर कोई पूर्व बैंक बंधक या विवाद नहीं है।'
                : 'Official certification confirming clean title and absence of registered mortgages or liens.'}
            </p>
          </div>

          <div
            className="card"
            style={{
              padding: 20,
              background: 'var(--surface)',
              border: '1px solid var(--slate-light)',
              borderRadius: 14,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 03</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '3. प्रमाणित खतौनी / नकल' : '3. Certified RoR (Record of Rights)'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'सरकारी, अदालती व बैंक कार्यों हेतु डिजिटल रूप से हस्ताक्षरित खतौनी की सत्यापित प्रति।'
                : 'Instant digital access to certified title deeds with cryptographic verification and QR codes.'}
            </p>
          </div>

          <div
            className="card"
            style={{
              padding: 20,
              background: 'var(--surface)',
              border: '1px solid var(--slate-light)',
              borderRadius: 14,
            }}
          >
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--teal)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 04</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '4. सजीव आवेदन ट्रैकिंग' : '4. Real-Time Application Tracking'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'अपने आवेदन की प्रगति, संबंधित अधिकारी की जांच और अनुमोदन स्थिति को पारदर्शी रूप से देखें।'
                : 'Transparent end-to-end tracking with clear officer remarks, timestamps, and resolution badges.'}
            </p>
          </div>
        </div>

        {/* Application Form */}
        <div
          className="card"
          style={{
            padding: 32,
            background: 'var(--surface)',
            border: '1px solid var(--slate-light)',
            borderRadius: 16,
            marginBottom: 36,
          }}
        >
          <h2 style={{ fontSize: 20, margin: '0 0 20px', color: 'var(--ink)' }}>
            {isHindi ? 'नई सेवा हेतु ऑनलाइन आवेदन भरें' : 'Submit a New Land Service Application'}
          </h2>

          {/* Service Selector Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12, marginBottom: 24 }}>
            {SERVICE_TYPES.map((st) => (
              <div
                key={st.id}
                onClick={() => setSelectedService(st.id)}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  cursor: 'pointer',
                  border: selectedService === st.id ? '2px solid var(--marigold-deep)' : '1px solid var(--slate-light)',
                  background: selectedService === st.id ? 'var(--page-bg)' : 'var(--surface)',
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ marginBottom: 6 }}>
                  <span className="badge" style={{ fontSize: 10, background: 'var(--page-bg)', color: 'var(--teal)', padding: '2px 8px' }}>
                    {st.tag}
                  </span>
                </div>
                <strong style={{ fontSize: 14, color: 'var(--ink)' }}>
                  {isHindi ? st.titleHi : st.titleEn}
                </strong>
                <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0', lineHeight: 1.4 }}>
                  {isHindi ? st.descHi : st.descEn}
                </p>
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16, marginBottom: 20 }}>
              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--ink)' }}>
                  {isHindi ? '14-अंकीय भू-आधार (ULPIN) *' : '14-Digit Parcel ULPIN *'}
                </label>
                <input
                  type="text"
                  value={ulpin}
                  onChange={(e) => setUlpin(e.target.value)}
                  placeholder="e.g. UP-VAR-0001"
                  className="input"
                  style={{ width: '100%', fontFamily: 'var(--font-mono)' }}
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--ink)' }}>
                  {isHindi ? 'आवेदक का नाम' : 'Applicant Full Name'}
                </label>
                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  placeholder={isHindi ? 'उदा. राजेश कुमार सिंह' : 'e.g. Rajesh Kumar Singh'}
                  className="input"
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, marginBottom: 6, color: 'var(--ink)' }}>
                {isHindi ? 'आवेदन का विवरण / प्रयोजन' : 'Application Notes / Remarks'}
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder={
                  isHindi
                    ? 'आवेदन का उद्देश्य अथवा सहायक दस्तावेज संदर्भ दर्ज करें...'
                    : 'Provide transaction details, deed reference, or specific request details...'
                }
                className="input"
                style={{ width: '100%', resize: 'vertical' }}
              />
            </div>

            {error && (
              <div style={{ color: 'var(--rust)', fontSize: 14, marginBottom: 16 }}>
                {error}
              </div>
            )}
            {message && (
              <div style={{ color: 'var(--teal)', fontSize: 14, marginBottom: 16, fontWeight: 600 }}>
                {message}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ padding: '12px 28px' }}>
              {submitting
                ? isHindi
                  ? 'आवेदन जमा हो रहा है...'
                  : 'Submitting Application...'
                : isHindi
                ? 'आवेदन जमा करें'
                : 'Submit Application'}
            </button>
          </form>
        </div>

        {/* Existing Service Requests Queue */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h2 style={{ fontSize: 20, margin: 0, color: 'var(--ink)' }}>
              {isHindi ? 'मेरे सेवा अनुरोध व आवेदन स्थिति' : 'My Service Requests & Application Tracking'}
            </h2>
            <button onClick={loadRequests} className="btn btn-outline btn-sm">
              {isHindi ? 'ताजा करें' : 'Refresh'}
            </button>
          </div>

          {loadingRequests && (
            <p style={{ color: 'var(--slate)' }}>
              {isHindi ? 'आवेदन लोड हो रहे हैं...' : 'Loading applications...'}
            </p>
          )}

          {!loadingRequests && requests.length === 0 && (
            <div
              className="card"
              style={{
                padding: 28,
                textAlign: 'center',
                background: 'var(--surface)',
                border: '1px solid var(--slate-light)',
                borderRadius: 14,
              }}
            >
              <p style={{ color: 'var(--slate)', margin: '0 0 12px' }}>
                {isHindi
                  ? 'वर्तमान में कोई सक्रिय अनुरोध नहीं है। ऊपर दिए गए फॉर्म से नया आवेदन दर्ज करें।'
                  : 'No service requests submitted yet. Use the form above to submit your first request.'}
              </p>
            </div>
          )}

          {requests.map((r) => (
            <div
              key={r.id}
              className="card"
              style={{
                padding: 20,
                marginBottom: 12,
                background: 'var(--surface)',
                border: '1px solid var(--slate-light)',
                borderRadius: 14,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 12,
              }}
            >
              <div>
                <span
                  className="badge"
                  style={{
                    fontSize: 11,
                    background: 'var(--page-bg)',
                    color: 'var(--ink)',
                    marginBottom: 6,
                  }}
                >
                  REQ-{r.id}
                </span>
                <h4 style={{ fontSize: 16, margin: '2px 0 4px', color: 'var(--ink)' }}>
                  {r.type}
                </h4>
                <div style={{ fontSize: 13, color: 'var(--slate)' }}>
                  ULPIN: <span style={{ fontFamily: 'var(--font-mono)' }}>{r.parcel_ulpin}</span> ·{' '}
                  {isHindi ? 'आवेदन दिनांक:' : 'Date:'} {new Date(r.created_at || Date.now()).toLocaleDateString()}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className={`badge badge-${r.status}`} style={{ fontSize: 12 }}>
                  {r.status}
                </span>
                <Link href={`/parcel/${r.parcel_ulpin}`} className="btn btn-outline btn-sm">
                  {isHindi ? 'भूखंड देखें →' : 'View Parcel →'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
