import { requireEmployee } from '@/lib/me';
import { changeMyPassword } from '@/app/me-actions';
import PwField from '@/components/PwField';
const MSG = {
  short: 'New password must be at least 6 characters.',
  match: 'The two new passwords do not match.',
  same: 'Choose a password different from the current one.',
  cur: 'Current password is wrong. Type the password you use to log in right now. If you already chose your own password, use that one (the temporary password stops working after you change it). If you forgot it, ask the admin to reset it.',
};

export default async function Pw({ searchParams }) {
  const me = await requireEmployee(true);
  return (
    <form action={changeMyPassword} className="card mx-auto mt-4 max-w-md space-y-3">
      <h1 className="text-lg font-semibold text-navy">{me.must_change ? 'Choose your own password' : 'Change password'}</h1>
      {me.must_change
        ? <p className="text-sm text-slate-600">For your safety, please replace the temporary password the admin gave you. In the first box, type that temporary password.</p>
        : <p className="text-sm text-slate-600">In the first box, type your <b>current</b> password (the one you log in with now).</p>}
      {MSG[searchParams.e] && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{MSG[searchParams.e]}</p>}
      <PwField label={me.must_change ? 'Temporary password from admin' : 'Current password'} name="current" autoComplete="current-password" autoFocus />
      <PwField label="New password (6+ characters)" name="password" autoComplete="new-password" minLength={6} />
      <PwField label="Repeat new password" name="password2" autoComplete="new-password" minLength={6} />
      <button className="btn w-full">Save password</button>
      <p className="text-center text-xs text-slate-500">Forgot your password? Ask the admin to reset it.</p>
    </form>
  );
}

export const dynamic = 'force-dynamic';
