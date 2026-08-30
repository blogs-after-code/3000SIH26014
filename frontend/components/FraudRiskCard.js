import { useEffect, useState } from 'react';
import { mlApi } from '../lib/api';

/**
 * FraudRiskCard — Shows an animated risk-score gauge (0-100) and anomaly
 * flags for a parcel. Auto-fetches from the ML fraud-detection endpoint.
 */
export default function FraudRiskCard({ ulpin }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!ulpin) return;
    setLoading(true);
    setError('');
    mlApi
      .post('/fraud-detection/check', { ulpin })
      .then((res) => setData(res.data))
      .catch((err) => {
        if (err.response?.status === 404) {
          setError('No fraud data available for this parcel.');
        } else {
          setError('Could not load risk analysis right now.');
        }
      })
      .finally(() => setLoading(false));
  }, [ulpin]);

  if (loading) {
    return (
      <div className="risk-card">
        <span className="eyebrow" style={{ marginBottom: 8 }}>AI Intelligence · Fraud Detection</span>
        <div className="risk-card-loading">⏳ Analyzing title risk…</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="risk-card">
        <span className="eyebrow" style={{ marginBottom: 8 }}>AI Intelligence · Fraud Detection</span>
        <div className="risk-card-error">⚠ {error}</div>
      </div>
    );
  }

  if (!data) return null;

  const score = data.risk_score;
  const level = score <= 30 ? 'low' : score <= 60 ? 'medium' : 'high';
  const levelLabel = level === 'low' ? 'Low Risk' : level === 'medium' ? 'Medium Risk' : 'High Risk';

  // SVG arc gauge math
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const strokeColor =
    level === 'low' ? 'var(--teal)' : level === 'medium' ? 'var(--marigold)' : 'var(--rust)';

  return (
    <div className="risk-card" data-level={level}>
      <span className="eyebrow" style={{ marginBottom: 12, display: 'block' }}>AI Intelligence · Fraud Detection</span>
      <div className="risk-card-header">
        {/* Animated ring gauge */}
        <svg className="risk-gauge" viewBox="0 0 100 100">
          <circle className="risk-gauge-bg" cx="50" cy="50" r={radius} />
          <circle
            className="risk-gauge-fill"
            cx="50" cy="50" r={radius}
            stroke={strokeColor}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform="rotate(-90 50 50)"
          />
          <text className="risk-gauge-text" x="50" y="46">{score}</text>
          <text className="risk-gauge-label" x="50" y="62">{levelLabel}</text>
        </svg>

        <div className="risk-card-meta">
          <h3>Title Risk Score</h3>
          {data.flags.length > 0 && (
            <div className="risk-flags">
              {data.flags.map((f) => (
                <span key={f} className="risk-flag">⚑ {f.replace(/_/g, ' ')}</span>
              ))}
            </div>
          )}
        </div>
      </div>

      {data.reasons.length > 0 && (
        <ul className="risk-reasons">
          {data.reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
