import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ totalPredictions: 0, totalDatasets: 0, latestPredictions: [] });

  useEffect(() => {
    async function loadDashboard() {
      const { data } = await api.get('/admin/dashboard');
      setStats(data);
    }
    loadDashboard().catch(console.error);
  }, []);

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <div className="rounded-3xl bg-white p-6 shadow-lg">
        <h3 className="text-sm uppercase tracking-wide text-slate-500">Prediksi total</h3>
        <p className="mt-3 text-4xl font-semibold">{stats.totalPredictions}</p>
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-lg">
        <h3 className="text-sm uppercase tracking-wide text-slate-500">Dataset terkelola</h3>
        <p className="mt-3 text-4xl font-semibold">{stats.totalDatasets}</p>
      </div>
      <div className="rounded-3xl bg-white p-6 shadow-lg">
        <h3 className="text-sm uppercase tracking-wide text-slate-500">Prediksi terbaru</h3>
        <div className="mt-4 space-y-3">
          {stats.latestPredictions.length ? (
            stats.latestPredictions.map((item) => (
              <div key={item.id} className="rounded-2xl bg-slate-50 p-3">
                <p className="font-semibold">{item.prediction_label}</p>
                <p className="text-xs text-slate-500">{new Date(item.created_at).toLocaleString()}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-slate-500">Belum ada riwayat.</p>
          )}
        </div>
      </div>
    </div>
  );
}
