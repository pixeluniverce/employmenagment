import Link from 'next/link';
import { balances } from '@/lib/data';
import { sql, inr, today } from '@/lib/db';
import { addEmployee } from '@/app/actions';
import { Head } from '@/components/ui';
import BulkLogins from '@/components/BulkLogins';
import Avatar from '@/components/Avatar';
import { getCompany } from '@/lib/company';

export default async function Employees({ searchParams }) {
  const q = (searchParams.q || '').toLowerCase(), st = searchParams.s || '';
  const [all, groups, [uf]] = await Promise.all([balances(), sql`select id, name from employee_groups where active order by name`,
    sql`select count(*) n from daily_groups g where not g.finalized and exists (select 1 from production_batches b where b.daily_group_id=g.id)`]);
  let have = new Set(), setup = true;
  try { have = new Set((await sql`select employee_id from employee_logins`).map((x) => x.employee_id)); } catch { setup = false; }
  let pv = {};
  try { pv = Object.fromEntries((await sql`select employee_id, v from employee_photos`).map((x) => [x.employee_id, x.v])); } catch {}
  const company = (await getCompany()).name;
  const missing = setup ? all.filter((e) => e.active && !have.has(e.id)).length : 0;
  const rows = all.filter((e) => (!q || e.name.toLowerCase().includes(q) || e.code.toLowerCase().includes(q)) && (!st || (st === 'active') === e.active));
  return (
    <>
      <Head t="Employees" />
      {!setup && <p className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">Employee logins are not set up yet. Run <b>update.sql</b> in Neon first.</p>}
      <BulkLogins missing={missing} company={company} />
      {+uf.n > 0 && <p className="mb-4 rounded border border-amber-300 bg-amber-50 p-3 text-sm text-amber-800">{uf.n} group(s) have production that is not finalized yet. Earnings appear here only after you finalize them on <Link className="underline" href="/distribution">Earnings Distribution</Link>.</p>}
      <form className="card mb-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={searchParams.q} placeholder="Search by name or ID" className="inp max-w-xs" />
        <select name="s" defaultValue={st} className="inp max-w-[10rem]"><option value="">All</option><option value="active">Active</option><option value="inactive">Inactive / archived</option></select>
        <button className="btn-o">Search</button>
      </form>
      <details open className="card mb-4">
        <summary className="cursor-pointer font-medium text-navy">Add employee</summary>
        <form action={addEmployee} className="mt-3 grid gap-3 md:grid-cols-3">
          <div><label className="lbl">Full name</label><input name="name" required className="inp" /></div>
          <div><label className="lbl">Mobile</label><input name="mobile" className="inp" inputMode="tel" /></div>
          <div><label className="lbl">Joining date</label><input name="joining_date" type="date" defaultValue={today()} className="inp" /></div>
          <div><label className="lbl">Permanent group (reference)</label><select name="perm_group_id" className="inp" defaultValue=""><option value="">None</option>{groups.map((g) => (<option key={g.id} value={g.id}>{g.name}</option>))}</select></div>
          <div className="md:col-span-2"><label className="lbl">Address</label><input name="address" className="inp" /></div>
          <div><label className="lbl">Opening balance (₹ already owed)</label><input name="opening_balance" type="number" step="0.01" defaultValue="0" className="inp" /></div>
          <div className="md:col-span-2"><label className="lbl">Notes</label><input name="notes" className="inp" /></div>
          <div className="flex items-end"><button className="btn">Save employee</button></div>
        </form>
      </details>
      <div className="space-y-3 md:hidden">
        {rows.map((e) => (
          <Link key={e.id} href={`/employees/${e.id}`} className="card flex items-center gap-3 !p-3 active:bg-slate-50">
            <Avatar id={e.id} v={pv[e.id]} name={e.name} size={46} />
            <div className="min-w-0 flex-1"><div className="truncate font-medium text-navy">{e.name}</div><div className="text-xs text-slate-500">{e.code}{e.mobile ? ` · ${e.mobile}` : ''}{!e.active ? ' · Inactive' : ''}</div></div>
            <div className="text-right"><div className="text-[11px] text-slate-500">Balance</div><div className="font-semibold text-navy">{inr(e.balance)}</div></div>
          </Link>
        ))}
        {!rows.length && <p className="text-center text-sm text-slate-500">No employees found.</p>}
      </div>
      <div className="card hidden overflow-x-auto p-0 md:block">
        <table className="tbl">
          <thead><tr><th>ID</th><th>Name</th><th>Mobile</th><th>App login</th><th>Perm. group</th><th>Period</th><th>Earnings (this period)</th><th>Lifetime</th><th>Advance</th><th>Paid</th><th>Balance</th><th>Status</th></tr></thead>
          <tbody>
            {rows.map((e) => (
              <tr key={e.id}>
                <td>{e.code}</td><td><Link className="flex items-center gap-2 font-medium text-brand" href={`/employees/${e.id}`}><Avatar id={e.id} v={pv[e.id]} name={e.name} size={30} />{e.name}</Link></td>
                <td>{e.mobile}</td><td>{have.has(e.id) ? 'Yes' : '–'}</td><td>{e.gname || '–'}</td><td>{e.cycle_no}</td><td>{inr(e.earned)}</td><td>{inr(e.lifetime)}</td><td>{inr(e.adv)}</td><td>{inr(e.paid)}</td>
                <td className="font-medium">{inr(e.balance)}</td><td>{e.active ? 'Active' : 'Inactive'}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan="11" className="py-6 text-center text-slate-500">No employees found.</td></tr>}
          </tbody>
        </table>
      </div>
    </>
  );
}

export const dynamic = 'force-dynamic';
