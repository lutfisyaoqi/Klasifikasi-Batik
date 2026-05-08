import { useState, useEffect } from 'react';
import { api } from '../services/api';

export default function DatasetManager() {
  const [label, setLabel] = useState('');
  const [files, setFiles] = useState([]);
  const [datasets, setDatasets] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadDatasets() {
      const { data } = await api.get('/datasets');
      setDatasets(data);
    }
    loadDatasets().catch(console.error);
  }, []);

  const handleUpload = async (event) => {
    event.preventDefault();
    if (files.length === 0 || !label) {
      setMessage('Label dan gambar diperlukan.');
      return;
    }
    const formData = new FormData();
    for (let i = 0; i < files.length; i++) {
      formData.append('images', files[i]);
    }
    formData.append('label', label);

    try {
      await api.post('/datasets/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const { data } = await api.get('/datasets');
      setDatasets(data);
      setFiles([]);
      setLabel('');
      setMessage(`${files.length} gambar berhasil ditambahkan.`);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Gagal mengunggah dataset.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus dataset ini?')) {
      return;
    }
    try {
      await api.delete(`/datasets/${id}`);
      setDatasets((prev) => prev.filter((item) => item.id !== id));
      setMessage('Dataset berhasil dihapus.');
    } catch (err) {
      setMessage(err.response?.data?.message || 'Gagal menghapus dataset.');
    }
  };

  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg flex flex-col h-full">
      <h2 className="text-xl font-semibold mb-4">Kelola Dataset</h2>
      <form onSubmit={handleUpload} className="space-y-4 mb-6">
        <input
          type="text"
          placeholder="Kategori / label batik"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-full rounded-2xl border border-slate-300 p-3"
        />
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setFiles(Array.from(e.target.files || []))}
          className="w-full rounded-2xl border border-slate-300 p-3"
        />
        <button className="rounded-2xl bg-slate-900 px-5 py-3 text-white hover:bg-slate-700">Upload Dataset</button>
      </form>
      {message && <p className="mt-4 text-sm text-green-600">{message}</p>}

      <div className="mt-8 flex-1">
        <h3 className="text-lg font-medium text-slate-800">Riwayat Dataset ({datasets.length})</h3>
        <div className="mt-4 space-y-3 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
            {datasets.map((item) => (
              <div key={item.id} className="flex items-center gap-4 rounded-2xl border border-slate-200 p-3 hover:bg-slate-50 transition-colors">
                <img src={item.image_url} alt={item.label} className="h-14 w-14 rounded-xl object-cover border border-slate-100 shadow-sm" loading="lazy" />
                <div className="flex-1">
                  <p className="font-semibold text-slate-800">{item.label}</p>
                  <p className="text-xs text-slate-500">{new Date(item.created_at).toLocaleString('id-ID')}</p>
                </div>
                <button onClick={() => handleDelete(item.id)} className="text-red-500 hover:text-red-700 p-2 rounded-full hover:bg-red-100 transition-colors">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /><line x1="10" x2="10" y1="11" y2="17" /><line x1="14" x2="14" y1="11" y2="17" />
                  </svg>
                </button>
              </div>
            ))}
            {datasets.length === 0 && (
              <p className="text-sm text-slate-500 italic text-center py-10">Belum ada dataset yang diunggah.</p>
            )}
        </div>
      </div>
    </div>
  );
}
