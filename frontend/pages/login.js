import { useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import api from '../lib/api';

export default function Login() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await api.post('/auth/login', form);
      window.localStorage.setItem('token', res.data.token);
      window.localStorage.setItem('user', JSON.stringify(res.data.user));
      router.push('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  }

  return (
    <div>
      <Navbar />
      <div className="auth-shell">
        <div className="auth-panel">
          <span className="eyebrow">BhoomiGrid</span>
          <h2>Every land record, one parcel-centric login.</h2>
          <p>Citizens, officials, and admins share the same platform — access is scoped
            by role once you're signed in.</p>
          <ul>
            <li>Search and view any parcel without an account</li>
            <li>Sign in to raise a service request and track it</li>
            <li>Officials and admins see the request queue and audit log</li>
          </ul>
        </div>
        <div className="auth-form-panel">
          <div className="auth-form-inner">
            <span className="eyebrow">Welcome back</span>
            <h2 style={{ color: 'var(--ink)' }}>Login</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input
                className="input"
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
              <input
                className="input"
                type="password"
                placeholder="Password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
              {error && <p style={{ color: 'var(--rust)' }}>{error}</p>}
              <button className="btn" type="submit">Login</button>
            </form>
            <p style={{ marginTop: 16, fontSize: 14, color: 'var(--slate)' }}>
              No account? <a href="/signup" style={{ color: 'var(--marigold-deep)' }}>Sign up</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
