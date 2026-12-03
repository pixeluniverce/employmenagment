import Link from 'next/link';
import { Head } from '@/components/ui';
export default function TxnEdit({ title, row, action, back }) {
  return (
    <>
      <Head t={title}><Link href={back} className="btn-o">Back</Link></Head>
      <form action={action} className="card grid max-w-2xl gap-3 md:grid-cols-2">
        <input type="hidden" name="id" value={row.id} />
        <div className="md:col-span-2 text-sm text-slate-600">Employee: <b>{row.name}</b> <span className="text-xs">(to change the employee, delete this record and add a new one)</span></div>
        <div><label className="lbl">Date</label><input type="date" name="date" defaultValue={row.d} required className="inp" /></div>
        <div><label className="lbl">Amount (₹)</label><input type="number" name="amount" min="0.01" step="0.01" defaultValue={row.amount} required className="inp" /></div>
        <div><label className="lbl">Method</label><select name="method" defaultValue={row.method} className="inp"><option>Cash</option><option>UPI</option><option>Bank</option></select></div>
        <div><label className="lbl">Reference number</label><input name="reference" defaultValue={row.reference || ''} className="inp" /></div>
        <div className="md:col-span-2"><label className="lbl">Notes</label><input name="notes" defaultValue={row.notes || ''} className="inp" /></div>
        <div><button className="btn">Save changes</button></div>
      </form>
    </>
  );
}
