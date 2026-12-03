import { NextResponse } from 'next/server';
const PUBLIC = ['/login', '/manifest.webmanifest', '/sw.js', '/offline.html', '/icons', '/api/logo', '/api/pwa-icon', '/favicon.ico'];
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
async function adminToken() {
  return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(process.env.SESSION_SECRET + ':' + process.env.ADMIN_PASSWORD)));
}
async function empOk(t) {
  if (!t || !process.env.SESSION_SECRET) return false;
  const p = t.split('.');
  if (p.length !== 4 || +p[2] < Date.now()) return false;
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(process.env.SESSION_SECRET + ':emp'), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(p.slice(0, 3).join('.')))) === p[3];
}
export async function middleware(req) {
  const p = req.nextUrl.pathname;
  if (PUBLIC.some((x) => p === x || p.startsWith(x + '/'))) return NextResponse.next();
  const isMe = p === '/me' || p.startsWith('/me/');
  if (req.cookies.get('sess')?.value === (await adminToken())) return isMe ? NextResponse.redirect(new URL('/', req.url)) : NextResponse.next();
  if (await empOk(req.cookies.get('esess')?.value)) return isMe || p.startsWith('/api/employee-photo/') ? NextResponse.next() : NextResponse.redirect(new URL('/me', req.url));
  return NextResponse.redirect(new URL('/login', req.url));
}
export const config = { matcher: ['/((?!_next/static|_next/image).*)'] };
