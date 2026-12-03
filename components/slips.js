// Opens a clean printable page with one login slip per employee (shown only once, passwords are not stored in readable form).
export function printSlips(rows, company = '') {
  const url = window.location.origin;
  const esc = (x) => String(x).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const cards = rows.map((r) => `<div class="c"><b>${esc(company)}</b><div class="n">${esc(r.name)}</div>
    <div>App: ${esc(url)}</div><div>Login ID: <b>${esc(r.code)}</b></div><div>Temporary password: <b class="p">${esc(r.password)}</b></div>
    <div class="s">You will be asked to choose your own password at first login.</div></div>`).join('');
  const w = window.open('', '_blank');
  if (!w) return alert('Please allow pop-ups to print the slips.');
  w.document.write(`<html><head><title>Login slips</title><style>body{font-family:system-ui,sans-serif;margin:16px}.c{display:inline-block;width:46%;margin:6px;padding:12px;border:1px dashed #555;border-radius:8px;vertical-align:top;font-size:13px;line-height:1.6}
    .n{font-size:16px;font-weight:700;margin:4px 0}.p{font-size:18px;letter-spacing:2px}.s{font-size:11px;color:#555;margin-top:4px}@media print{.c{break-inside:avoid}}</style></head><body>${cards}</body></html>`);
  w.document.close(); w.focus(); setTimeout(() => w.print(), 300);
}
