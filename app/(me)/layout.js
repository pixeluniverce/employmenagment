import MeNav from '@/components/MeNav';
import { getCompany } from '@/lib/company';
import { getEmp } from '@/lib/me';
export const dynamic = 'force-dynamic';
export default async function MeLayout({ children }) {
  const [c, me] = await Promise.all([getCompany(), getEmp()]);
  return (
    <>
      <MeNav company={c} user={me ? `${me.name} · ${me.code}` : ''} locked={!me || me.must_change} />
      <main className="mx-auto max-w-3xl px-4 pb-28 pt-4 md:pb-10">{children}</main>
    </>
  );
}
