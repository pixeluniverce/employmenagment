import { cache } from 'react';
import { sql } from './db';
// Company profile lives in business_settings. The logo image itself is served by /api/logo (not loaded here).
export const getCompany = cache(async () => {
  const d = { name: 'Mahadev Cement Product', address: '', phone: '', email: '', gstin: '', footer: '', logoV: '' };
  try {
    const r = await sql`select key, value from business_settings where key in ('business_name','company_address','company_phone','company_email','company_gstin','company_footer','logo_v')`;
    const m = Object.fromEntries(r.map((x) => [x.key, x.value]));
    return { name: m.business_name || d.name, address: m.company_address || '', phone: m.company_phone || '', email: m.company_email || '', gstin: m.company_gstin || '', footer: m.company_footer || '', logoV: m.logo_v || '' };
  } catch { return d; }
});
