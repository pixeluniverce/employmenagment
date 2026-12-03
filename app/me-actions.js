'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { sql } from '@/lib/db';
import { getEmp } from '@/lib/me';
import { cookieOpts } from '@/lib/auth';
import { signEmp, hashPw, checkPw } from '@/lib/crypto.mjs';

const s = (f, k) => String(f.get(k) ?? '').trim();
export async function changeMyPassword(f) {
  const me = await getEmp();
  if (!me) redirect('/login');
  const cur = s(f, 'current'), pw = s(f, 'password'), pw2 = s(f, 'password2');
  if (pw.length < 6) redirect('/me/password?e=short');
  if (pw !== pw2) redirect('/me/password?e=match');
  if (pw === cur) redirect('/me/password?e=same');
  const [l] = await sql`select password_hash from employee_logins where employee_id=${me.id}`;
  if (!l || !checkPw(cur, l.password_hash)) redirect('/me/password?e=cur');
  const [u] = await sql`update employee_logins set password_hash=${hashPw(pw)}, must_change=false, pw_version=pw_version+1 where employee_id=${me.id} returning pw_version`;
  cookies().set('esess', signEmp(me.id, u.pw_version), cookieOpts(7));
  redirect('/me?pw=1');
}
