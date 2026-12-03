import { createHmac, scryptSync, randomBytes, timingSafeEqual } from 'node:crypto';
const secret = () => (process.env.SESSION_SECRET || '') + ':emp';
// Employee session token: "id.pwVersion.expiry.signature". Needs SESSION_SECRET; without it nothing validates.
export function signEmp(id, pwv, days = 7) {
  if (!process.env.SESSION_SECRET) throw new Error('SESSION_SECRET is not set');
  const body = `${id}.${pwv}.${Date.now() + days * 864e5}`;
  return `${body}.${createHmac('sha256', secret()).update(body).digest('hex')}`;
}
export function readEmp(t) {
  if (!t || !process.env.SESSION_SECRET) return null;
  const p = String(t).split('.');
  if (p.length !== 4) return null;
  const good = createHmac('sha256', secret()).update(p.slice(0, 3).join('.')).digest('hex');
  const a = Buffer.from(p[3]), b = Buffer.from(good);
  if (a.length !== b.length || !timingSafeEqual(a, b) || +p[2] < Date.now()) return null;
  return { id: +p[0], pwv: +p[1] };
}
export function hashPw(pw) { const salt = randomBytes(16).toString('hex'); return `${salt}:${scryptSync(pw, salt, 64).toString('hex')}`; }
export function checkPw(pw, stored) {
  try { const [salt, h] = String(stored).split(':'); const a = Buffer.from(h, 'hex'), b = scryptSync(String(pw), salt, 64); return a.length === b.length && timingSafeEqual(a, b); } catch { return false; }
}
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const tempPw = (n = 6) => [...randomBytes(n)].map((x) => ALPHA[x % ALPHA.length]).join('');
