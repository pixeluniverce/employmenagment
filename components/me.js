const TONE = { Present: 'bg-green-100 text-green-800', 'Half Day': 'bg-amber-100 text-amber-800', Absent: 'bg-red-100 text-red-700', Leave: 'bg-slate-200 text-slate-700', Pending: 'bg-blue-100 text-blue-800' };
export const Pill = ({ s }) => <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE[s] || 'bg-slate-100 text-slate-700'}`}>{s}</span>;
export const fd = (d, long = false) => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', long ? { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' } : { weekday: 'short', day: '2-digit', month: 'short' });
export const Empty = ({ children }) => <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">{children}</div>;
export const MonthForm = ({ m }) => (
  <form className="card mb-4 flex items-end gap-2">
    <div className="flex-1"><label className="lbl">Month</label><input type="month" name="m" defaultValue={m} className="inp" /></div>
    <button className="btn">Show</button>
  </form>
);
export const monthOf = (v, today) => (/^\d{4}-\d{2}$/.test(v || '') ? v : today.slice(0, 7));
