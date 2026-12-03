'use client';
import { useState } from 'react';
import { saveCompany } from '@/app/actions';

export default function CompanyForm({ c }) {
  const [logo, setLogo] = useState('');
  const [msg, setMsg] = useState('');
  const [rm, setRm] = useState(false);
  function onFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMsg('');
    if (!/^image\/(png|jpeg)$/.test(file.type)) return setMsg('Please choose a PNG or JPG image.');
    const rd = new FileReader();
    rd.onload = () => {
      const img = new Image();
      img.onload = () => {
        const sc = Math.min(1, 512 / Math.max(img.width, img.height)), cv = document.createElement('canvas');
        cv.width = Math.round(img.width * sc); cv.height = Math.round(img.height * sc);
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        let out = cv.toDataURL('image/png');
        if (out.length > 700000) out = cv.toDataURL('image/jpeg', 0.85);
        if (out.length > 780000) return setMsg('Image is too large. Please use a smaller image.');
        setLogo(out); setRm(false);
      };
      img.onerror = () => setMsg('Could not read this image.');
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  }
  const shown = logo || (!rm && c.logoV ? `/api/logo?v=${c.logoV}` : '');
  return (
    <form action={saveCompany} className="card mb-6 grid max-w-3xl gap-4 md:grid-cols-3">
      <div className="md:col-span-3"><h2 className="font-semibold text-navy">Company details and logo</h2><p className="text-xs text-slate-500">Shown on the login page, menu, printed reports and receipts, and used as the app icon.</p></div>
      <div className="md:row-span-3">
        <label className="lbl">Company logo</label>
        <div className="flex h-36 w-full items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50">
          {shown ? <img src={shown} alt="Logo" className="max-h-32 max-w-full object-contain" /> : <span className="text-xs text-slate-400">No logo yet</span>}
        </div>
        <input type="file" accept="image/png,image/jpeg" onChange={onFile} className="mt-2 block w-full text-xs" />
        <input type="hidden" name="logo" value={logo} />
        {c.logoV && <label className="mt-2 flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" name="remove_logo" checked={rm} onChange={(e) => { setRm(e.target.checked); if (e.target.checked) setLogo(''); }} /> Remove logo</label>}
        {msg && <p className="mt-1 text-xs text-red-600">{msg}</p>}
        <p className="mt-1 text-[11px] text-slate-400">PNG or JPG. A square or transparent PNG looks best. It is resized automatically.</p>
      </div>
      <div className="md:col-span-2"><label className="lbl">Company name</label><input name="business_name" defaultValue={c.name} required className="inp" /></div>
      <div className="md:col-span-2"><label className="lbl">Address</label><input name="company_address" defaultValue={c.address} className="inp" /></div>
      <div><label className="lbl">Phone</label><input name="company_phone" defaultValue={c.phone} className="inp" inputMode="tel" /></div>
      <div><label className="lbl">Email</label><input name="company_email" defaultValue={c.email} className="inp" inputMode="email" /></div>
      <div><label className="lbl">GSTIN (optional)</label><input name="company_gstin" defaultValue={c.gstin} className="inp" /></div>
      <div className="md:col-span-2"><label className="lbl">Footer note for receipts (optional)</label><input name="company_footer" defaultValue={c.footer} className="inp" /></div>
      <div className="md:col-span-3"><button className="btn">Save company details</button></div>
    </form>
  );
}
