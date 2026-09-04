import { useEffect, useState } from 'react';

export const translations = {
  en: {
    // Top Bar & Accessibility
    govLine: 'Government of India',
    dept: '· Department of Land Resources (DILRMP)',
    brand: 'BhoomiGrid',
    subBrand: 'National Cadastral & Land Governance Grid',
    skipToContent: 'Skip to main content',
    decreaseFont: 'A-',
    resetFont: 'A',
    increaseFont: 'A+',
    contrast: 'Contrast',
    screenReader: 'Screen Reader',
    langToggle: 'हिंदी',

    // Navigation Menu
    navHome: 'Home',
    navSearch: 'Cadastral GIS Map',
    navDossier: '8-Layer Parcel View',
    navServices: 'Citizen Land Services',
    navSatellite: 'Satellite Change Detection',
    navFraud: 'Fraud & Anomaly Scanner',
    navBenami: 'Benami & Entity Matching',
    navKnowledge: 'Legal Knowledge Hub',
    navDashboard: 'Citizen Dashboard',
    navAdmin: 'Official Portal',
    navLogin: 'Login',
    navSignup: 'Sign Up',
    navLogout: 'Log Out',

    // Common Action Buttons & Badges
    btnSearch: 'Search',
    btnApply: 'Apply Now',
    btnVerify: 'Verify Parcel',
    btnOpenMap: 'Open GIS Map',
    btnViewDetails: 'View 360° Dossier',
    btnInspect: 'Inspect Record',
    btnReset: 'Reset',
    btnSubmit: 'Submit Application',
    btnAnalyze: 'Run Analysis',
    statusPending: 'Pending',
    statusApproved: 'Approved',
    statusRejected: 'Rejected',
    statusActive: 'Active',
    statusNone: 'Clean / None',

    // Home Page Hero
    heroEyebrow: 'Unified Cadastral Public Digital Infrastructure',
    heroTitle: 'One Parcel. One Digital Bhu-Aadhaar. Every Department Connected.',
    heroSubtitle:
      'Land governance in India is historically split across revenue, registration, planning, municipal, banking, and court databases. BhoomiGrid binds all eight departmental layers to a single 14-digit ULPIN for instant, transparent public verification.',
    heroCtaMap: 'Explore Interactive GIS Map →',
    heroCtaServices: 'Apply for Land Services →',
    heroSearchPlaceholder: 'Enter ULPIN (e.g. UP-VAR-0001)...',

    // Feature Headers & Point-wise Sub-Features (Easy Language)
    // 1. 8-Layer Dossier
    f1_header: 'The 8-Layer Unified Land Record Model',
    f1_desc: 'Instead of visiting eight different government offices, view all parcel records united in one single screen.',
    f1_p1_title: 'Cadastral GIS Base',
    f1_p1_desc: 'Accurate boundary coordinates, surveyed plot area, and GPS shape on the national cadastral map.',
    f1_p2_title: 'Record of Rights (RoR / Jamabandi)',
    f1_p2_desc: 'Official landowner names, joint shares, and legal ownership classification (freehold/leasehold).',
    f1_p3_title: 'Deed Registration History',
    f1_p3_desc: 'Registered sale deeds, transfer dates, transaction parties, and registered document references.',
    f1_p4_title: 'Master Plan & Zoning',
    f1_p4_desc: 'Approved land use type (Residential, Agricultural, Commercial, Green Belt) to prevent zoning violations.',
    f1_p5_title: 'Building Permissions',
    f1_p5_desc: 'Sanctioned building plans, municipal approvals, construction compliance, and permit certificates.',
    f1_p6_title: 'Encumbrances & Mortgages',
    f1_p6_desc: 'Active bank loans, mortgage liabilities, and lender claims to protect buyers from hidden debt.',
    f1_p7_title: 'Litigation & Court Disputes',
    f1_p7_desc: 'Pending civil suits, revenue injunctions, and legal challenges to ensure dispute-free titles.',
    f1_p8_title: 'Municipal & Tax Records',
    f1_p8_desc: 'Government assessed property value, annual tax clearance status, and last payment receipts.',

    // 2. GIS Map Engine
    f2_header: 'Interactive Cadastral GIS Map Engine',
    f2_desc: 'Locate and inspect any parcel visually using vector satellite maps and georeferenced survey boundaries.',
    f2_p1_title: 'Interactive Vector Boundaries',
    f2_p1_desc: 'Click on any parcel polygon to view its exact dimensions, area in hectares/sqm, and ULPIN code.',
    f2_p2_title: 'Bhu-Aadhaar & Attribute Lookup',
    f2_p2_desc: 'Search by 14-digit ULPIN, State, District, Village, or GPS coordinates with instant zoom-to-parcel.',
    f2_p3_title: 'Boundary Demarcation Check',
    f2_p3_desc: 'Inspect parcel survey vertices, adjacent plots, and village boundary lines in real time.',
    f2_p4_title: 'Seamless Mobile & Web GIS',
    f2_p4_desc: 'Lightweight, rapid vector tiles powered by open geospatial standards that load fast anywhere.',

    // 3. AI & ML Suite
    f3_header: 'Intelligent AI & Geospatial ML Suite',
    f3_desc: 'Cutting-edge artificial intelligence to detect fraud, track illegal changes, and answer citizen land questions.',
    f3_p1_title: 'BhoomiSahayak AI Assistant',
    f3_p1_desc: 'Ask any question about land laws, rules, mutation steps, or your specific land rights in simple language.',
    f3_p2_title: 'Satellite Change Detection',
    f3_p2_desc: 'Compares Sentinel-2 satellite imagery over time to alert on unauthorized construction or encroachments.',
    f3_p3_title: 'Fraud & Anomaly Scanner',
    f3_p3_desc: 'Calculates an automated 0-100 risk score based on active disputes, rapid resales, and hidden loans.',
    f3_p4_title: 'Benami & Entity Matching',
    f3_p4_desc: 'Fuzzy name matching to detect aliased identities, misspelled records, and hidden proxy land clusters.',

    // 4. Citizen Services
    f4_header: 'Citizen Land Services & Digital Applications',
    f4_desc: 'Apply online for crucial land documents without standing in long queues at tehsil offices.',
    f4_p1_title: 'Online Mutation (Dakhil Kharij)',
    f4_p1_desc: 'Apply for name change in revenue records after land purchase, inheritance, or family partition.',
    f4_p2_title: 'Encumbrance Certificate (EC)',
    f4_p2_desc: 'Get an official government certificate verifying that the property has no bank loans or court attachments.',
    f4_p3_title: 'Certified RoR / Khatauni',
    f4_p3_desc: 'Download digitally authenticated copies of your land title for bank loans and official use.',
    f4_p4_title: 'Live Tracking & Auditability',
    f4_p4_desc: 'Track application progress at every stage with transparent timelines and official decision notes.',

    // 5. Legal Knowledge Hub
    f5_header: 'Land Law Knowledge Hub & Citizen FAQs',
    f5_desc: 'Understand land rules, legal rights, and difficult revenue terms in clear, everyday language.',
    f5_p1_title: 'Common Land Jargon Demystified',
    f5_p1_desc: 'Simple definitions for ULPIN, Khasra, Khatauni, Jamabandi, Freehold, Leasehold, and NA Conversion.',
    f5_p2_title: 'Key Indian Land Laws Explained',
    f5_p2_desc: 'Easy breakdowns of the Registration Act 1908, Transfer of Property Act 1882, and State Revenue Codes.',
    f5_p3_title: 'Pre-Purchase Verification Checklist',
    f5_p3_desc: 'Step-by-step checklist of documents you must check before buying any agricultural or urban plot.',
    f5_p4_title: 'Interactive FAQs with BhoomiSahayak AI',
    f5_p4_desc: 'Instant answers to the most frequent citizen questions, backed by official statutory sources.',

    // 6. Department Official Portal
    f6_header: 'Department Official Workspace & Audit Trail',
    f6_desc: 'Dedicated workspace for revenue, registration, and municipal officers to process citizen files with integrity.',
    f6_p1_title: 'Role-Scoped Review Queue',
    f6_p1_desc: 'Officials see incoming mutation, EC, and survey applications specific to their jurisdiction.',
    f6_p2_title: '360° Verification Dossier',
    f6_p2_desc: 'Cross-check applicant claims against satellite change detection, encumbrances, and court cases.',
    f6_p3_title: 'Immutable Audit Log',
    f6_p3_desc: 'Every approval, rejection, and comment is permanently timestamped with officer credentials.',
    f6_p4_title: 'District Performance Analytics',
    f6_p4_desc: 'KPI dashboards tracking disposal rates, pending files, and district-level service delivery speed.',

    // Footer
    footerDisclaimer: 'A National Digital Public Infrastructure prototype for Smart India Hackathon (SIH26014).',
    footerDesignedFor: 'Designed for transparency, citizen empowerment, and department interoperability.',
  },

  hi: {
    // Top Bar & Accessibility
    govLine: 'भारत सरकार',
    dept: '· भूमि संसाधन विभाग (DILRMP)',
    brand: 'भूमिग्रिड',
    subBrand: 'राष्ट्रीय भू-नक्शा एवं भूमि प्रशासन ग्रिड',
    skipToContent: 'मुख्य सामग्री पर जाएं',
    decreaseFont: 'अ-',
    resetFont: 'अ',
    increaseFont: 'अ+',
    contrast: 'कंट्रास्ट',
    screenReader: 'स्क्रीन रीडर',
    langToggle: 'English',

    // Navigation Menu
    navHome: 'होम',
    navSearch: 'जीआईएस भू-नक्शा',
    navDossier: '8-स्तरीय भूखंड विवरण',
    navServices: 'नागरिक भूमि सेवाएं',
    navSatellite: 'उपग्रह परिवर्तन अन्वेषण',
    navFraud: 'धोखाधड़ी व जोखिम स्कैनर',
    navBenami: 'बेनामी व नाम मिलान',
    navKnowledge: 'विधिक ज्ञान केंद्र',
    navDashboard: 'नागरिक डैशबोर्ड',
    navAdmin: 'विभागीय पोर्टल',
    navLogin: 'लॉगिन',
    navSignup: 'साइन अप',
    navLogout: 'लॉग आउट',

    // Common Action Buttons & Badges
    btnSearch: 'खोजें',
    btnApply: 'आवेदन करें',
    btnVerify: 'भूखंड जांचें',
    btnOpenMap: 'भू-नक्शा खोलें',
    btnViewDetails: 'पूर्ण विवरण देखें',
    btnInspect: 'अभिलेख जांचें',
    btnReset: 'रीसेट करें',
    btnSubmit: 'आवेदन जमा करें',
    btnAnalyze: 'विश्लेषण करें',
    statusPending: 'प्रक्रियाधीन',
    statusApproved: 'स्वीकृत',
    statusRejected: 'अस्वीकृत',
    statusActive: 'सक्रिय / विवादित',
    statusNone: 'स्वच्छ / कोई नहीं',

    // Home Page Hero
    heroEyebrow: 'एकीकृत भू-स्थानिक राष्ट्रीय डिजिटल सार्वजनिक अवसंरचना',
    heroTitle: 'एक भूखंड। एक डिजिटल भू-आधार। हर विभाग एक साथ जुड़ा।',
    heroSubtitle:
      'भारत में भूमि शासन राजस्व, रजिस्ट्री, नगर नियोजन, बैंक और अदालतों में बंटा हुआ था। भूमिग्रिड सभी आठ विभागीय अभिलेखों को 14-अंकीय भू-आधार (ULPIN) से जोड़कर पारदर्शी सार्वजनिक जांच संभव बनाता है।',
    heroCtaMap: 'सजीव जीआईएस भू-नक्शा देखें →',
    heroCtaServices: 'नागरिक सेवाओं हेतु आवेदन करें →',
    heroSearchPlaceholder: 'ULPIN दर्ज करें (उदा. UP-VAR-0001)...',

    // Feature Headers & Point-wise Sub-Features (Easy Language)
    // 1. 8-Layer Dossier
    f1_header: '8-स्तरीय एकीकृत भूखंड अभिलेख मॉडल',
    f1_desc: 'आठ अलग-अलग सरकारी दफ्तरों के चक्कर काटने के बजाय, किसी भी भूखंड का पूरा ब्योरा एक ही स्क्रीन पर देखें।',
    f1_p1_title: 'भू-नक्शा एवं सीमांकन आधार',
    f1_p1_desc: 'राष्ट्रीय भू-नक्शे पर भूखंड का सटीक जीपीएस आकार, सीमा बिंदु और सर्वेक्षण किया गया क्षेत्रफल।',
    f1_p2_title: 'अधिकार अभिलेख (खतौनी / जमाबंदी)',
    f1_p2_desc: 'भूमि स्वामी का प्रमाणित नाम, सह-स्वामियों का हिस्सा और मालिकाना हक का प्रकार (फ्रीहोल्ड/पट्टा)।',
    f1_p3_title: 'बैनामा एवं रजिस्ट्री इतिहास',
    f1_p3_desc: 'रजिस्टर्ड बैनामा दस्तावेज, खरीद-बिक्री की तारीखें, क्रेता-विक्रेता का नाम और निबंधन संदर्भ संख्या।',
    f1_p4_title: 'मास्टर प्लान एवं भू-उपयोग (ज़ोनिंग)',
    f1_p4_desc: 'स्वीकृत भू-उपयोग (आवासीय, कृषि, व्यावसायिक, हरित पट्टी) ताकि गलत ज़ोन में निर्माण से बचा जा सके।',
    f1_p5_title: 'भवन निर्माण स्वीकृति',
    f1_p5_desc: 'नगर निकाय द्वारा पास किया गया नक्शा, निर्माण अनुमति संख्या एवं विकास प्राधिकरण की स्वीकृति स्थिति।',
    f1_p6_title: 'भारमुक्तता एवं बैंक बंधक स्थिति',
    f1_p6_desc: 'जमीन पर चल रहे बैंक ऋण, बंधक (Mortgage) और देनदारियां ताकि खरीदार धोखाधड़ी से बच सकें।',
    f1_p7_title: 'अदालती मुकदमे एवं विवाद',
    f1_p7_desc: 'न्यायालय में विचाराधीन मुकदमे, राजस्व स्थगनादेश (Stay Order) और भूमि विवादों की सजीव स्थिति।',
    f1_p8_title: 'नगरपालिका एवं संपत्ति कर',
    f1_p8_desc: 'सरकारी निर्धारित मूल्यांकन मूल्य, वार्षिक टैक्स भुगतान की स्थिति और अंतिम रसीद का विवरण।',

    // 2. GIS Map Engine
    f2_header: 'इंटरैक्टिव जीआईएस भू-नक्शा एवं पार्सल सर्च',
    f2_desc: 'वेक्टर उपग्रह मानचित्र और सटीक राजस्व सीमाओं के साथ किसी भी जमीन को मानचित्र पर खोजें और जांचें।',
    f2_p1_title: 'सजीव वेक्टर भूखंड सीमाएं',
    f2_p1_desc: 'नक्शे पर किसी भी खेत या प्लॉट पर क्लिक करके उसका क्षेत्रफल, सीमाएं और यूएलपीआईएन नंबर देखें।',
    f2_p2_title: 'भू-आधार व पता खोज',
    f2_p2_desc: '14-अंकीय ULPIN, राज्य, जिला, तहसील या जीपीएस निर्देशांक डालकर सीधे उस जमीन पर पहुंचें।',
    f2_p3_title: 'मेड़ व सीमांकन सत्यापन',
    f2_p3_desc: 'जमीन की मेड़ों, पड़ोसी भूखंडों और गांव की सीमा रेखाओं का वास्तविक समय में मिलान करें।',
    f2_p4_title: 'मोबाइल व वेब पर तेज गति',
    f2_p4_desc: 'ओपन-सोर्स जीआईएस मानकों पर आधारित आधुनिक वेक्टर मैप जो धीमे इंटरनेट पर भी तुरंत खुलता है।',

    // 3. AI & ML Suite
    f3_header: 'आर्टिफिशियल इंटेलिजेंस एवं सेटेलाइट एमएल सुइट',
    f3_desc: 'धोखाधड़ी रोकने, अवैध निर्माण पकड़ने और नागरिकों की कानूनी मदद के लिए आधुनिक एआई तकनीक।',
    f3_p1_title: 'भूमिसहायक एआई विधिक सहायक',
    f3_p1_desc: 'भूमि कानून, दाखिल-खारिज नियम या अपनी जमीन के अधिकारों पर आसान भाषा में तुरंत सवाल पूछें।',
    f3_p2_title: 'उपग्रह से भूमि बदलाव की जांच',
    f3_p2_desc: 'सेंटिनल-2 सैटेलाइट तस्वीरों की तुलना करके अवैध निर्माण, पेड़ कटाई या अतिक्रमण को खुद पकड़ता है।',
    f3_p3_title: 'धोखाधड़ी व जोखिम स्कैनर',
    f3_p3_desc: 'विवादित जमीन, छुपे हुए बैंक लोन और बार-बार बेची गई जमीन की जांच कर 0-100 का सुरक्षा स्कोर देता है।',
    f3_p4_title: 'बेनामी व नाम मिलान तकनीक',
    f3_p4_desc: 'स्पेलिंग की गलतियों, उपनामों और फर्जी कंपनियों के पीछे छिपी बेनामी जमीनों का पता लगाता है।',

    // 4. Citizen Services
    f4_header: 'नागरिक भूमि सेवाएं एवं ऑनलाइन आवेदन',
    f4_desc: 'तहसील और रजिस्ट्री कार्यालय के चक्कर काटे बिना घर बैठे महत्वपूर्ण भूमि दस्तावेजों हेतु आवेदन करें।',
    f4_p1_title: 'दाखिल-खारिज (नामांतरण / Mutation)',
    f4_p1_desc: 'जमीन खरीदने, वसीयत या बंटवारे के बाद राजस्व अभिलेखों में अपना नाम दर्ज कराने का ऑनलाइन आवेदन।',
    f4_p2_title: 'भारमुक्त प्रमाण पत्र (EC)',
    f4_p2_desc: 'बैंक लोन लेने हेतु आधिकारिक सरकारी प्रमाण पत्र कि जमीन पर कोई पूर्व ऋण या विवाद नहीं है।',
    f4_p3_title: 'प्रमाणित खतौनी / अधिकार अभिलेख',
    f4_p3_desc: 'सरकारी व कानूनी कार्यों हेतु डिजिटल रूप से हस्ताक्षरित खतौनी की सत्यापित प्रति डाउनलोड करें।',
    f4_p4_title: 'सजीव आवेदन ट्रैकिंग',
    f4_p4_desc: 'अपने आवेदन की प्रगति, संबंधित अधिकारी की टिप्पणी और अनुमोदन स्थिति को पारदर्शी रूप से देखें।',

    // 5. Legal Knowledge Hub
    f5_header: 'भूमि कानून, नियम एवं विधिक केंद्र',
    f5_desc: 'जटिल राजस्व कानूनों और कठिन कानूनी शब्दों को आसान व सरल हिंदी में समझें।',
    f5_p1_title: 'भूमि शब्दावली का सरल अर्थ',
    f5_p1_desc: 'ULPIN (भू-आधार), खसरा, खतौनी, जमाबंदी, फ्रीहोल्ड, पट्टा और गैर-कृषि (143/NA) की सरल व्याख्या।',
    f5_p2_title: 'प्रमुख भारतीय भूमि कानून',
    f5_p2_desc: 'पंजीकरण अधिनियम 1908, संपत्ति अंतरण अधिनियम 1882 एवं राज्य राजस्व संहिताओं का सरल विवरण।',
    f5_p3_title: 'जमीन खरीदने से पूर्व जरूरी जांच सूची',
    f5_p3_desc: 'किसी भी खेत या प्लॉट को खरीदने से पहले कौन-से दस्तावेज जांचने चाहिए, उसकी चरणबद्ध चेकलिस्ट।',
    f5_p4_title: 'अक्सर पूछे जाने वाले सवाल (FAQs)',
    f5_p4_desc: 'नागरिकों द्वारा पूछे जाने वाले आम प्रश्नों के उत्तर और भूमिसहायक एआई से सीधे पूछने की सुविधा।',

    // 6. Department Official Portal
    f6_header: 'विभागीय अधिकारी कार्यक्षेत्र एवं लेखा परीक्षा',
    f6_desc: 'राजस्व, रजिस्ट्री और नगर निकाय अधिकारियों के लिए पारदर्शी व सुरक्षित प्रशासनिक कार्यप्रणाली।',
    f6_p1_title: 'क्षेत्रीय कार्य समीक्षा कतार',
    f6_p1_desc: 'अधिकारी अपने क्षेत्र से जुड़े दाखिल-खारिज, ईसी और सीमांकन आवेदनों की जांच व सत्यापन करते हैं।',
    f6_p2_title: '360° सत्यापन डॉसियर',
    f6_p2_desc: 'आवेदक के दावों का उपग्रह तस्वीरों, बैंक बंधक और अदालती मुकदमों के साथ त्वरित मिलान।',
    f6_p3_title: 'अपरिवर्तनीय ऑडिट ट्रेल',
    f6_p3_desc: 'प्रत्येक स्वीकृति, निरस्तीकरण और टिप्पणी अधिकारी की आईडी और समय के साथ स्थायी दर्ज होती है।',
    f6_p4_title: 'जिलावार प्रशासनिक विश्लेषण',
    f6_p4_desc: 'आवेदनों के निस्तारण की गति, लंबित फाइलों और नागरिक संतुष्टि का जिलावार सजीव प्रदर्शन।',

    // Footer
    footerDisclaimer: 'स्मार्ट इंडिया हैकथॉन (SIH26014) हेतु विकसित राष्ट्रीय डिजिटल पब्लिक इंफ्रास्ट्रक्चर प्रोटोटाइप।',
    footerDesignedFor: 'पारदर्शिता, नागरिक सशक्तिकरण एवं अंतर-विभागीय समन्वय हेतु निर्मित।',
  },
};

/** Hook that returns current language state, toggle functions, and translation helper. */
export function useLang() {
  const [lang, setLangState] = useState('en');

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem('ls_lang') : null;
    if (saved === 'hi' || saved === 'en') {
      setLangState(saved);
      document.documentElement.setAttribute('lang', saved);
    }

    function onChange(e) {
      setLangState(e.detail);
    }
    window.addEventListener('ls_lang_change', onChange);
    return () => window.removeEventListener('ls_lang_change', onChange);
  }, []);

  function setLang(next) {
    setLangState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('ls_lang', next);
      document.documentElement.setAttribute('lang', next);
      window.dispatchEvent(new CustomEvent('ls_lang_change', { detail: next }));
    }
  }

  function toggleLang() {
    setLang(lang === 'en' ? 'hi' : 'en');
  }

  const isHindi = lang === 'hi';
  const t = (key) => translations[lang]?.[key] ?? translations.en?.[key] ?? key;

  return { lang, setLang, toggleLang, isHindi, t };
}
