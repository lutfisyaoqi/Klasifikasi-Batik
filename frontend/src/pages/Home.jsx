import { useState } from 'react';
import ImageUpload from '../components/ImageUpload';
import PredictionResult from '../components/PredictionResult';

export default function Home() {
  const [result, setResult] = useState(null);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <section className="mb-10 text-center">
        <p className="text-sm uppercase tracking-[0.3em] text-slate-500">Klasifikasi Batik Sumatera Selatan</p>
        <h1 className="mt-4 text-4xl font-semibold text-slate-900 sm:text-5xl">Unggah batik, dapatkan hasil klasifikasi secara realtime.</h1>
        <p className="mx-auto mt-4 max-w-2xl text-slate-600">Aplikasi ini menampilkan nama batik, confidence score, dan deskripsi singkat dari hasil klasifikasi.</p>
      </section>
      <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <ImageUpload onResult={(data) => setResult(data)} />
        <PredictionResult result={result} />
      </div>
    </main>
  );
}
