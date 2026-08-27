import { useEffect, useState } from 'react';

const FONT_STEPS = [15, 16, 17.5, 19, 21]; // px, applied to html root
const DEFAULT_STEP = 1;

// A real (not decorative) Government of India accessibility strip: it
// persists font-size and high-contrast preferences to localStorage and
// applies them via a class + CSS variable on <html>, so every page respects
// them immediately, including on reload.
export default function GovBar() {
  const [step, setStep] = useState(DEFAULT_STEP);
  const [highContrast, setHighContrast] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const savedStep = parseInt(window.localStorage.getItem('ls_fontStep'), 10);
    const savedContrast = window.localStorage.getItem('ls_highContrast') === '1';
    const savedDismissed = window.localStorage.getItem('ls_govBarDismissed') === '1';
    if (!Number.isNaN(savedStep) && FONT_STEPS[savedStep]) setStep(savedStep);
    setHighContrast(savedContrast);
    setDismissed(savedDismissed);
  }, []);

  useEffect(() => {
    document.documentElement.style.setProperty('--base-font-size', `${FONT_STEPS[step]}px`);
    window.localStorage.setItem('ls_fontStep', String(step));
  }, [step]);

  useEffect(() => {
    document.documentElement.classList.toggle('high-contrast', highContrast);
    window.localStorage.setItem('ls_highContrast', highContrast ? '1' : '0');
  }, [highContrast]);

  if (dismissed) return null;

  function dismiss() {
    setDismissed(true);
    window.localStorage.setItem('ls_govBarDismissed', '1');
  }

  return (
    <div className="gov-bar" role="region" aria-label="Accessibility and government identification bar">
      <div className="gov-bar-left">
        <span className="gov-flag" aria-hidden="true">
          <span className="gov-flag-saffron" />
          <span className="gov-flag-white" />
          <span className="gov-flag-green" />
        </span>
        <span>Government of India</span>
        <span className="gov-bar-dept">· Department of Land Resources</span>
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
          ◐
        </button>
        <span className="gov-bar-divider" aria-hidden="true" />
        <span className="gov-bar-lang">EN ▾</span>
        <button
          type="button"
          className="gov-bar-btn gov-bar-close"
          onClick={dismiss}
          aria-label="Hide this bar"
          title="Hide"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
