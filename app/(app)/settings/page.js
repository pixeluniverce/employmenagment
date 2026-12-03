import { sql } from '@/lib/db';
import { saveSettings } from '@/app/actions';
import { Head } from '@/components/ui';
import { getWeights } from '@/lib/engine';
import { getCompany } from '@/lib/company';
import CompanyForm from '@/components/CompanyForm';
import InstallButton from '@/components/InstallButton';
import AppIconForm from '@/components/AppIconForm';
import { THEMES } from '@/lib/theme';
import { saveTheme } from '@/app/actions';

export default async function Settings({ searchParams }) {
  const [company, rows, w, logs] = await Promise.all([getCompany(), sql`select key, value from business_settings`, getWeights(), sql`select action, detail, created_at::text t from audit_logs order by id desc limit 25`]);
  const m = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  return (
    <>
      <Head t="Settings"><InstallButton className="btn-o" label="Install app on this device" /></Head>
      {searchParams.saved && <p className="mb-4 max-w-3xl rounded-xl border border-green-300 bg-green-50 p-3 text-sm text-green-800">{searchParams.saved === 'icon' ? 'App icon saved.' : 'Company details saved.'}</p>}
      <div className="card mb-6 max-w-3xl">
        <h2 className="font-semibold text-navy">Theme colour</h2>
        <p className="text-xs text-slate-500">Click a colour and the whole app changes at once, for you and for your employees.</p>
        <form action={saveTheme} className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {THEMES.map((t) => { const on = company.theme === t.key; return (
            <button key={t.key} name="theme" value={t.key} className={`rounded-xl border-2 p-2 text-left transition ${on ? 'border-brand shadow' : 'border-slate-200 hover:border-slate-400'}`}>
              <div className="flex h-10 overflow-hidden rounded-lg"><div className="flex-1" style={{ background: `rgb(${t.navy})` }} /><div className="flex-1" style={{ background: `rgb(${t.brand})` }} /></div>
              <div className="mt-1.5 flex items-center justify-between text-xs font-medium text-slate-700">{t.name}{on && <span className="text-brand">✓</span>}</div>
            </button>); })}
        </form>
      </div>
      <CompanyForm c={company} />
      <AppIconForm v={company.iconV} fallbackV={company.logoV} />
      <form action={saveSettings} className="card mb-6 grid max-w-2xl gap-3 md:grid-cols-3">
        <div className="md:col-span-3"><label className="lbl">Business name</label><input name="business_name" defaultValue={m.business_name || 'Mahadev Cement Product'} className="inp" /></div>
        <div><label className="lbl">Weight: Present</label><input name="weight_present" type="number" step="0.01" min="0" defaultValue={w.Present} className="inp" /></div>
        <div><label className="lbl">Weight: Half day</label><input name="weight_half" type="number" step="0.01" min="0" defaultValue={w['Half Day']} className="inp" /></div>
        <div className="flex items-end"><button className="btn">Save settings</button></div>
        <p className="text-xs text-slate-500 md:col-span-3">Absent and Leave always have weight 0. Changed weights apply only to groups finalized from now on. Already finalized earnings never change.</p>
      </form>
      <div className="card mb-6 max-w-2xl text-sm text-slate-600"><h2 className="mb-2 font-semibold text-navy">Backup and export</h2>
        <p><a className="text-brand" href="/items/csv">Download items CSV</a> · <a className="text-brand" href="/reports/csv">Download this month's statement CSV</a></p>
        <p className="mt-1">Your database lives in Neon, which keeps point-in-time history (restore from the Neon console). The admin password is the <code>ADMIN_PASSWORD</code> variable in Vercel; change it there and redeploy.</p></div>
      <h2 className="mb-2 font-semibold text-navy">Audit log (latest 25)</h2>
      <div className="card overflow-x-auto p-0"><table className="tbl"><thead><tr><th>When (UTC)</th><th>Action</th><th>Detail</th></tr></thead><tbody>
        {logs.map((l, i) => (<tr key={i}><td>{l.t.slice(0, 19)}</td><td>{l.action}</td><td>{l.detail}</td></tr>))}</tbody></table></div>
    </>
  );
}

export const dynamic = 'force-dynamic';
