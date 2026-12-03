// Company logo, or a navy badge with the first letter when no logo is uploaded.
export default function Logo({ c, size = 36, className = '' }) {
  if (c.logoV) return <img src={`/api/logo?v=${c.logoV}`} alt="" width={size} height={size} className={`shrink-0 rounded-lg bg-white object-contain ${className}`} style={{ width: size, height: size }} />;
  return <div className={`flex shrink-0 items-center justify-center rounded-lg bg-brand font-bold text-white ${className}`} style={{ width: size, height: size, fontSize: size * 0.5 }}>{(c.name || 'M')[0]}</div>;
}
