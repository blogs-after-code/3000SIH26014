import Link from 'next/link';
import { useLang } from '../lib/i18n';

export default function Footer() {
  const { isHindi } = useLang();

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-blurb">
          <div className="footer-brand">
            {isHindi ? 'भूमिग्रिड (BhoomiGrid)' : 'BhoomiGrid'}
          </div>
          <p>
            {isHindi
              ? 'भूमि संसाधन विभाग, ग्रामीण विकास मंत्रालय (भारत सरकार) हेतु विकसित राष्ट्रीय एकीकृत भू-स्थानिक सार्वजनिक डिजिटल अवसंरचना — एक भू-आधार (ULPIN), एक साझा मानक, सभी राज्य।'
              : 'A parcel-centric digital public infrastructure for land governance — one ULPIN schema, one open API, every state. Built for the Department of Land Resources (DILRMP).'}
          </p>
        </div>

        <div className="footer-col">
          <span className="footer-col-title">
            {isHindi ? 'नागरिक सुविधाएं' : 'Citizen Platform'}
          </span>
          <Link href="/search">{isHindi ? 'जीआईएस भू-नक्शा' : 'Cadastral GIS Map'}</Link>
          <Link href="/services">{isHindi ? 'दाखिल-खारिज व सेवाएं' : 'Online Mutation & Services'}</Link>
          <Link href="/knowledge-hub">{isHindi ? 'विधिक केंद्र व प्रश्नोत्तरी' : 'Legal Knowledge Hub'}</Link>
          <Link href="/dashboard">{isHindi ? 'नागरिक डैशबोर्ड' : 'Citizen Dashboard'}</Link>
        </div>

        <div className="footer-col">
          <span className="footer-col-title">
            {isHindi ? 'एआई व सेटेलाइट सुइट' : 'AI & Geospatial ML'}
          </span>
          <Link href="/satellite">{isHindi ? 'उपग्रह परिवर्तन अन्वेषण' : 'Satellite Change Detection'}</Link>
          <Link href="/fraud-detection">{isHindi ? 'धोखाधड़ी व जोखिम स्कैनर' : 'Fraud Risk Scanner'}</Link>
          <Link href="/benami">{isHindi ? 'बेनामी व नाम मिलान' : 'Benami & Entity Scanner'}</Link>
          <Link href="/admin">{isHindi ? 'विभागीय पोर्टल व ऑडिट' : 'Official Portal & Audit'}</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-links">
          <span>
            {isHindi
              ? '© 2026 भूमिग्रिड · स्मार्ट इंडिया हैकथॉन (SIH26014) · भारत सरकार'
              : '© 2026 BhoomiGrid · Smart India Hackathon (SIH26014) · Government of India'}
          </span>
        </div>
        <div className="footer-wordmark">BHOOMIGRID</div>
      </div>
    </footer>
  );
}
