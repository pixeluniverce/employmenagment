import { ImageResponse } from 'next/og';
import { sql } from '@/lib/db';
export const dynamic = 'force-dynamic';
// Home-screen icon built from the uploaded company logo (white square, logo centered; extra padding when maskable).
export async function GET(req) {
  const u = new URL(req.url);
  const size = [180, 192, 512].includes(+u.searchParams.get('size')) ? +u.searchParams.get('size') : 192;
  const pad = u.searchParams.get('m') ? 0.22 : 0.1;
  const [r] = await sql`select value from business_settings where key='logo'`;
  if (!r || !/^data:image\/(png|jpeg);base64,/.test(r.value)) return Response.redirect(new URL(`/icons/icon-${size === 180 ? 192 : size}.png`, req.url), 302);
  const inner = Math.round(size * (1 - 2 * pad));
  return new ImageResponse(
    (<div style={{ width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff' }}><img src={r.value} width={inner} height={inner} style={{ objectFit: 'contain' }} /></div>),
    { width: size, height: size, headers: { 'Cache-Control': 'public, max-age=86400' } }
  );
}
