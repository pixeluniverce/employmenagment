// Employee photo, or a coloured circle with the first letter.
export default function Avatar({ id, v, name = '', size = 40, className = '' }) {
  const st = { width: size, height: size, fontSize: size * 0.42 };
  if (v) return <img src={`/api/employee-photo/${id}?v=${v}`} alt="" className={`shrink-0 rounded-full object-cover ${className}`} style={st} />;
  return <div className={`flex shrink-0 items-center justify-center rounded-full bg-brand/15 font-semibold text-brand ${className}`} style={st}>{(name.trim()[0] || '?').toUpperCase()}</div>;
}
