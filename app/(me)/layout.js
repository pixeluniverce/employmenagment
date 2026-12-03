import MeNav from '@/components/MeNav';
import { getCompany } from '@/lib/company';
import { getEmp } from '@/lib/me';
import { sql } from '@/lib/db';
export const dynamic = 'force-dynamic';
export default async function MeLayout({ children }) {
  const [c, me] = await Promise.all([getCompany(), getEmp()]);
  let pv = '';
  if (me) { try { const [r] = await sql`select v from employee_photos where employee_id=${me.id}`; pv = r?.v || ''; } catch {} }
  return (
    <>
      <MeNav company={c} user={me ? `${me.name} · ${me.code}` : ''} locked={!me || me.must_change} empId={me?.id} photoV={pv} />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-4 md:pb-10">{children}</main>
    </>
  );
}
