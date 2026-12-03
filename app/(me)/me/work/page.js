import { requireEmployee } from '@/lib/me';
import { sql, inr, today } from '@/lib/db';
import { Pill, fd, Empty, MonthForm, monthOf } from '@/components/me';

export default async function MyWork({ searchParams }) {
  const me = await requireEmployee();
  const m = monthOf(searchParams.m, today()), a = m + '-01';
  const [rows, pending] = await Promise.all([
    sql`select x.work_date::text d, g.name gname, x.pool, x.status, x.share from employee_daily_distributions x join daily_groups g on g.id=x.daily_group_id
      where x.employee_id=${me.id} and x.work_date>=${a}::date and x.work_date<(${a}::date + interval '1 month') order by x.work_date desc, x.id desc`,
    sql`select m.work_date::text d, g.name gname, m.status from daily_group_members m join daily_groups g on g.id=m.daily_group_id
      where m.employee_id=${me.id} and not g.finalized and m.work_date>=${a}::date and m.work_date<(${a}::date + interval '1 month') order by m.work_date desc`,
  ]);
  const total = rows.reduce((s, r) => s + +r.share, 0);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-navy">My work</h1>
      <MonthForm m={m} />
      <div className="card flex items-center justify-between"><span className="text-sm text-slate-600">Earned in {m}</span><b className="text-xl text-navy">{inr(total)}</b></div>
      {pending.length > 0 && (
        <div className="card"><h2 className="mb-2 font-semibold text-navy">Waiting for admin to finalize</h2>
          <ul className="divide-y divide-slate-100">{pending.map((r, i) => (<li key={i} className="flex items-center justify-between py-2"><div><div className="text-sm font-medium">{fd(r.d)}</div><div className="text-xs text-slate-500">{r.gname}</div></div><Pill s={r.status} /></li>))}</ul></div>
      )}
      <div className="card"><h2 className="mb-2 font-semibold text-navy">Daily earnings</h2>
        {!rows.length ? <Empty>No finalized earnings in this month.</Empty> : (
          <ul className="divide-y divide-slate-100">{rows.map((r, i) => (
            <li key={i} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><div className="text-sm font-medium">{fd(r.d)}</div><div className="text-xs text-slate-500">{r.gname} · group made {inr(r.pool)}</div></div>
              <div className="text-right"><div className="font-semibold text-navy">{inr(r.share)}</div><Pill s={r.status} /></div></li>))}</ul>)}
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';
