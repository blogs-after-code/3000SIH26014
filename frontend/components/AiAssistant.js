import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import { ragApi } from '../lib/api';

/**
 * AiAssistant — Floating chatbot widget.
 * Sends questions to the RAG service (POST /assistant/ask).
 * If the user is on a parcel page, auto-fills the ULPIN.
 */
export default function AiAssistant() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: 'Hi! I\'m the BhoomiGrid Land Assistant. Ask me anything about land rules, zoning, or your parcel.' },
  ]);
  const [input, setInput] = useState('');
  const [ulpin, setUlpin] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  // Auto-fill ULPIN from the parcel page route
  useEffect(() => {
    if (router.query.ulpin) {
      setUlpin(router.query.ulpin);
    }
  }, [router.query.ulpin]);

  // Scroll to bottom when messages change
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  async function handleSend() {
    const q = input.trim();
    if (!q || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setInput('');
    setLoading(true);

    try {
      const res = await ragApi.post('/assistant/ask', {
        question: q,
        ulpin: ulpin || null,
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
      setMessages((prev) => [
        ...prev,
        { role: 'bot', text: 'Sorry, I couldn\'t get an answer right now. Please try again.' },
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
      {/* Floating action button */}
      <button
        className="ai-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close AI assistant' : 'Open AI assistant'}
        title="AI Land Assistant"
      >
        {open ? (
          '✕'
        ) : (
          <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
          </svg>
        )}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="ai-chat-panel">
          <div className="ai-chat-header">
            <h3>Land Assistant</h3>
            <button className="ai-chat-close" onClick={() => setOpen(false)} aria-label="Close">✕</button>
          </div>

          <div className="ai-chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`ai-msg ai-msg-${m.role}`}>
                {m.text}
                {m.sources && m.sources.length > 0 && (
                  <details className="ai-msg-sources">
                    <summary>Sources ({m.sources.length})</summary>
                    <ul>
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

          <div className="ai-chat-ulpin-row">
            <label>ULPIN:</label>
            <input
              type="text"
              placeholder="e.g. UP-VAR-0001"
              value={ulpin}
              onChange={(e) => setUlpin(e.target.value)}
            />
          </div>

          <div className="ai-chat-input-row">
            <input
              type="text"
              placeholder="Ask about land rules, zoning, your parcel…"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
            <button onClick={handleSend} disabled={loading || !input.trim()}>
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
