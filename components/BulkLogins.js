'use client';
import { useState } from 'react';
import { createAllLogins } from '@/app/actions';
import { printSlips } from '@/components/slips';

export default function BulkLogins({ missing, company }) {
  const [res, setRes] = useState(null), [busy, setBusy] = useState(false);
  if (!missing && !res) return null;
  return (
    <div className="card no-print mb-4">
      <h2 className="font-semibold text-navy">Employee app logins</h2>
      <p className="mb-2 text-sm text-slate-600">{missing} active employee(s) do not have a login yet. Create them all at once, then print the slips and hand them out.</p>
      <button className="btn" disabled={busy || !missing} onClick={async () => { setBusy(true); setRes(await createAllLogins()); setBusy(false); }}>{busy ? 'Creating…' : `Create logins for ${missing} employee(s)`}</button>
      {res?.ok && res.rows.length > 0 && (
        <div className="mt-3">
          <div className="overflow-x-auto rounded-xl border border-green-300 bg-green-50"><table className="tbl"><thead><tr><th>Name</th><th>Login ID</th><th>Temporary password</th></tr></thead><tbody>
            {res.rows.map((r) => (<tr key={r.id}><td>{r.name}</td><td>{r.code}</td><td className="font-bold tracking-widest">{r.password}</td></tr>))}</tbody></table></div>
          <p className="mt-1 text-xs text-slate-600">Passwords are shown only now. Print them before leaving this page.</p>
          <button className="btn-o mt-2" onClick={() => printSlips(res.rows, company)}>Print login slips</button>
        </div>
      )}
    </div>
  );
}
