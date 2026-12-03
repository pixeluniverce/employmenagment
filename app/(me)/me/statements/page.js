import { requireEmployee } from '@/lib/me';
import { sql, inr } from '@/lib/db';
import { balances } from '@/lib/data';
import { Empty } from '@/components/me';
import CompanyHeader from '@/components/CompanyHeader';
import PrintBtn from '@/components/PrintBtn';

export default async function MyStatements() {
  const me = await requireEmployee();
  const [[b], months, periods] = await Promise.all([
    balances(me.id),
    sql`select m, sum(e) e, sum(a) a, sum(p) p from (
      select to_char(work_date,'YYYY-MM') m, share e, 0 a, 0 p from employee_daily_distributions where employee_id=${me.id}
      union all select to_char(tx_date,'YYYY-MM'), 0, amount, 0 from employee_advances where employee_id=${me.id}
      union all select to_char(tx_date,'YYYY-MM'), 0, 0, amount from employee_payments where employee_id=${me.id}) t group by m order by m desc`,
    sql`select cycle_no, closed_on::text d, earned, advances, paid from employee_cycles where employee_id=${me.id} order by cycle_no desc`,
  ]);
  return (
    <div className="space-y-4">
      <CompanyHeader />
      <div className="flex items-center justify-between"><h1 className="text-xl font-semibold text-navy">My statement</h1><PrintBtn label="Print" /></div>
      <p className="text-sm text-slate-600">{me.name} ({me.code}) · Balance to receive now: <b>{inr(b.balance)}</b></p>
      <div className="card overflow-x-auto p-0"><table className="tbl"><thead><tr><th>Month</th><th>Earned</th><th>Advances</th><th>Payments</th><th>Net</th></tr></thead><tbody>
        {months.map((r) => (<tr key={r.m}><td>{r.m}</td><td>{inr(r.e)}</td><td>{inr(r.a)}</td><td>{inr(r.p)}</td><td className="font-medium">{inr(+r.e - +r.a - +r.p)}</td></tr>))}
        {!months.length && <tr><td colSpan="5" className="py-6 text-center text-slate-500">No records yet.</td></tr>}</tbody></table></div>
      <h2 className="font-semibold text-navy">Previous periods</h2>
      {!periods.length ? <Empty>No closed periods yet.</Empty> : (
        <div className="card overflow-x-auto p-0"><table className="tbl"><thead><tr><th>Period</th><th>Closed on</th><th>Earned</th><th>Advances</th><th>Total paid</th></tr></thead><tbody>
          {periods.map((r) => (<tr key={r.cycle_no}><td>{r.cycle_no}</td><td>{r.d}</td><td>{inr(r.earned)}</td><td>{inr(r.advances)}</td><td>{inr(r.paid)}</td></tr>))}</tbody></table></div>)}
    </div>
  );
}

export const dynamic = 'force-dynamic';
