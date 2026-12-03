import Link from 'next/link';
import { requireEmployee } from '@/lib/me';
import { sql, inr, today } from '@/lib/db';
import { balances } from '@/lib/data';
import { Pill, fd, Empty } from '@/components/me';
import Avatar from '@/components/Avatar';

export default async function MeHome({ searchParams }) {
  const me = await requireEmployee();
  const t = today(), m1 = t.slice(0, 7) + '-01';
  let pv = '';
  try { const [r] = await sql`select v from employee_photos where employee_id=${me.id}`; pv = r?.v || ''; } catch {}
  const [[b], [now], [mo], recent, adv, pay] = await Promise.all([
    balances(me.id),
    sql`select g.name, m.status, g.finalized from daily_group_members m join daily_groups g on g.id=m.daily_group_id where m.employee_id=${me.id} and m.work_date=${t}::date`,
    sql`select coalesce(sum(share),0) a from employee_daily_distributions where employee_id=${me.id} and work_date>=${m1}::date and work_date<(${m1}::date + interval '1 month')`,
    sql`select x.work_date::text d, g.name gname, x.status, x.share from employee_daily_distributions x join daily_groups g on g.id=x.daily_group_id where x.employee_id=${me.id} order by x.work_date desc, x.id desc limit 5`,
    sql`select tx_date::text d, amount, method from employee_advances where employee_id=${me.id} order by tx_date desc, id desc limit 3`,
    sql`select tx_date::text d, amount, method from employee_payments where employee_id=${me.id} order by tx_date desc, id desc limit 3`,
  ]);
  return (
    <div className="space-y-4">
      {searchParams.pw && <p className="rounded-xl border border-green-300 bg-green-50 p-3 text-sm text-green-800">Your new password is saved.</p>}
      <div className="rounded-2xl bg-gradient-to-br from-navy to-brand p-5 text-white shadow-card">
        <div className="flex items-center gap-3"><Avatar id={me.id} v={pv} name={me.name} size={48} className="ring-2 ring-white/40 !bg-white/20 !text-white" /><div><div className="text-xs text-white/70">Welcome</div><div className="text-lg font-semibold leading-tight">{me.name}</div></div></div>
        <div className="mt-4 text-[11px] uppercase tracking-wider text-white/70">Balance to receive</div>
        <div className="text-4xl font-bold tracking-tight">{inr(b.balance)}</div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          {[['Earned', b.earned], ['Advance', b.adv], ['Paid', b.paid]].map(([l, v]) => (<div key={l} className="rounded-xl bg-white/10 px-2 py-2"><div className="text-[11px] text-white/80">{l}</div><div className="text-sm font-semibold">{inr(v)}</div></div>))}
        </div>
        <div className="mt-3 text-[11px] text-white/70">Current period {b.cycle_no}{b.opening ? ` · includes opening ${inr(b.opening)}` : ''}</div>
      </div>
      <div className="card">
        <div className="text-xs font-medium uppercase tracking-wide text-slate-500">Today · {fd(t, true)}</div>
        {now ? <div className="mt-2 flex items-center justify-between"><div><div className="font-semibold text-navy">{now.name}</div><div className="text-xs text-slate-500">{now.finalized ? 'Earnings are final' : 'Earnings will show after the admin finalizes the day'}</div></div><Pill s={now.status} /></div>
          : <p className="mt-2 text-sm text-slate-600">You are not in any group today.</p>}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="card"><div className="text-xs uppercase tracking-wide text-slate-500">This month</div><div className="mt-1 text-xl font-semibold text-navy">{inr(mo.a)}</div></div>
        <div className="card"><div className="text-xs uppercase tracking-wide text-slate-500">Lifetime earnings</div><div className="mt-1 text-xl font-semibold text-navy">{inr(b.lifetime)}</div></div>
      </div>
      <div className="card">
        <div className="mb-2 flex items-center justify-between"><h2 className="font-semibold text-navy">Recent work</h2><Link href="/me/work" className="text-sm text-brand">See all</Link></div>
        {!recent.length ? <Empty>No earnings yet. They appear after the admin finalizes your group's day.</Empty> : (
          <ul className="divide-y divide-slate-100">{recent.map((r, i) => (<li key={i} className="flex items-center justify-between py-2.5"><div><div className="text-sm font-medium">{fd(r.d)}</div><div className="text-xs text-slate-500">{r.gname} · {r.status}</div></div><div className="font-semibold text-navy">{inr(r.share)}</div></li>))}</ul>)}
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {[['Advances taken', adv], ['Payments received', pay]].map(([title, rows]) => (
          <div key={title} className="card"><h2 className="mb-2 font-semibold text-navy">{title}</h2>
            {!rows.length ? <p className="text-sm text-slate-500">None yet</p> : <ul className="divide-y divide-slate-100">{rows.map((r, i) => (<li key={i} className="flex justify-between py-2 text-sm"><span>{fd(r.d)} · {r.method}</span><b>{inr(r.amount)}</b></li>))}</ul>}
          </div>))}
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';
