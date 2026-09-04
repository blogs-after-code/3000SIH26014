import { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useLang } from '../lib/i18n';

const GLOSSARY_TERMS = [
  {
    termEn: 'ULPIN (Bhu-Aadhaar)',
    termHi: 'यूएलपीआईएन (भू-आधार)',
    descEn: 'A 14-digit unique alphanumeric identification number assigned to every surveyed plot of land in India, generated based on the latitude-longitude coordinates of its boundary vertices.',
    descHi: 'प्रत्येक भूखंड को दिया जाने वाला 14-अंकीय विशिष्ट पहचान नंबर, जो जमीन की सीमा के जीपीएस अक्षांश-देशांतर निर्देशांकों पर आधारित होता है।',
  },
  {
    termEn: 'Mutation (Dakhil Kharij)',
    termHi: 'दाखिल-खारिज (नामांतरण)',
    descEn: 'The formal legal process of updating the landowner name in revenue department records (RoR) following a property sale, inheritance, gift, or court partition decree.',
    descHi: 'बैनामा रजिस्ट्री, वसीयत अथवा बंटवारे के बाद राजस्व अभिलेखों (खतौनी) में पुराने मालिक का नाम हटाकर नए खरीदार का नाम दर्ज कराने की विधिक प्रक्रिया।',
  },
  {
    termEn: 'Record of Rights (RoR / Jamabandi)',
    termHi: 'अधिकार अभिलेख (खतौनी / जमाबंदी)',
    descEn: 'The primary revenue title document that maintains the names of all titleholders, their respective shares, survey plot numbers, and total land area.',
    descHi: 'तहसील द्वारा जारी किया जाने वाला प्राथमिक भू-अभिलेख, जिसमें जमीन के मालिक का नाम, खसरा नंबर, कुल क्षेत्रफल और सह-स्वामियों का हिस्सा दर्ज होता है।',
  },
  {
    termEn: 'Encumbrance Certificate (EC)',
    termHi: 'भारमुक्त प्रमाण पत्र (EC)',
    descEn: 'A certificate issued by the Sub-Registrar confirming that a property is free from registered financial liabilities, bank mortgages, court attachments, or liens.',
    descHi: 'उप-निबंधक (रजिस्ट्री) कार्यालय द्वारा जारी सरकारी प्रमाण पत्र कि इस भूखंड पर कोई पूर्व बैंक ऋण, गिरवी अथवा अदालत की कुर्की नहीं है।',
  },
  {
    termEn: 'Freehold vs. Leasehold',
    termHi: 'फ्रीहोल्ड बनाम लीजहोल्ड (पट्टा)',
    descEn: 'Freehold grants absolute and indefinite ownership of both the land and building. Leasehold grants the right to use the land for a specified tenure (e.g. 99 years) subject to authority lease rent.',
    descHi: 'फ्रीहोल्ड में जमीन और मकान दोनों का पूर्ण व असीमित मालिकाना हक होता है। लीजहोल्ड में विकास प्राधिकरण एक निश्चित अवधि (उदा. 99 वर्ष) हेतु पट्टे पर जमीन देता है।',
  },
  {
    termEn: 'Section 143 / NA Conversion',
    termHi: 'धारा 143 / गैर-कृषि (NA) संपरिवर्तन',
    descEn: 'Statutory permission granted by the Sub-Divisional Magistrate (SDM) allowing agricultural land to be legally converted for residential, commercial, or industrial purposes.',
    descHi: 'एसडीएम द्वारा दिया जाने वाला कानूनी आदेश, जिसके बाद कृषि भूमि का उपयोग आवासीय कालोनी, दुकान अथवा उद्योग लगाने हेतु वैध हो जाता है।',
  },
];

const FAQS = [
  {
    qEn: 'Can I legally construct a building immediately after registering a sale deed?',
    qHi: 'क्या बैनामा (Registry) होते ही मैं जमीन पर निर्माण शुरू कर सकता हूँ?',
    aEn: 'No. Registration transfers monetary title, but legal possession in government revenue records is formalized only after Mutation (Dakhil Kharij). Furthermore, construction requires an approved building permit from the local municipality/development authority in compliance with master plan zoning.',
    aHi: 'नहीं। बैनामा केवल खरीद-बिक्री का विधिक दस्तावेज है। राजस्व अभिलेखों में वास्तविक नाम दर्ज होने के लिए दाखिल-खारिज अनिवार्य है। इसके अतिरिक्त, निर्माण शुरू करने से पहले नगर निगम या विकास प्राधिकरण से नक्शा पास कराना कानूनी रूप से आवश्यक है।',
  },
  {
    qEn: 'Why must buyers check the Encumbrance Certificate before paying an advance?',
    qHi: 'जमीन का बयाना देने से पहले भारमुक्त प्रमाण पत्र (EC) देखना क्यों जरूरी है?',
    aEn: 'An Encumbrance Certificate ensures that the seller has not secretly mortgaged the land to a bank or third-party lender. If you purchase mortgaged land, the bank retains legal foreclosure rights regardless of who purchased the plot.',
    aHi: 'भारमुक्त प्रमाण पत्र यह सत्यापित करता है कि विक्रेता ने उस जमीन पर किसी बैंक से गुप्त रूप से ऋण नहीं ले रखा है। यदि आप बैंक-बंधक जमीन खरीदते हैं, तो बैंक बकाया वसूली के लिए जमीन नीलाम कर सकता है।',
  },
  {
    qEn: 'What is the purpose of the BhoomiSahayak AI Assistant?',
    qHi: 'भूमिसहायक एआई सहायक का क्या उपयोग है?',
    aEn: 'BhoomiSahayak provides instant citizen legal advisory on Indian property laws, cadastral rules, and can inspect your 14-digit ULPIN directly from the live 8-layer database to verify zoning, active disputes, and tax status.',
    aHi: 'भूमिसहायक एआई भारतीय भूमि नियमों, दाखिल-खारिज और कानूनों पर नागरिकों को सरल भाषा में मार्गदर्शन देता है। यह किसी भी 14-अंकीय भू-आधार (ULPIN) को देखकर उसके ज़ोनिंग, अदालती विवाद और टैक्स की सजीव जांच भी कर सकता है।',
  },
];

export default function KnowledgeHubPage() {
  const { isHindi } = useLang();
  const [openFaq, setOpenFaq] = useState(null);

  return (
    <>
      <Head>
        <title>
          {isHindi ? 'विधिक ज्ञान केंद्र व भूमि कानून — भूमिग्रिड' : 'Land Law Knowledge Hub — BhoomiGrid'}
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
            {isHindi ? 'विधिक ज्ञान केंद्र' : 'Knowledge Hub'}
          </span>
        </div>

        {/* Feature Header */}
        <div style={{ marginBottom: 32 }}>
          <span
            className="badge"
            style={{
              background: 'var(--badge-positive-bg)',
              color: 'var(--badge-positive-fg)',
              marginBottom: 10,
              fontSize: 12,
              letterSpacing: '0.04em',
            }}
          >
            {isHindi ? 'नागरिक विधिक साक्षरता' : 'DILRMP Citizen Legal Literacy'}
          </span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, margin: '8px 0 12px', color: 'var(--ink)' }}>
            {isHindi ? 'भूमि कानून, नियम एवं विधिक ज्ञान केंद्र' : 'Land Law Knowledge Hub & Statutory Rules'}
          </h1>
          <p style={{ fontSize: 16, color: 'var(--slate)', maxWidth: 880, lineHeight: 1.6, margin: 0 }}>
            {isHindi
              ? 'जटिल राजस्व कानूनों, कठिन अदालती शब्दों और रजिस्ट्री नियमों को सरल व सुगम भाषा में समझें। जमीन खरीदने से पहले बरती जाने वाली सावधानियों और अपने नागरिक अधिकारों की जानकारी प्राप्त करें।'
              : 'Demystifying Indian land revenue codes, cadastral surveys, and registration acts into clear, accessible language for ordinary citizens, homebuyers, and rural farmers.'}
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
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--forest, #15803d)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 01</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '1. कठिन भूमि शब्दों का सरल अर्थ' : '1. Land Terminology Demystified'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'खसरा, खतौनी, जमाबंदी, दाखिल-खारिज और यूएलपीआईएन की आम बोलचाल में परिभाषा।'
                : 'Clear, plain-language explanations of legacy revenue and colonial cadastral terminology.'}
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
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--forest, #15803d)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 02</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '2. प्रमुख भारतीय भूमि कानून' : '2. Key Property Acts Simplified'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'निबंधन अधिनियम 1908, संपत्ति अंतरण अधिनियम 1882 और रेरा (RERA) के जरूरी नियम।'
                : 'Core legal essentials of the Registration Act 1908, Transfer of Property Act 1882, and RERA.'}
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
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--forest, #15803d)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 03</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '3. खरीद-पूर्व 6-चरणीय चेकलिस्ट' : '3. Pre-Purchase Verification Steps'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'जमीन का सौदा पक्का करने से पहले कौन-से दस्तावेज जांचने चाहिए, उसकी संपूर्ण सूची।'
                : 'A comprehensive checklist of title, encumbrance, and zoning checks before paying any advance.'}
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
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--forest, #15803d)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Feature 04</div>
            <h3 style={{ fontSize: 16, margin: '0 0 6px', color: 'var(--ink)' }}>
              {isHindi ? '4. भूमिसहायक एआई परामर्श' : '4. AI Land Governance Chat'}
            </h3>
            <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.5 }}>
              {isHindi
                ? 'स्क्रीन पर नीचे दाईं ओर दिए गए सहायक से किसी भी विधिक प्रश्न का तुरंत उत्तर पाएं।'
                : 'Instant statutory answers directly grounded in official state revenue codes and case laws.'}
            </p>
          </div>
        </div>

        {/* Section 1: Glossary */}
        <div style={{ marginBottom: 40 }}>
          <h2 style={{ fontSize: 22, margin: '0 0 20px', color: 'var(--ink)' }}>
            {isHindi ? 'भूमि शब्दावली एवं महत्वपूर्ण परिभाषाएं' : 'Essential Land Jargon & Glossary'}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
            {GLOSSARY_TERMS.map((item, idx) => (
              <div
                key={idx}
                className="card"
                style={{
                  padding: 22,
                  background: 'var(--surface)',
                  border: '1px solid var(--slate-light)',
                  borderRadius: 14,
                }}
              >
                <span className="badge" style={{ fontSize: 11, background: 'var(--page-bg)', color: 'var(--ink)', marginBottom: 6 }}>
                  {isHindi ? 'शब्दावली' : 'Term'}
                </span>
                <h3 style={{ fontSize: 17, margin: '4px 0 8px', color: 'var(--ink)' }}>
                  {isHindi ? item.termHi : item.termEn}
                </h3>
                <p style={{ fontSize: 13, color: 'var(--slate)', margin: 0, lineHeight: 1.6 }}>
                  {isHindi ? item.descHi : item.descEn}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Pre-Purchase Checklist */}
        <div
          className="card"
          style={{
            padding: 28,
            background: 'linear-gradient(135deg, rgba(201, 122, 26, 0.08), var(--surface))',
            border: '1px solid var(--marigold)',
            borderRadius: 16,
            marginBottom: 40,
          }}
        >
          <span className="badge" style={{ background: 'var(--badge-pending-bg)', color: 'var(--badge-pending-fg)', marginBottom: 8 }}>
            {isHindi ? 'क्रेता सुरक्षा गाइड' : 'Buyer Protection Checklist'}
          </span>
          <h2 style={{ fontSize: 20, margin: '6px 0 16px', color: 'var(--ink)' }}>
            {isHindi ? 'जमीन खरीदने से पूर्व 6 अनिवार्य जांचें' : '6 Essential Checks Before Purchasing Any Land in India'}
          </h2>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
            <div style={{ background: 'var(--surface)', padding: 16, borderRadius: 10, border: '1px solid var(--slate-light)' }}>
              <strong>1. {isHindi ? 'खतौनी (RoR) में मालिक का नाम' : 'Verify Seller Name in RoR'}</strong>
              <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0' }}>
                {isHindi ? 'जांचें कि विक्रेता का नाम सरकारी खतौनी में अकेले या सह-खातेदार के रूप में दर्ज है या नहीं।' : 'Ensure the seller is the recorded legal owner in current revenue records.'}
              </p>
            </div>

            <div style={{ background: 'var(--surface)', padding: 16, borderRadius: 10, border: '1px solid var(--slate-light)' }}>
              <strong>2. {isHindi ? 'भारमुक्त प्रमाण पत्र (EC) कम से कम 13 वर्ष' : '13-Year Encumbrance Certificate'}</strong>
              <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0' }}>
                {isHindi ? 'सुनिश्चित करें कि जमीन पर किसी बैंक या वित्तीय संस्था का ऋण बकाया नहीं है।' : 'Confirm no mortgage, attachment, or financial liability exists on title.'}
              </p>
            </div>

            <div style={{ background: 'var(--surface)', padding: 16, borderRadius: 10, border: '1px solid var(--slate-light)' }}>
              <strong>3. {isHindi ? 'मास्टर प्लान भू-उपयोग (ज़ोनिंग)' : 'Master Plan Zoning Compliance'}</strong>
              <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0' }}>
                {isHindi ? 'जांचें कि जमीन हरित पट्टी (Green Belt) या जल स्रोत में तो नहीं आती।' : 'Ensure plot is in approved residential/commercial zone, not green belt.'}
              </p>
            </div>

            <div style={{ background: 'var(--surface)', padding: 16, borderRadius: 10, border: '1px solid var(--slate-light)' }}>
              <strong>4. {isHindi ? 'अदालती मुकदमे (Disputes) की जांच' : 'Revenue & Civil Litigation Check'}</strong>
              <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0' }}>
                {isHindi ? 'तहसीलदार व दीवानी अदालत में कोई पारिवारिक विवाद या स्थगनादेश नहीं होना चाहिए।' : 'Ensure no pending partition suits or court injunctions exist.'}
              </p>
            </div>

            <div style={{ background: 'var(--surface)', padding: 16, borderRadius: 10, border: '1px solid var(--slate-light)' }}>
              <strong>5. {isHindi ? 'मौके पर सीमांकन पैमाइश (Demarcation)' : 'Physical Ground Demarcation'}</strong>
              <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0' }}>
                {isHindi ? 'नक्शे पर दिए गए क्षेत्रफल का धरातल पर मेड़ों के साथ सटीक मिलान करें।' : 'Match paper area against physical boundary vertices on ground.'}
              </p>
            </div>

            <div style={{ background: 'var(--surface)', padding: 16, borderRadius: 10, border: '1px solid var(--slate-light)' }}>
              <strong>6. {isHindi ? 'दाखिल-खारिज (Mutation) की प्रक्रिया' : 'Prompt Mutation Filing'}</strong>
              <p style={{ fontSize: 12, color: 'var(--slate)', margin: '4px 0 0' }}>
                {isHindi ? 'बैनामा होते ही 30 दिनों के भीतर ऑनलाइन दाखिल-खारिज हेतु आवेदन करें।' : 'File for revenue mutation immediately upon registering the deed.'}
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Interactive FAQs */}
        <div>
          <h2 style={{ fontSize: 22, margin: '0 0 20px', color: 'var(--ink)' }}>
            {isHindi ? 'नागरिकों द्वारा अक्सर पूछे जाने वाले सवाल (FAQs)' : 'Frequently Asked Citizen Questions'}
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {FAQS.map((f, idx) => (
              <div
                key={idx}
                className="card"
                style={{
                  padding: 20,
                  background: 'var(--surface)',
                  border: '1px solid var(--slate-light)',
                  borderRadius: 12,
                  cursor: 'pointer',
                }}
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h4 style={{ fontSize: 16, margin: 0, color: 'var(--ink)' }}>
                    {isHindi ? f.qHi : f.qEn}
                  </h4>
                  <span style={{ fontSize: 18, color: 'var(--slate)' }}>
                    {openFaq === idx ? '−' : '+'}
                  </span>
                </div>
                {openFaq === idx && (
                  <p style={{ fontSize: 14, color: 'var(--slate)', margin: '14px 0 0', lineHeight: 1.6, borderTop: '1px solid var(--slate-light)', paddingTop: 12 }}>
                    {isHindi ? f.aHi : f.aEn}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
