import { useEffect, useState } from 'react';
import { api, setAuthToken } from '../services/api';
import AdminLogin from '../components/AdminLogin';
import AdminDashboard from '../components/AdminDashboard';
import DatasetManager from '../components/DatasetManager';
import TrainingPanel from '../components/TrainingPanel';
import HistoryTable from '../components/HistoryTable';

export default function Admin() {
  const [user, setUser] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    if (token) {
      setAuthToken(token);
      setUser({ email: 'admin' });
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    async function loadHistory() {
      const { data } = await api.get('/predictions/history');
      setHistory(data);
    }
    loadHistory().catch(console.error);
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    setAuthToken(null);
    setUser(null);
    setHistory([]);
  };

  if (!user) {
    return (
      <main className="mx-auto flex min-h-screen items-center justify-center px-6 py-12">
        <AdminLogin onLogin={setUser} />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8 flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-lg sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Admin Panel</p>
          <h1 className="mt-2 text-3xl font-semibold">Dashboard Admin</h1>
        </div>
        <button onClick={handleLogout} className="rounded-2xl bg-slate-900 px-5 py-3 text-white hover:bg-slate-700">Logout</button>
      </div>
      <div className="space-y-6">
        <AdminDashboard />
        <div className="grid gap-6 xl:grid-cols-2">
          <DatasetManager />
          <TrainingPanel />
        </div>
        <HistoryTable items={history} />
      </div>
    </main>
  );
}
