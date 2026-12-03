import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { sql } from './db';
import { readEmp } from './crypto.mjs';

// The employee id ALWAYS comes from the signed cookie (never from the URL), and the login row is re-checked in the database,
// so disabling a login or changing the password takes effect immediately.
export const getEmp = cache(async () => {
  const s = readEmp(cookies().get('esess')?.value);
  if (!s) return null;
  try {
    const [r] = await sql`select l.employee_id id, l.must_change, e.name, e.code, e.mobile, e.cycle_no
      from employee_logins l join employees e on e.id=l.employee_id
      where l.employee_id=${s.id} and l.active and e.active and l.pw_version=${s.pwv}`;
    return r || null;
  } catch { return null; }
});
export async function requireEmployee(allowChange = false) {
  const r = await getEmp();
  if (!r) redirect('/login');
  if (r.must_change && !allowChange) redirect('/me/password');
  return r;
}
