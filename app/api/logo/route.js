import { sql } from '@/lib/db';
export const dynamic = 'force-dynamic';
export async function GET() {
  try {
    const [r] = await sql`select value from business_settings where key='logo'`;
    const m = r && /^data:(image\/(?:png|jpeg));base64,(.+)$/.exec(r.value);
    if (!m) return new Response('No logo', { status: 404 });
    return new Response(Buffer.from(m[2], 'base64'), { headers: { 'Content-Type': m[1], 'Cache-Control': 'public, max-age=86400' } });
  } catch { return new Response('Error', { status: 500 }); }
}
