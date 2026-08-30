import { useState } from 'react';
import { mlApi } from '../lib/api';

/**
 * ChangeDetectionCard — Satellite land change analysis for a parcel.
 * Lets the user pick before/after date ranges and sends them to the
 * ML change-detection endpoint.
 */
export default function ChangeDetectionCard({ ulpin }) {
  const now = new Date();
  const lastYear = new Date(now);
  lastYear.setFullYear(now.getFullYear() - 1);

  const fmt = (d) => d.toISOString().slice(0, 10);
  const threeMonthsBefore = (d) => {
    const copy = new Date(d);
    copy.setMonth(copy.getMonth() - 3);
    return copy;
  };

  const [beforeStart, setBeforeStart] = useState(fmt(threeMonthsBefore(lastYear)));
  const [beforeEnd, setBeforeEnd] = useState(fmt(lastYear));
  const [afterStart, setAfterStart] = useState(fmt(threeMonthsBefore(now)));
  const [afterEnd, setAfterEnd] = useState(fmt(now));
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  async function handleAnalyze() {
    setLoading(true);
    setError('');
    setData(null);
    try {
      const res = await mlApi.post('/change-detection/analyze', {
        ulpin,
        before_start: beforeStart,
        before_end: beforeEnd,
        after_start: afterStart,
        after_end: afterEnd,
      });
      setData(res.data);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(detail || 'Could not run change detection. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="change-card">
      <span className="eyebrow" style={{ marginBottom: 8, display: 'block' }}>AI Intelligence · Satellite Analysis</span>
      <h3>Land Change Detection (NDVI / NDBI)</h3>

      <div className="change-form">
        <div className="change-form-group">
          <label>Before Start</label>
          <input type="date" value={beforeStart} onChange={(e) => setBeforeStart(e.target.value)} />
        </div>
        <div className="change-form-group">
          <label>Before End</label>
          <input type="date" value={beforeEnd} onChange={(e) => setBeforeEnd(e.target.value)} />
        </div>
        <div className="change-form-group">
          <label>After Start</label>
          <input type="date" value={afterStart} onChange={(e) => setAfterStart(e.target.value)} />
        </div>
        <div className="change-form-group">
          <label>After End</label>
          <input type="date" value={afterEnd} onChange={(e) => setAfterEnd(e.target.value)} />
        </div>
        <button className="btn" onClick={handleAnalyze} disabled={loading}>
          {loading ? 'Analyzing…' : 'Analyze'}
        </button>
      </div>

      {loading && (
        <div className="change-loading">🛰️ Querying satellite imagery — this can take a moment…</div>
      )}

      {error && (
        <div className="risk-card-error">⚠ {error}</div>
      )}

      {data && (
        <>
          <div className="change-results">
            <div className="change-stat loss">
              <span className="num">{data.vegetation_loss_pct?.toFixed(1) ?? '—'}%</span>
              <span className="label">Vegetation Loss</span>
            </div>
            <div className="change-stat gain">
              <span className="num">{data.built_up_gain_pct?.toFixed(1) ?? '—'}%</span>
              <span className="label">Built-up Gain</span>
            </div>
            <div className="change-stat">
              <span className="num" style={{ fontSize: 15 }}>{data.before_date || '—'}</span>
              <span className="label">Before Image</span>
            </div>
            <div className="change-stat">
              <span className="num" style={{ fontSize: 15 }}>{data.after_date || '—'}</span>
              <span className="label">After Image</span>
            </div>
          </div>

          {data.flags && data.flags.length > 0 && (
            <div className="change-flags">
              {data.flags.map((f) => (
                <span key={f} className="change-flag">⚑ {f.replace(/_/g, ' ')}</span>
              ))}
            </div>
          )}

          {data.summary && (
            <div className="change-summary">{data.summary}</div>
          )}
        </>
      )}
    </div>
  );
}
