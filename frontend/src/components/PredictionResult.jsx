export default function PredictionResult({ result }) {
  if (!result) {
    return null;
  }

  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg">
      <h2 className="text-xl font-semibold mb-4">Hasil Klasifikasi</h2>
      <div className="space-y-3">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-slate-500">Nama Batik</p>
          <p className="text-2xl font-bold">{result.prediction_label}</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-slate-500">Confidence</p>
            <p className="text-2xl font-semibold">{(result.confidence_score * 100).toFixed(2)}%</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <p className="text-slate-500">Tanggal</p>
            <p>{new Date(result.created_at).toLocaleString()}</p>
          </div>
        </div>
        <p className="text-slate-600">Batik {result.prediction_label} merupakan motif Sumatera Selatan yang umum dipakai dalam kerajinan batik daerah dan memiliki ciri khas warna dan pola tradisional.</p>
      </div>
    </div>
  );
}
