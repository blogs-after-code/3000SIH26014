import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Navbar from '../../components/Navbar';
import api from '../../lib/api';

export default function ParcelDetail() {
  const router = useRouter();
  const { ulpin } = router.query;
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!ulpin) return;
    api.get(`/parcels/${ulpin}`).then((res) => setData(res.data)).catch(console.error);
  }, [ulpin]);

  if (!data) return <div className="container">Loading...</div>;

  const { parcel, ror, zoning, tax } = data;

  return (
    <div>
      <Navbar />
      <div className="container">
        <h2>Parcel {parcel.ulpin}</h2>
        <p>{parcel.district}, {parcel.state} — {parcel.area} sq.m</p>

        <div className="card">
          <h3>Ownership (RoR)</h3>
          {ror.map((r) => (
            <p key={r.id}>{r.owner_name} — {r.ownership_type} ({r.share})</p>
          ))}
        </div>

        <div className="card">
          <h3>Zoning</h3>
          {zoning.map((z) => (
            <p key={z.id}>{z.land_use_type} — {z.master_plan_ref}</p>
          ))}
        </div>

        <div className="card">
          <h3>Tax Status</h3>
          {tax.map((t) => (
            <p key={t.id}>₹{t.assessed_value} — {t.tax_status} (last paid: {t.last_paid})</p>
          ))}
        </div>
      </div>
    </div>
  );
}
