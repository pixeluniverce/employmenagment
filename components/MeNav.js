'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/actions';
import InstallButton from './InstallButton';
import Logo from './Logo';
import Avatar from './Avatar';

const I = {
  home: <path d="M3 11l9-8 9 8M5 10v10h14V10" />,
  work: <path d="M3 7h18v13H3zM8 7V4h8v3M3 13h18" />,
  cal: <path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4" />,
  money: <path d="M3 7h18v12H3zM3 11h18M16 15h2" />,
  doc: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h6M9 17h6" />,
};
const tabs = [['/me', 'Home', 'home'], ['/me/work', 'My Work', 'work'], ['/me/attendance', 'Attendance', 'cal'], ['/me/money', 'Money', 'money'], ['/me/statements', 'Statements', 'doc']];
const Icon = ({ n }) => <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{I[n]}</svg>;

export default function MeNav({ company, user, locked, empId, photoV }) {
  const path = usePathname();
  const on = (h) => (h === '/me' ? path === '/me' : path.startsWith(h));
  return (
    <>
      <header className="no-print safe-top sticky top-0 z-30 bg-navy text-white shadow">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2 px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5"><Logo c={company} size={34} /><div className="min-w-0 leading-tight"><div className="truncate text-sm font-semibold">{company.name}</div><div className="truncate text-[11px] text-slate-300">{user}</div></div></div>
          <div className="flex items-center gap-2">
            {!locked && <Link href="/me/profile" aria-label="My profile" className="shrink-0"><Avatar id={empId} v={photoV} name={user} size={34} className="ring-2 ring-white/30 !bg-white/20 !text-white" /></Link>}
            <InstallButton className="btn-o !min-h-[36px] !px-3 !py-1 !bg-white/10 !text-white !border-white/25" label="Install" />
            <form action={logout}><button className="rounded-lg px-3 py-1.5 text-sm text-slate-200 hover:bg-white/10">Logout</button></form>
          </div>
        </div>
        {!locked && (
          <nav className="mx-auto hidden max-w-3xl gap-1 px-3 md:flex">
            {tabs.map(([h, l]) => (<Link key={h} href={h} className={`rounded-t-lg px-4 py-2 text-sm ${on(h) ? 'bg-slate-50 font-semibold text-navy' : 'text-slate-300 hover:text-white'}`}>{l}</Link>))}
          </nav>
        )}
      </header>
      {!locked && (
        <nav className="no-print safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur md:hidden">
          <div className="mx-auto grid max-w-3xl grid-cols-5">
            {tabs.map(([h, l, i]) => (
              <Link key={h} href={h} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] ${on(h) ? 'font-semibold text-brand' : 'text-slate-500'}`}><Icon n={i} />{l}</Link>
            ))}
          </div>
        </nav>
      )}
    </>
  );
}
