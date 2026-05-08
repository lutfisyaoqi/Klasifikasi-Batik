export default function HistoryTable({ items }) {
  if (!items || !items.length) {
    return <p className="rounded-3xl bg-white p-6 shadow-lg">Belum ada riwayat klasifikasi.</p>;
  }

  return (
    <div className="rounded-3xl bg-white p-6 shadow-lg overflow-x-auto">
      <h2 className="text-xl font-semibold mb-4">Riwayat Klasifikasi</h2>
      <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
        <thead>
          <tr>
            <th className="px-4 py-3">Tanggal</th>
            <th className="px-4 py-3">Label</th>
            <th className="px-4 py-3">Confidence</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200">
          {items.map((item) => (
            <tr key={item.id}>
              <td className="px-4 py-3">{new Date(item.created_at).toLocaleString()}</td>
              <td className="px-4 py-3">{item.prediction_label}</td>
              <td className="px-4 py-3">{(item.confidence_score * 100).toFixed(2)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
