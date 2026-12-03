import { createHash } from 'crypto';
export const token = () => createHash('sha256').update(process.env.SESSION_SECRET + ':' + process.env.ADMIN_PASSWORD).digest('hex');
export const cookieOpts = (days = 30) => ({ httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: days * 86400 });
