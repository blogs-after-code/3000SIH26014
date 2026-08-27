import { useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import api from '../lib/api';

export default function Signup() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'citizen' });
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await api.post('/auth/signup', form);
      router.push('/login');
    } catch (err) {
      setError(err.response?.data?.error || 'Signup failed');
    }
  }

  return (
    <div>
      <Navbar />
      <div className="auth-shell">
        <div className="auth-panel">
          <span className="eyebrow">Land Stack</span>
          <h2>One account, scoped by role.</h2>
          <p>This is a working prototype — the role selector below is a stand-in for
          identity verification, which is being designed separately.</p>
          <ul>
            <li>Citizen: search, request services, track status</li>
            <li>Official: review and act on requests for your department</li>
            <li>Admin: full analytics and audit visibility</li>
          </ul>
        </div>
        <div className="auth-form-panel">
          <div className="auth-form-inner">
            <span className="eyebrow">Get started</span>
            <h2 style={{ color: 'var(--ink)' }}>Sign Up</h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input className="input" placeholder="Name" value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="input" type="email" placeholder="Email" value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
              <input className="input" type="password" placeholder="Password" value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <select className="input" value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="citizen">Citizen</option>
                <option value="official">Official</option>
                <option value="admin">Admin</option>
              </select>
              {error && <p style={{ color: 'var(--rust)' }}>{error}</p>}
              <button className="btn" type="submit">Sign Up</button>
            </form>
            <p style={{ marginTop: 16, fontSize: 14, color: 'var(--slate)' }}>
              Already have an account? <a href="/login" style={{ color: 'var(--marigold-deep)' }}>Log in</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
