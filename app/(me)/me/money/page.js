import Link from 'next/link';
import { requireEmployee } from '@/lib/me';
import { sql, inr } from '@/lib/db';
import { fd, Empty } from '@/components/me';

export default async function MyMoney({ searchParams }) {
  const me = await requireEmployee();
  const all = searchParams.all === '1', cyc = all ? null : me.cycle_no;
  const [adv, pay] = await Promise.all([
    sql`select tx_date::text d, amount, method, reference, notes from employee_advances where employee_id=${me.id} and (${cyc}::int is null or cycle=${cyc}::int) order by tx_date desc, id desc`,
    sql`select tx_date::text d, amount, method, reference, notes from employee_payments where employee_id=${me.id} and (${cyc}::int is null or cycle=${cyc}::int) order by tx_date desc, id desc`,
  ]);
  const sum = (r) => r.reduce((s, x) => s + +x.amount, 0);
  const List = ({ rows }) => (!rows.length ? <Empty>Nothing recorded.</Empty> : (
    <ul className="divide-y divide-slate-100">{rows.map((r, i) => (<li key={i} className="flex items-center justify-between py-3"><div><div className="text-sm font-medium">{fd(r.d, true)}</div><div className="text-xs text-slate-500">{[r.method, r.reference, r.notes].filter(Boolean).join(' · ')}</div></div><div className="font-semibold text-navy">{inr(r.amount)}</div></li>))}</ul>));
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="text-xl font-semibold text-navy">Advances and payments</h1>
        <Link href={all ? '/me/money' : '/me/money?all=1'} className="text-sm text-brand">{all ? 'Current period only' : 'Show all periods'}</Link></div>
      <div className="card"><div className="mb-1 flex items-center justify-between"><h2 className="font-semibold text-navy">Advances taken</h2><b>{inr(sum(adv))}</b></div><List rows={adv} /></div>
      <div className="card"><div className="mb-1 flex items-center justify-between"><h2 className="font-semibold text-navy">Payments received</h2><b>{inr(sum(pay))}</b></div><List rows={pay} /></div>
    </div>
  );
}

export const dynamic = 'force-dynamic';
