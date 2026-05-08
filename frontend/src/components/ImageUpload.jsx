import { useState } from 'react';
import { api } from '../services/api';

export default function ImageUpload({ onResult }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      setError('Pilih gambar batik terlebih dahulu.');
      return;
    }

    setError('');
    setLoading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const response = await api.post('/predictions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      onResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Gagal melakukan klasifikasi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <h2 className="text-xl font-semibold mb-4">Unggah Gambar Batik</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="w-full rounded-xl border border-slate-300 p-3"
        />
        {file && (
          <div className="rounded-xl overflow-hidden border border-slate-200">
            <img src={URL.createObjectURL(file)} alt="Preview batik" className="w-full object-cover" />
          </div>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-2xl bg-slate-900 px-5 py-3 text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Memproses...' : 'Klasifikasikan Sekarang'}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    </div>
  );
}
