import './globals.css';
import PwaRegister from '@/components/PwaRegister';
import { getCompany } from '@/lib/company';
export const dynamic = 'force-dynamic';
export async function generateMetadata() {
  const c = await getCompany();
  return {
    title: { default: `${c.name} · Employee Management`, template: `%s · ${c.name}` },
    description: 'Employee production, attendance, earnings, advances and payments',
    applicationName: c.name,
    appleWebApp: { capable: true, title: c.name.length > 14 ? c.name.split(' ')[0] : c.name, statusBarStyle: 'black-translucent' },
    icons: { icon: '/icons/icon-192.png', apple: c.logoV ? `/api/pwa-icon?size=180&v=${c.logoV}` : '/icons/apple-touch-icon.png' },
    formatDetection: { telephone: false },
  };
}
export const viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#0f1f3d' };
export default function Root({ children }) {
  return (<html lang="en"><body>{children}<PwaRegister /></body></html>);
}
