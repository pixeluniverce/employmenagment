import { notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import { updateAdvance } from '@/app/actions';
import TxnEdit from '@/components/TxnEdit';
export default async function Edit({ params }) {
  const [row] = await sql`select a.id, a.tx_date::text d, a.amount, a.method, a.reference, a.notes, e.name from employee_advances a join employees e on e.id=a.employee_id where a.id=${+params.id}`;
  if (!row) notFound();
  return <TxnEdit title="Edit Advance" row={row} action={updateAdvance} back="/advances" />;
}

export const dynamic = 'force-dynamic';
