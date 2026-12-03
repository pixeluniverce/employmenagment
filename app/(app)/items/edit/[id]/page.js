import Link from 'next/link';
import { notFound } from 'next/navigation';
import { sql } from '@/lib/db';
import { updateItemFull } from '@/app/actions';
import { Head } from '@/components/ui';

export default async function EditItem({ params, searchParams }) {
  const [i] = await sql`select * from items where id=${+params.id}`;
  if (!i) notFound();
  return (
    <>
      <Head t={`Edit item ${i.code}`}><Link href="/items" className="btn-o">Back</Link></Head>
      {searchParams.err && <p className="mb-3 max-w-2xl rounded-xl border border-red-300 bg-red-50 p-3 text-sm text-red-700">That item code is already used by another item. Choose a different code.</p>}
      <form action={updateItemFull} className="card grid max-w-2xl gap-3 md:grid-cols-2">
        <input type="hidden" name="id" value={i.id} />
        <div><label className="lbl">Item code</label><input name="code" defaultValue={i.code} required className="inp" /></div>
        <div><label className="lbl">Rate per piece (₹)</label><input name="rate" type="number" step="0.01" min="0" defaultValue={i.rate} required className="inp" /></div>
        <div><label className="lbl">Name</label><input name="name" defaultValue={i.name} required className="inp" /></div>
        <div><label className="lbl">Unit</label><input name="unit" defaultValue={i.unit} className="inp" /></div>
        <div className="md:col-span-2"><label className="lbl">Description</label><input name="description" defaultValue={i.description || ''} className="inp" /></div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={i.active} /> Active (can be used in production)</label>
        <div className="md:col-span-2"><button className="btn">Save changes</button><p className="mt-2 text-xs text-slate-500">A new rate applies only to production entered from now on. Saved production keeps its old rate.</p></div>
      </form>
    </>
  );
}

export const dynamic = 'force-dynamic';
