import { getCompany } from '@/lib/company';
// Letterhead for printed pages. force = always show (receipts); otherwise only when printing.
export default async function CompanyHeader({ force = false }) {
  const c = await getCompany();
  return (
    <div className={`${force ? 'flex' : 'hidden print:flex'} mb-4 items-center gap-3 border-b border-slate-300 pb-3`}>
      {c.logoV && <img src={`/api/logo?v=${c.logoV}`} alt="" className="h-14 w-14 object-contain" />}
      <div className="leading-snug">
        <div className="text-lg font-bold text-slate-900">{c.name}</div>
        {c.address && <div className="text-xs text-slate-600">{c.address}</div>}
        <div className="text-xs text-slate-600">{[c.phone && `Ph: ${c.phone}`, c.email, c.gstin && `GSTIN: ${c.gstin}`].filter(Boolean).join('  ·  ')}</div>
      </div>
    </div>
  );
}
