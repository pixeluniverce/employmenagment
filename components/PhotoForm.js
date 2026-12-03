'use client';
import { useState } from 'react';
import { savePhoto, removePhoto } from '@/app/actions';
import { prepImage } from './imgutil';
import Avatar from './Avatar';

export default function PhotoForm({ id, v, name }) {
  const [url, setUrl] = useState(''), [msg, setMsg] = useState('');
  async function pick(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = await prepImage(f, { max: 400, square: true, type: 'jpeg', limit: 400000 });
    if (r.err) { setMsg(r.err); setUrl(''); } else { setMsg(''); setUrl(r.url); }
  }
  return (
    <div className="card no-print mt-6">
      <h2 className="mb-3 font-semibold text-navy">Profile photo</h2>
      <div className="flex flex-wrap items-center gap-4">
        {url ? <img src={url} alt="" className="h-20 w-20 rounded-full object-cover" /> : <Avatar id={id} v={v} name={name} size={80} />}
        <div className="space-y-2">
          <form action={savePhoto} className="flex flex-wrap items-center gap-2">
            <input type="hidden" name="id" value={id} /><input type="hidden" name="photo" value={url} />
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick} className="max-w-[15rem] text-xs" />
            <button className="btn" disabled={!url}>Save photo</button>
          </form>
          {v && <form action={removePhoto}><input type="hidden" name="id" value={id} /><button className="text-sm text-red-600 hover:underline">Remove photo</button></form>}
          {msg && <p className="text-sm text-red-600">{msg}</p>}
          <p className="text-xs text-slate-500">The employee sees this photo in their own profile. It is cropped to a square automatically.</p>
        </div>
      </div>
    </div>
  );
}
