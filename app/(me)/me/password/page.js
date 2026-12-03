import { requireEmployee } from '@/lib/me';
import { changeMyPassword } from '@/app/me-actions';
const MSG = { short: 'New password must be at least 6 characters.', match: 'The two new passwords do not match.', same: 'Choose a password different from the current one.', cur: 'Current password is wrong.' };

export default async function Pw({ searchParams }) {
  const me = await requireEmployee(true);
  return (
    <form action={changeMyPassword} className="card mx-auto mt-4 max-w-md space-y-3">
      <h1 className="text-lg font-semibold text-navy">{me.must_change ? 'Choose your own password' : 'Change password'}</h1>
      {me.must_change && <p className="text-sm text-slate-600">For your safety, please replace the temporary password the admin gave you.</p>}
      {MSG[searchParams.e] && <p className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{MSG[searchParams.e]}</p>}
      <div><label className="lbl">Current / temporary password</label><input name="current" type="password" className="inp" required autoComplete="current-password" /></div>
      <div><label className="lbl">New password (6+ characters)</label><input name="password" type="password" className="inp" required minLength={6} autoComplete="new-password" /></div>
      <div><label className="lbl">Repeat new password</label><input name="password2" type="password" className="inp" required minLength={6} autoComplete="new-password" /></div>
      <button className="btn w-full">Save password</button>
    </form>
  );
}

export const dynamic = 'force-dynamic';
