import { getCompany } from '@/lib/company';
export const dynamic = 'force-dynamic';
export default async function manifest() {
  const c = await getCompany();
  const icon = (s, purpose) => ({
    src: c.logoV ? `/api/pwa-icon?size=${s}&v=${c.logoV}${purpose === 'maskable' ? '&m=1' : ''}` : purpose === 'maskable' ? '/icons/icon-maskable-512.png' : `/icons/icon-${s}.png`,
    sizes: `${s}x${s}`, type: 'image/png', purpose,
  });
  return {
    id: '/', name: `${c.name} Employee Management`, short_name: c.name.length > 14 ? c.name.split(' ')[0] : c.name,
    description: 'Employee production, attendance, earnings, advances and payments',
    start_url: '/', scope: '/', display: 'standalone', orientation: 'any',
    background_color: '#ffffff', theme_color: '#0f1f3d',
    icons: [icon(192, 'any'), icon(512, 'any'), icon(512, 'maskable')],
  };
}
