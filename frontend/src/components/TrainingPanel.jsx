import { useState } from 'react';
import { api } from '../services/api';

export default function TrainingPanel() {
  const [training, setTraining] = useState(false);
  const [message, setMessage] = useState('');

  const handleTrain = async () => {
    setTraining(true);
    setMessage('Memulai proses training, mohon tunggu...');
    try {
      const { data } = await api.post('/admin/train');
      setMessage(data.message || 'Training selesai.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Training model gagal.');
    } finally {
      setTraining(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Train Model</h2>
          <p className="text-sm text-slate-600">Training ulang model dengan dataset terbaru.</p>
        </div>
        <button
          onClick={handleTrain}
          disabled={training}
          className="rounded-2xl bg-slate-900 px-5 py-3 text-white hover:bg-slate-700 disabled:opacity-60"
        >
          {training ? 'Training...' : 'Mulai Training'}
        </button>
      </div>
      {message && <p className="mt-4 text-sm text-slate-700">{message}</p>}
    </div>
  );
}
