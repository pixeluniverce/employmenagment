import { ImageResponse } from 'next/og';
import { sql } from '@/lib/db';
export const dynamic = 'force-dynamic';
// Home-screen / favicon icon. Uses the admin-uploaded app icon; falls back to the company logo (with padding), then to the built-in icon.
export async function GET(req) {
  const u = new URL(req.url);
  const size = [32, 48, 180, 192, 512].includes(+u.searchParams.get('size')) ? +u.searchParams.get('size') : 192;
  const maskable = !!u.searchParams.get('m');
  const rows = await sql`select key, value from business_settings where key in ('app_icon','logo')`;
  const m = Object.fromEntries(rows.map((x) => [x.key, x.value]));
  const ok = (v) => /^data:image\/(png|jpeg);base64,/.test(v || '');
  const src = ok(m.app_icon) ? m.app_icon : ok(m.logo) ? m.logo : null;
  if (!src) return Response.redirect(new URL(`/icons/icon-${size <= 192 ? 192 : 512}.png`, req.url), 302);
  const pad = ok(m.app_icon) ? (maskable ? 0.1 : 0) : maskable ? 0.22 : 0.1;
  const inner = Math.round(size * (1 - 2 * pad));
  return new ImageResponse(
    (<div style={{ width: size, height: size, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ffffff' }}><img src={src} width={inner} height={inner} style={{ objectFit: 'contain' }} /></div>),
    { width: size, height: size, headers: { 'Cache-Control': 'public, max-age=86400' } }
  );
}
