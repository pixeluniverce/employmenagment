import { requireEmployee } from '@/lib/me';
import { sql, today } from '@/lib/db';
import { Pill, fd, Empty, MonthForm, monthOf } from '@/components/me';

export default async function MyAttendance({ searchParams }) {
  const me = await requireEmployee();
  const m = monthOf(searchParams.m, today()), a = m + '-01';
  const rows = await sql`select m.work_date::text d, g.name gname, m.status from daily_group_members m join daily_groups g on g.id=m.daily_group_id
    where m.employee_id=${me.id} and m.work_date>=${a}::date and m.work_date<(${a}::date + interval '1 month') order by m.work_date desc`;
  const c = (s) => rows.filter((r) => r.status === s).length;
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold text-navy">My attendance</h1>
      <MonthForm m={m} />
      <div className="grid grid-cols-4 gap-2 text-center">
        {['Present', 'Half Day', 'Absent', 'Leave'].map((s) => (<div key={s} className="card !p-3"><div className="text-xl font-bold text-navy">{c(s)}</div><div className="mt-1"><Pill s={s} /></div></div>))}
      </div>
      <div className="card">
        {!rows.length ? <Empty>No attendance recorded in this month.</Empty> : (
          <ul className="divide-y divide-slate-100">{rows.map((r, i) => (<li key={i} className="flex items-center justify-between py-2.5"><div><div className="text-sm font-medium">{fd(r.d, true)}</div><div className="text-xs text-slate-500">{r.gname}</div></div><Pill s={r.status} /></li>))}</ul>)}
      </div>
    </div>
  );
}

export const dynamic = 'force-dynamic';
