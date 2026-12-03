import Link from 'next/link';
import { loginEmployee, login } from '@/app/actions';
import { getCompany } from '@/lib/company';
import Logo from '@/components/Logo';
import InstallButton from '@/components/InstallButton';
export const dynamic = 'force-dynamic';
const MSG = { 1: 'Wrong login ID or password. Please try again.', 2: 'Too many wrong attempts. Please wait 15 minutes and try again.', 3: 'Employee login is not set up yet. Please ask the admin.' };

export default async function Login({ searchParams }) {
  const c = await getCompany();
  const admin = searchParams.t === 'admin';
  const err = MSG[searchParams.e];
  const tab = (on) => `flex-1 rounded-lg py-2 text-center text-sm font-medium transition ${on ? 'bg-white text-navy shadow' : 'text-slate-500 hover:text-navy'}`;
  return (
    <div className="safe-top safe-bottom flex min-h-dvh items-center justify-center bg-gradient-to-br from-navy via-[#14305f] to-blue-700 p-4">
      <div className="w-full max-w-sm">
        <div className="mb-5 text-center text-white">
          <Logo c={c} size={72} className="mx-auto mb-3 shadow-lg" />
          <h1 className="text-xl font-bold">{c.name}</h1>
          <p className="text-sm text-blue-100/80">Employee Management System</p>
        </div>
        <div className="rounded-2xl bg-white p-5 shadow-2xl">
          <div className="mb-4 flex rounded-xl bg-slate-100 p-1">
            <Link href="/login" className={tab(!admin)}>Employee</Link>
            <Link href="/login?t=admin" className={tab(admin)}>Admin</Link>
          </div>
          {admin ? (
            <form action={login} className="space-y-3">
              <div><label className="lbl">Admin password</label><input name="password" type="password" className="inp" autoFocus required autoComplete="current-password" /></div>
              {err && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{err}</p>}
              <button className="btn w-full">Sign in as admin</button>
            </form>
          ) : (
            <form action={loginEmployee} className="space-y-3">
              <div><label className="lbl">Login ID or mobile number</label><input name="username" className="inp" autoFocus required autoCapitalize="none" autoComplete="username" placeholder="EMP005" /></div>
              <div><label className="lbl">Password</label><input name="password" type="password" className="inp" required autoComplete="current-password" /></div>
              {err && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{err}</p>}
              <button className="btn w-full">Sign in</button>
              <p className="text-center text-xs text-slate-500">Forgot your password? Ask the admin to reset it.</p>
            </form>
          )}
        </div>
        <div className="mt-4 flex justify-center"><InstallButton className="btn-o !bg-white/10 !text-white !border-white/30 hover:!bg-white/20" label="Install app on this device" /></div>
      </div>
    </div>
  );
}
