import './globals.css';
import PwaRegister from '@/components/PwaRegister';
import { getCompany } from '@/lib/company';
import { themeCss, themeHex } from '@/lib/theme';
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const c = await getCompany();
  const v = c.iconV || c.logoV;
  const ic = (s) => (v ? `/api/pwa-icon?size=${s}&v=${v}` : null);
  return {
    title: { default: `${c.name} · Employee Management`, template: `%s · ${c.name}` },
    description: 'Employee production, attendance, earnings, advances and payments',
    applicationName: c.name,
    appleWebApp: { capable: true, title: c.name.length > 14 ? c.name.split(' ')[0] : c.name, statusBarStyle: 'black-translucent' },
    icons: { icon: [{ url: ic(32) || '/icons/icon-192.png', sizes: ic(32) ? '32x32' : '192x192', type: 'image/png' }], shortcut: ic(48) || '/icons/icon-192.png', apple: ic(180) || '/icons/apple-touch-icon.png' },
    formatDetection: { telephone: false },
  };
}
export async function generateViewport() {
  const c = await getCompany();
  return { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: themeHex(c.theme) };
}
export default async function Root({ children }) {
  const c = await getCompany();
  return (
    <html lang="en">
      <head><style dangerouslySetInnerHTML={{ __html: themeCss(c.theme) }} /></head>
      <body>{children}<PwaRegister /></body>
    </html>
  );
}
