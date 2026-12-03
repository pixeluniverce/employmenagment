import { notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import { updatePayment } from '@/app/actions';
import TxnEdit from '@/components/TxnEdit';
export default async function Edit({ params }) {
  const [row] = await sql`select a.id, a.tx_date::text d, a.amount, a.method, a.reference, a.notes, e.name from employee_payments a join employees e on e.id=a.employee_id where a.id=${+params.id}`;
  if (!row) notFound();
  return <TxnEdit title="Edit Payment" row={row} action={updatePayment} back="/payments" />;
}

export const dynamic = 'force-dynamic';
