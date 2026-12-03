import Nav from '@/components/Nav';
import { getCompany } from '@/lib/company';
export default async function AppLayout({ children }) {
  const c = await getCompany();
  return (
    <>
      <Nav company={c} />
      <div className="md:pl-60 print:pl-0"><main className="mx-auto max-w-7xl p-4 pb-24 md:p-8">{children}</main></div>
    </>
  );
}
