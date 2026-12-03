'use client';
import { useState } from 'react';
import { createLogin, toggleLogin } from '@/app/actions';
import { printSlips } from '@/components/slips';

export default function LoginBox({ emp, login, company }) {
  const [res, setRes] = useState(null), [busy, setBusy] = useState(false), [pw, setPw] = useState('');
  async function save() {
    setBusy(true);
    const fd = new FormData(); fd.set('id', emp.id); fd.set('password', pw);
    setRes(await createLogin(fd)); setBusy(false); setPw('');
  }
  return (
    <div className="card no-print mt-6">
      <h2 className="mb-1 font-semibold text-navy">Employee app login</h2>
      {login ? (
        <p className="mb-3 text-sm text-slate-600">Login ID: <b>{emp.code}</b> (or mobile number) · Status: <b className={login.active ? 'text-green-700' : 'text-red-600'}>{login.active ? 'Active' : 'Disabled'}</b>
          {login.last_login ? ` · Last login ${login.last_login.slice(0, 16).replace('T', ' ')} UTC` : ' · Never logged in'}{login.must_change ? ' · Has not set own password yet' : ''}</p>
      ) : (<p className="mb-3 text-sm text-slate-600">This employee cannot log in yet. Create a login so they can see their own work, attendance, advances and payments.</p>)}
      <div className="flex flex-wrap items-end gap-2">
        <div><label className="lbl">Password (leave empty to generate)</label><input value={pw} onChange={(e) => setPw(e.target.value)} className="inp max-w-[14rem]" placeholder="auto" /></div>
        <button type="button" className="btn" disabled={busy} onClick={save}>{login ? 'Reset password' : 'Create login'}</button>
        {login && <form action={toggleLogin}><input type="hidden" name="id" value={emp.id} /><button className="btn-o">{login.active ? 'Disable login' : 'Enable login'}</button></form>}
      </div>
      {res && !res.ok && <p className="mt-2 text-sm text-red-600">{res.msg}</p>}
      {res?.ok && res.rows[0] && (
        <div className="mt-3 rounded-xl border border-green-300 bg-green-50 p-3 text-sm">
          <div>Login ID: <b>{res.rows[0].code}</b></div>
          <div>Temporary password: <b className="text-lg tracking-widest">{res.rows[0].password}</b></div>
          <p className="mt-1 text-xs text-slate-600">Write it down or print it now. It cannot be shown again. The employee must choose a new password at first login.</p>
          <button type="button" className="btn-o mt-2" onClick={() => printSlips(res.rows, company)}>Print slip</button>
        </div>
      )}
    </div>
  );
}
