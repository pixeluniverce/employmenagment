import { cache } from 'react';
import { sql } from './db';
// Company profile + look & feel live in business_settings. Images are served by /api/logo and /api/pwa-icon (not loaded here).
export const getCompany = cache(async () => {
  const d = { name: 'Mahadev Cement Product', address: '', phone: '', email: '', gstin: '', footer: '', logoV: '', iconV: '', theme: 'navy' };
  try {
    const r = await sql`select key, value from business_settings where key in ('business_name','company_address','company_phone','company_email','company_gstin','company_footer','logo_v','app_icon_v','theme')`;
    const m = Object.fromEntries(r.map((x) => [x.key, x.value]));
    return { name: m.business_name || d.name, address: m.company_address || '', phone: m.company_phone || '', email: m.company_email || '', gstin: m.company_gstin || '', footer: m.company_footer || '', logoV: m.logo_v || '', iconV: m.app_icon_v || '', theme: m.theme || 'navy' };
  } catch { return d; }
});
