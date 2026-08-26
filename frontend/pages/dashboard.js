import { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../lib/api';

export default function Dashboard() {
  const [requests, setRequests] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const stored = window.localStorage.getItem('user');
    if (stored) setUser(JSON.parse(stored));
    api.get('/requests/mine').then((res) => setRequests(res.data)).catch(console.error);
  }, []);

  return (
    <div>
      <Navbar />
      <div className="container">
        <h2>My Dashboard{user ? ` — ${user.name}` : ''}</h2>
        <h3>My Service Requests</h3>
        {requests.length === 0 && <p>No requests yet.</p>}
        {requests.map((r) => (
          <div key={r.id} className="card">
            <strong>{r.type}</strong> — parcel {r.parcel_ulpin}
            <p>Status: {r.status}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
