import Link from 'next/link';
import { requireEmployee } from '@/lib/me';
import { sql } from '@/lib/db';
import { fd } from '@/components/me';
import Avatar from '@/components/Avatar';

export default async function MyProfile() {
  const me = await requireEmployee();
  const [e] = await sql`select e.name, e.code, e.mobile, e.address, e.joining_date::text jd, e.cycle_no, g.name gname
    from employees e left join employee_groups g on g.id=e.perm_group_id where e.id=${me.id}`;
  let pv = '', last = '';
  try { const [r] = await sql`select v from employee_photos where employee_id=${me.id}`; pv = r?.v || ''; } catch {}
  try { const [r] = await sql`select last_login::text t from employee_logins where employee_id=${me.id}`; last = r?.t || ''; } catch {}
  const rows = [['Employee ID', e.code], ['Mobile', e.mobile], ['Address', e.address], ['Joined', e.jd ? fd(e.jd, true) : ''], ['Permanent group', e.gname], ['Current period', e.cycle_no], ['Last login', last ? last.slice(0, 16).replace('T', ' ') + ' UTC' : '']].filter(([, v]) => v);
  return (
    <div className="space-y-4">
      <div className="card flex flex-col items-center py-6 text-center">
        <Avatar id={me.id} v={pv} name={e.name} size={110} className="shadow-card ring-4 ring-white" />
        <h1 className="mt-3 text-xl font-semibold text-navy">{e.name}</h1>
        <p className="text-sm text-slate-500">{e.code}</p>
        {!pv && <p className="mt-2 text-xs text-slate-400">Ask the admin to add your photo.</p>}
      </div>
      <div className="card"><h2 className="mb-2 font-semibold text-navy">My details</h2>
        <dl className="divide-y divide-slate-100 text-sm">{rows.map(([k, v]) => (<div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-slate-500">{k}</dt><dd className="text-right font-medium text-slate-800">{v}</dd></div>))}</dl>
        <p className="mt-3 text-xs text-slate-500">If any detail is wrong, please tell the admin.</p></div>
      <Link href="/me/password" className="btn-o w-full">Change password</Link>
    </div>
  );
}

export const dynamic = 'force-dynamic';
