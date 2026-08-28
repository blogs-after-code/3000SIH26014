import { useEffect, useState } from 'react';
import { useLang } from '../lib/i18n';

const FONT_STEPS = [15, 16, 17.5, 19, 21]; // px, applied to html root
const DEFAULT_STEP = 1;

// A real (not decorative) Government of India accessibility strip: it persists
// font-size, high-contrast, and language preferences to localStorage and applies
// them immediately, including on reload. "Hide" collapses to a slim reachable
// tab rather than disappearing — accessibility controls should never vanish.
export default function GovBar() {
  const [step, setStep] = useState(DEFAULT_STEP);
  const [highContrast, setHighContrast] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const { lang, setLang, t } = useLang();

  useEffect(() => {
    const savedStep = parseInt(window.localStorage.getItem('ls_fontStep'), 10);
    const savedContrast = window.localStorage.getItem('ls_highContrast') === '1';
    const savedCollapsed = window.localStorage.getItem('ls_govBarCollapsed') === '1';
    if (!Number.isNaN(savedStep) && FONT_STEPS[savedStep]) setStep(savedStep);
    setHighContrast(savedContrast);
    setCollapsed(savedCollapsed);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--base-font-size', `${FONT_STEPS[step]}px`);
    window.localStorage.setItem('ls_fontStep', String(step));
  }, [step]);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
    window.localStorage.setItem('ls_highContrast', highContrast ? '1' : '0');
  }, [highContrast]);

  function setCollapsedPersist(val) {
    setCollapsed(val);
    window.localStorage.setItem('ls_govBarCollapsed', val ? '1' : '0');
  }

  if (collapsed) {
    return (
      <button
        type="button"
        className="gov-bar-reopen"
        onClick={() => setCollapsedPersist(false)}
        aria-label="Show accessibility and government identification bar"
      >
        <IndianFlag size={14} /> {t('govLine')} · Accessibility ⌄
      </button>
    );
  }

  return (
    <div className="gov-bar" role="region" aria-label="Accessibility and government identification bar">
      <div className="gov-bar-left">
        <IndianFlag size={16} />
        <span>{t('govLine')}</span>
        <span className="gov-bar-dept">{t('dept')}</span>
      </div>
      <div className="gov-bar-right">
        <button
          type="button"
          className="gov-bar-btn"
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          aria-label="Decrease text size"
          disabled={step === 0}
        >
          A-
        </button>
        <button
          type="button"
          className="gov-bar-btn"
          onClick={() => setStep(DEFAULT_STEP)}
          aria-label="Reset text size"
        >
          A
        </button>
        <button
          type="button"
          className="gov-bar-btn"
          onClick={() => setStep((s) => Math.min(FONT_STEPS.length - 1, s + 1))}
          aria-label="Increase text size"
          disabled={step === FONT_STEPS.length - 1}
        >
          A+
        </button>
        <span className="gov-bar-divider" aria-hidden="true" />
        <button
          type="button"
          className="gov-bar-btn gov-bar-icon"
          onClick={() => setHighContrast((c) => !c)}
          aria-pressed={highContrast}
          aria-label="Toggle high contrast mode"
          title="High contrast"
        >
          ◐ {highContrast ? 'On' : 'Off'}
        </button>
        <span className="gov-bar-divider" aria-hidden="true" />
        <div className="gov-bar-lang-wrap">
          <button
            type="button"
            className="gov-bar-btn"
            onClick={() => setLangMenuOpen((o) => !o)}
            aria-haspopup="listbox"
            aria-expanded={langMenuOpen}
          >
            {lang.toUpperCase()} ▾
          </button>
          {langMenuOpen && (
            <div className="gov-bar-lang-menu" role="listbox">
              <button type="button" role="option" aria-selected={lang === 'en'} onClick={() => { setLang('en'); setLangMenuOpen(false); }}>English</button>
              <button type="button" role="option" aria-selected={lang === 'hi'} onClick={() => { setLang('hi'); setLangMenuOpen(false); }}>हिन्दी</button>
            </div>
          )}
        </div>
        <span className="gov-bar-divider" aria-hidden="true" />
        <button
          type="button"
          className="gov-bar-btn gov-bar-close"
          onClick={() => setCollapsedPersist(true)}
          aria-label="Collapse this bar"
          title="Collapse"
        >
          ✕
        </button>
      </div>
    </div>
  );
}

/** Correct Indian flag: saffron/white/green bands + a real 24-spoke Ashoka Chakra. */
function IndianFlag({ size = 16 }) {
  const w = size * 1.5;
  const h = size;
  return (
    <svg width={w} height={h} viewBox="0 0 24 16" aria-hidden="true" style={{ flexShrink: 0 }}>
      <rect x="0" y="0" width="24" height="5.33" fill="#FF9933" />
      <rect x="0" y="5.33" width="24" height="5.33" fill="#FFFFFF" />
      <rect x="0" y="10.67" width="24" height="5.33" fill="#138808" />
      <circle cx="12" cy="8" r="2.1" fill="none" stroke="#000080" strokeWidth="0.3" />
      <circle cx="12" cy="8" r="0.35" fill="#000080" />
      {Array.from({ length: 24 }).map((_, i) => {
        const angle = (i * 360) / 24;
        return (
          <line
            key={i}
            x1="12"
            y1="8"
            x2={12 + 2.1 * Math.cos((angle * Math.PI) / 180)}
            y2={8 + 2.1 * Math.sin((angle * Math.PI) / 180)}
            stroke="#000080"
            strokeWidth="0.22"
          />
        );
      })}
    </svg>
  );
}
