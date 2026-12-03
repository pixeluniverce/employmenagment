'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { logout } from '@/app/actions';
import InstallButton from './InstallButton';
import Logo from './Logo';

const links = [['/', 'Dashboard'], ['/employees', 'Employees'], ['/groups', 'Employee Groups'], ['/assign', 'Daily Groups & Attendance'], ['/items', 'Items & Rates'], ['/work', 'Daily Production'], ['/distribution', 'Earnings Distribution'], ['/advances', 'Advances'], ['/payments', 'Payments'], ['/reports', 'Reports & Settlement'], ['/settings', 'Settings'], ['/status', 'System status']];

export default function Nav({ company }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);
  const on = (h) => (h === '/' ? path === '/' : path.startsWith(h));
  return (
    <>
      <header className="no-print safe-top sticky top-0 z-30 bg-navy text-white shadow md:hidden">
        <div className="flex items-center justify-between px-4 py-2.5">
          <div className="flex min-w-0 items-center gap-2.5"><Logo c={company} size={34} /><div className="min-w-0 leading-tight"><div className="truncate text-sm font-semibold">{company.name}</div><div className="text-[11px] text-slate-400">Admin</div></div></div>
          <button aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="rounded-lg p-2 hover:bg-white/10">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg>
          </button>
        </div>
      </header>
      {open && <div className="no-print fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden" onClick={() => setOpen(false)} />}
      <aside className={`no-print safe-top safe-bottom fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-navy text-slate-200 shadow-2xl transition-transform duration-200 md:w-60 md:translate-x-0 md:shadow-none ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-3 px-4 py-4"><Logo c={company} size={42} /><div className="min-w-0 leading-tight"><div className="text-sm font-semibold text-white">{company.name}</div><div className="text-[11px] text-slate-400">Employee Management</div></div></div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 pb-3">
          {links.map(([h, l]) => (<Link key={h} href={h} className={`block rounded-lg px-3 py-2.5 text-sm transition ${on(h) ? 'bg-white/15 font-medium text-white' : 'hover:bg-white/10'}`}>{l}</Link>))}
        </nav>
        <div className="space-y-2 border-t border-white/10 p-3">
          <InstallButton className="btn-o w-full !bg-white/10 !text-white !border-white/20 hover:!bg-white/20" label="Install app" />
          <form action={logout}><button className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-slate-300 hover:bg-white/10">Sign out</button></form>
        </div>
      </aside>
    </>
  );
}
