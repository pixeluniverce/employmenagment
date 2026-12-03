import { cookies } from 'next/headers';
import { sql } from '@/lib/db';
import { token } from '@/lib/auth';
import { readEmp } from '@/lib/crypto.mjs';
export const dynamic = 'force-dynamic';
// Admin may see any employee photo; an employee may see only their own.
export async function GET(req, { params }) {
  const id = +params.id;
  const admin = cookies().get('sess')?.value === token();
  const emp = readEmp(cookies().get('esess')?.value);
  if (!admin && !(emp && emp.id === id)) return new Response('Forbidden', { status: 403 });
  try {
    const [r] = await sql`select photo from employee_photos where employee_id=${id}`;
    const m = r && /^data:(image\/(?:png|jpeg));base64,(.+)$/.exec(r.photo);
    if (!m) return new Response('No photo', { status: 404 });
    return new Response(Buffer.from(m[2], 'base64'), { headers: { 'Content-Type': m[1], 'Cache-Control': 'private, max-age=86400' } });
  } catch { return new Response('Error', { status: 500 }); }
}
