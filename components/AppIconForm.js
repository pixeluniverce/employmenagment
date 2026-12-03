'use client';
import { useState } from 'react';
import { saveIcon } from '@/app/actions';
import { prepImage } from './imgutil';

export default function AppIconForm({ v, fallbackV }) {
  const [url, setUrl] = useState(''), [msg, setMsg] = useState(''), [rm, setRm] = useState(false);
  async function pick(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = await prepImage(f, { max: 512, square: true, type: 'png', limit: 850000 });
    if (r.err) { setMsg(r.err); setUrl(''); } else { setMsg(''); setUrl(r.url); setRm(false); }
  }
  const cur = v || fallbackV;
  const shown = url || (!rm && cur ? `/api/pwa-icon?size=192&v=${cur}` : '/icons/icon-192.png');
  return (
    <form action={saveIcon} className="card mb-6 max-w-3xl">
      <h2 className="font-semibold text-navy">App icon</h2>
      <p className="mb-3 text-xs text-slate-500">This is the icon people see on their phone or computer after installing the app, and in the browser tab. Use a square picture, at least 512 × 512.</p>
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex gap-3">
          <img src={shown} alt="" className="h-20 w-20 rounded-[22%] border border-slate-200 object-cover shadow" />
          <img src={shown} alt="" className="h-12 w-12 rounded-full border border-slate-200 object-cover shadow" />
        </div>
        <div className="space-y-2">
          <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} className="max-w-[16rem] text-xs" />
          <input type="hidden" name="icon" value={url} />
          {v && <label className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" name="remove_icon" checked={rm} onChange={(e) => { setRm(e.target.checked); if (e.target.checked) setUrl(''); }} /> Remove custom icon (use the company logo instead)</label>}
          {msg && <p className="text-sm text-red-600">{msg}</p>}
          <button className="btn" disabled={!url && !rm}>Save app icon</button>
        </div>
      </div>
      <p className="mt-3 text-[11px] text-slate-400">Phones that already installed the app keep the old icon. To see the new one, remove the app from the home screen and install it again.</p>
    </form>
  );
}
