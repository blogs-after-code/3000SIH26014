import { useEffect, useState } from 'react';

export const translations = {
  en: {
    govLine: 'Government of India',
    dept: '· Department of Land Resources',
    brand: 'Land Stack',
    navSearch: 'Search Parcel',
    navLogin: 'Login',
    navSignup: 'Sign up',
    navDashboard: 'Dashboard',
    navLogout: 'Log out',
    heroEyebrow: '25.3176° N, 82.9739° E · Digital Public Infrastructure',
    heroTitle: 'One parcel. One digital identity. Every department, connected.',
    heroLede:
      "Land is governed by a dozen disconnected systems — revenue, registration, planning, building, banking, courts, utilities, tax. Land Stack doesn't replace them. It gives every parcel one common identity (ULPIN) and links every department's record to it — so one search returns the full picture.",
    heroCta: 'Open a Unified Parcel View →',
  },
  hi: {
    govLine: 'भारत सरकार',
    dept: '· भूमि संसाधन विभाग',
    brand: 'लैंड स्टैक',
    navSearch: 'भूखंड खोजें',
    navLogin: 'लॉगिन',
    navSignup: 'साइन अप',
    navDashboard: 'डैशबोर्ड',
    navLogout: 'लॉग आउट',
    heroEyebrow: '25.3176° उ, 82.9739° पू · डिजिटल पब्लिक इंफ्रास्ट्रक्चर',
    heroTitle: 'एक भूखंड। एक डिजिटल पहचान। हर विभाग आपस में जुड़ा।',
    heroLede:
      'भूमि प्रशासन आज कई अलग-अलग प्रणालियों में बंटा है — राजस्व, पंजीकरण, योजना, निर्माण, बैंकिंग, न्यायालय, उपयोगिताएँ, कर। लैंड स्टैक इन्हें बदलता नहीं — यह हर भूखंड को एक साझा पहचान (ULPIN) देकर सभी विभागों के रिकॉर्ड को उससे जोड़ता है।',
    heroCta: 'एकीकृत भूखंड दृश्य खोलें →',
  },
};

/** Reads/writes the selected language from localStorage + <html lang>, shared across components. */
export function useLang() {
  const [lang, setLangState] = useState('en');

  useEffect(() => {
    const saved = window.localStorage.getItem('ls_lang');
    if (saved === 'hi' || saved === 'en') setLangState(saved);

    function onChange(e) {
      setLangState(e.detail);
    }
    window.addEventListener('ls_lang_change', onChange);
    return () => window.removeEventListener('ls_lang_change', onChange);
  }, []);

  function setLang(next) {
    setLangState(next);
    window.localStorage.setItem('ls_lang', next);
    document.documentElement.setAttribute('lang', next);
    window.dispatchEvent(new CustomEvent('ls_lang_change', { detail: next }));
  }

  const t = (key) => translations[lang]?.[key] ?? translations.en[key] ?? key;

  return { lang, setLang, t };
}
