import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { ragApi } from '../lib/api';
import { useLang } from '../lib/i18n';

export default function AiAssistant() {
  const router = useRouter();
  const { isHindi } = useLang();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [ulpin, setUlpin] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  // Initialize greeting on language change
  useEffect(() => {
    setMessages([
      {
        role: 'bot',
        text: isHindi
          ? 'नमस्ते! मैं भूमिसहायक एआई सहायक हूँ। आप मुझसे भारतीय भूमि नियमों, दाखिल-खारिज, यूएलपीआईएन (भू-आधार) अथवा अपनी जमीन के किसी भी विधिक अधिकार पर सरल भाषा में सवाल पूछ सकते हैं।'
          : 'Namaste! I am BhoomiSahayak, your Indian Land Governance AI Assistant. Ask me anything about property laws, mutation, ULPIN (Bhu-Aadhaar), zoning rules, or your specific land parcel.',
      },
    ]);
  }, [isHindi]);

  useEffect(() => {
    if (router.query.ulpin) {
      setUlpin(String(router.query.ulpin));
    }
  }, [router.query.ulpin]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const QUICK_QUESTIONS = isHindi
    ? [
        'ULPIN (भू-आधार) क्या है और यह क्यों जरूरी है?',
        'दाखिल-खारिज (Mutation) की क्या प्रक्रिया है?',
        'भारमुक्त प्रमाण पत्र (EC) क्यों लेना चाहिए?',
        'क्या मैं भूखंड UP-VAR-0001 पर व्यावसायिक दुकान बना सकता हूँ?',
      ]
    : [
        'What is ULPIN (Bhu-Aadhaar) and why is it important?',
        'How does land mutation (Dakhil Kharij) work?',
        'Why do I need an Encumbrance Certificate (EC)?',
        'Can I build a commercial shop on parcel UP-VAR-0001?',
      ];

  async function handleSend(customText) {
    const q = (customText || input).trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    if (!customText) setInput('');
    setLoading(true);

    try {
      const res = await ragApi.post('/assistant/ask', {
        question: q,
        ulpin: ulpin.trim() || null,
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: res.data.answer,
          sources: res.data.sources_used,
        },
      ]);
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text: isHindi
            ? 'क्षमा करें, इस समय संपर्क स्थापित नहीं हो सका। कृपया थोड़ी देर बाद पुनः प्रयास करें।'
            : "Sorry, I couldn't reach the land advisory service right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <>
      {/* Floating Action Button */}
      <button
        className="ai-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close BhoomiSahayak' : 'Open BhoomiSahayak'}
        title="BhoomiSahayak AI Land Assistant"
        style={{
          background: 'var(--panel-dark)',
          color: 'var(--marigold)',
          border: '2px solid var(--marigold)',
        }}
      >
        {open ? (
          '✕'
        ) : (
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
          </svg>
        )}
      </button>

      {/* Chat Panel */}
      {open && (
        <div className="ai-chat-panel" style={{ borderRadius: 16, border: '1px solid var(--slate-light)' }}>
          <div
            className="ai-chat-header"
            style={{
              background: 'var(--panel-dark)',
              color: '#ffffff',
              padding: '14px 18px',
              borderTopLeftRadius: 15,
              borderTopRightRadius: 15,
            }}
          >
            <div>
              <h3 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                {isHindi ? 'भूमिसहायक एआई' : 'BhoomiSahayak AI'}
              </h3>
              <span style={{ fontSize: 11, color: 'var(--marigold)', letterSpacing: '0.03em' }}>
                {isHindi ? 'राष्ट्रीय भूमि विधिक एवं पार्सल सहायक' : 'National Land Law & Parcel Advisory'}
              </span>
            </div>
            <button className="ai-chat-close" onClick={() => setOpen(false)} aria-label="Close" style={{ color: '#ffffff' }}>
              ✕
            </button>
          </div>

          <div className="ai-chat-messages" style={{ padding: 14 }}>
            {messages.map((m, i) => (
              <div key={i} className={`ai-msg ai-msg-${m.role}`} style={{ whiteSpace: 'pre-wrap', lineHeight: 1.5 }}>
                {m.text}
                {m.sources && m.sources.length > 0 && (
                  <details className="ai-msg-sources" style={{ marginTop: 8, fontSize: 11 }}>
                    <summary>{isHindi ? `विधिक संदर्भ स्रोत (${m.sources.length})` : `Statutory Sources (${m.sources.length})`}</summary>
                    <ul style={{ margin: '4px 0', paddingLeft: 16 }}>
                      {m.sources.map((s, j) => (
                        <li key={j}>{s.length > 120 ? s.slice(0, 120) + '…' : s}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
            ))}
            {loading && (
              <div className="ai-typing">
                <span /><span /><span />
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Questions Chips */}
          {messages.length <= 2 && (
            <div style={{ padding: '0 12px 10px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {QUICK_QUESTIONS.map((qq, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(qq)}
                  style={{
                    fontSize: 11,
                    background: 'var(--page-bg)',
                    border: '1px solid var(--slate-light)',
                    borderRadius: 12,
                    padding: '4px 8px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    color: 'var(--ink)',
                  }}
                >
                  {qq}
                </button>
              ))}
            </div>
          )}

          {/* Optional ULPIN Context Row */}
          <div className="ai-chat-ulpin-row" style={{ background: 'var(--page-bg)', borderTop: '1px solid var(--slate-light)', padding: '6px 14px' }}>
            <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--slate)' }}>
              {isHindi ? 'भूखंड ULPIN (वैकल्पिक):' : 'Parcel ULPIN (Optional):'}
            </label>
            <input
              type="text"
              placeholder="e.g. UP-VAR-0001"
              value={ulpin}
              onChange={(e) => setUlpin(e.target.value)}
              style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}
            />
          </div>

          {/* Input Row */}
          <div className="ai-chat-input-row" style={{ padding: '10px 14px' }}>
            <input
              type="text"
              placeholder={
                isHindi
                  ? 'भूमि कानून, नियम, खतौनी या यूएलपीआईएन पर सवाल पूछें...'
                  : 'Ask about land rules, mutation, laws, or your parcel...'
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              style={{ fontSize: 13 }}
            />
            <button onClick={() => handleSend()} disabled={loading || !input.trim()} className="btn btn-sm btn-primary">
              {isHindi ? 'पूछें' : 'Send'}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
