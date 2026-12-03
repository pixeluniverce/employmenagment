export const Stat = ({ l, v, tone }) => (
  <div className="card">
    <div className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{l}</div>
    <div className={`mt-1 text-xl font-semibold md:text-2xl ${tone === 'brand' ? 'text-brand' : 'text-navy'}`}>{v}</div>
  </div>
);
export const Head = ({ t, children }) => (
  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
    <h1 className="text-2xl font-semibold tracking-tight text-navy">{t}</h1>
    <div className="flex flex-wrap gap-2">{children}</div>
  </div>
);
