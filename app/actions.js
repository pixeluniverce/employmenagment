'use server';
import { sql, today } from '@/lib/db';
import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { token, cookieOpts } from '@/lib/auth';
import { signEmp, hashPw, checkPw, tempPw } from '@/lib/crypto.mjs';
import { THEMES } from '@/lib/theme';
import { balances } from '@/lib/data';
import { loadGroup } from '@/lib/engine';
import { fromPaise } from '@/lib/split.mjs';

const ok = () => { if (cookies().get('sess')?.value !== token()) throw new Error('Unauthorized'); };
const done = () => revalidatePath('/', 'layout');
const s = (f, k) => String(f.get(k) ?? '').trim();
const n = (f, k) => Number(f.get(k) || 0);
const ST = ['Present', 'Half Day', 'Absent', 'Leave'];
const audit = (a, d) => sql`insert into audit_logs(action,detail) values(${a},${d})`;

const ipOf = () => (headers().get('x-forwarded-for') || '').split(',')[0].trim();
// Rate limit: 5 wrong passwords per login id in 15 minutes. If the table is missing (update.sql not run) the limit is skipped, never blocking the admin.
async function blocked(id) { try { const [r] = await sql`select count(*)::int n from login_attempts where username=${id} and created_at>now()-interval '15 minutes'`; return r.n >= 5; } catch { return false; } }
async function failed(id) { try { await sql`delete from login_attempts where created_at<now()-interval '1 day'`; await sql`insert into login_attempts(username,ip) values(${id},${ipOf()})`; } catch {} }
async function cleared(id) { try { await sql`delete from login_attempts where username=${id}`; } catch {} }

export async function login(f) { // admin
  const id = '__admin__';
  if (await blocked(id)) redirect('/login?t=admin&e=2');
  if (process.env.ADMIN_PASSWORD && process.env.SESSION_SECRET && s(f, 'password') === process.env.ADMIN_PASSWORD) {
    await cleared(id);
    cookies().set('sess', token(), cookieOpts(30));
    cookies().delete('esess');
    redirect('/');
  }
  await failed(id);
  redirect('/login?t=admin&e=1');
}
export async function loginEmployee(f) {
  const id = s(f, 'username').toLowerCase(), pw = String(f.get('password') ?? '').trim();
  if (!id || !pw || !process.env.SESSION_SECRET) redirect('/login?e=1');
  if (await blocked(id)) redirect('/login?e=2');
  let u;
  try {
    [u] = await sql`select l.employee_id, l.password_hash, l.pw_version, l.active, e.active eactive from employee_logins l join employees e on e.id=l.employee_id
      where lower(l.username)=${id} or e.mobile=${id} order by (lower(l.username)=${id}) desc limit 1`;
  } catch { redirect('/login?e=3'); }
  const good = checkPw(pw, u ? u.password_hash : 'x:y') && u && u.active && u.eactive;
  if (!good) { await failed(id); redirect('/login?e=1'); }
  await cleared(id);
  await sql`update employee_logins set last_login=now() where employee_id=${u.employee_id}`;
  cookies().set('esess', signEmp(u.employee_id, u.pw_version), cookieOpts(7));
  cookies().delete('sess');
  redirect('/me');
}
export async function logout() { cookies().delete('sess'); cookies().delete('esess'); redirect('/login'); }

// ---------- employees & permanent groups ----------
export async function addEmployee(f) {
  ok();
  await sql`insert into employees(name,mobile,address,joining_date,notes,opening_balance,perm_group_id)
    values(${s(f,'name')},${s(f,'mobile')},${s(f,'address')},${s(f,'joining_date') || null},${s(f,'notes')},${n(f,'opening_balance')},${n(f,'perm_group_id') || null})`;
  done();
}
export async function updateEmployee(f) {
  ok();
  await sql`update employees set joining_date=coalesce(${s(f,'joining_date') || null}::date, joining_date), name=${s(f,'name')}, mobile=${s(f,'mobile')}, address=${s(f,'address')}, notes=${s(f,'notes')},
    active=${f.get('active') === 'on'}, opening_balance=${n(f,'opening_balance')}, perm_group_id=${n(f,'perm_group_id') || null} where id=${n(f,'id')}`;
  done();
}
// Employees with any history are archived (made inactive), never deleted.
export async function deleteEmployee(f) {
  ok();
  const id = n(f, 'id');
  const [h] = await sql`select (exists(select 1 from daily_group_members where employee_id=${id}) or exists(select 1 from employee_daily_distributions where employee_id=${id})
    or exists(select 1 from employee_advances where employee_id=${id}) or exists(select 1 from employee_payments where employee_id=${id})) as has`;
  if (h.has) await sql`update employees set active=false where id=${id}`; else await sql`delete from employees where id=${id}`;
  await audit('employee_remove', `id ${id} ${h.has ? 'archived' : 'deleted'}`);
  done(); redirect('/employees');
}
export async function addGroup(f) { ok(); await sql`insert into employee_groups(name,description) values(${s(f,'name')},${s(f,'description')}) on conflict (name) do nothing`; done(); }
export async function updateGroup(f) { ok(); await sql`update employee_groups set name=${s(f,'name')}, description=${s(f,'description')} where id=${n(f,'id')}`; done(); }
export async function toggleGroup(f) { ok(); await sql`update employee_groups set active = not active where id=${n(f,'id')}`; done(); }

// ---------- items ----------
export async function addItem(f) {
  ok();
  const r = await sql`insert into items(code,name,description,unit,rate) values(${s(f,'code').toUpperCase()},${s(f,'name')},${s(f,'description')},${s(f,'unit') || 'pcs'},${n(f,'rate')}) on conflict (code) do nothing returning id, rate`;
  if (r[0]) await sql`insert into item_rate_history(item_id,rate) values(${r[0].id},${r[0].rate})`;
  done();
}
export async function importItems(f) {
  ok();
  for (const line of s(f, 'lines').split('\n')) {
    const [code, name, rate] = line.split(',').map((x) => x.trim());
    if (!code || !name || isNaN(+rate)) continue;
    const r = await sql`insert into items(code,name,rate) values(${code.toUpperCase()},${name},${+rate}) on conflict (code) do nothing returning id, rate`;
    if (r[0]) await sql`insert into item_rate_history(item_id,rate) values(${r[0].id},${r[0].rate})`;
  }
  done();
}
export async function updateItem(f) {
  ok();
  const id = n(f, 'id'), rate = n(f, 'rate');
  const cur = await sql`select rate from items where id=${id}`;
  await sql`update items set name=${s(f,'name')}, rate=${rate} where id=${id}`;
  if (cur[0] && +cur[0].rate !== rate) await sql`insert into item_rate_history(item_id,rate) values(${id},${rate})`;
  done();
}
export async function toggleItem(f) { ok(); await sql`update items set active = not active where id=${n(f,'id')}`; done(); }

// ---------- daily groups & attendance ----------
export async function createDailyGroup(f) {
  ok();
  const date = s(f, 'date'), name = s(f, 'name'), pg = n(f, 'perm_group_id') || null, tmp = f.get('temp') === 'on';
  if (!date || !name) return;
  const r = await sql`insert into daily_groups(work_date,name,perm_group_id,is_temporary) values(${date}::date,${name},${pg},${tmp}) on conflict (work_date,name) do nothing returning id`;
  if (r[0] && pg) await sql`insert into daily_group_members(daily_group_id,employee_id,work_date,status)
    select ${r[0].id}::int, e.id, ${date}::date, 'Present' from employees e where e.active and e.perm_group_id=${pg} on conflict (work_date,employee_id) do nothing`;
  done();
}
export async function deleteDailyGroup(f) {
  ok();
  await sql`delete from daily_groups where id=${n(f,'id')} and not finalized`;
  done();
}
export async function copyPrevious(f) {
  ok();
  const date = s(f, 'date');
  await sql.transaction((t) => [
    t`insert into daily_groups(work_date,name,perm_group_id,is_temporary)
      select ${date}::date, g.name, g.perm_group_id, g.is_temporary from daily_groups g
      where g.work_date=(select max(work_date) from daily_groups where work_date<${date}::date) on conflict (work_date,name) do nothing`,
    t`insert into daily_group_members(daily_group_id,employee_id,work_date,status)
      select ng.id, m.employee_id, ${date}::date, 'Present' from daily_groups og
      join daily_group_members m on m.daily_group_id=og.id
      join daily_groups ng on ng.name=og.name and ng.work_date=${date}::date and not ng.finalized
      join employees e on e.id=m.employee_id and e.active
      where og.work_date=(select max(work_date) from daily_groups where work_date<${date}::date)
      on conflict (work_date,employee_id) do nothing`,
  ]);
  done();
}
// One employee can be in only ONE group per date (database unique constraint). Finalized groups are locked.
export async function saveAssign(f) {
  ok();
  const date = s(f, 'date');
  const emps = (await sql`select id from employees where active`).filter((e) => f.has('g_' + e.id));
  if (!emps.length) return;
  await sql.transaction((t) => emps.map(({ id }) => {
    const g = n(f, 'g_' + id), st = ST.includes(s(f, 's_' + id)) ? s(f, 's_' + id) : 'Present';
    if (!g) return t`delete from daily_group_members m using daily_groups d where m.employee_id=${id} and m.work_date=${date}::date and d.id=m.daily_group_id and not d.finalized`;
    return t`insert into daily_group_members(daily_group_id,employee_id,work_date,status)
      select d.id, ${id}::int, ${date}::date, ${st}::text from daily_groups d where d.id=${g} and not d.finalized and d.work_date=${date}::date
      on conflict (work_date,employee_id) do update set daily_group_id=excluded.daily_group_id, status=excluded.status
      where not exists (select 1 from daily_groups x where x.id=daily_group_members.daily_group_id and x.finalized)`;
  }));
  done();
}

// ---------- production (rates read from DB and frozen into each line) ----------
export async function saveWork(f) {
  ok();
  const gid = n(f, 'daily_group_id');
  let rows = [];
  try { rows = JSON.parse(s(f, 'rows')); } catch {}
  rows = rows.filter((r) => r.item_id && +r.qty > 0);
  if (!gid || !rows.length) return { ok: false, msg: 'Select a group and add at least one item with a quantity.' };
  const r = await sql`with b as (insert into production_batches(daily_group_id,notes)
      select ${gid}::int, ${s(f,'notes')}::text where exists (select 1 from daily_groups where id=${gid} and not finalized) returning id)
    insert into production_batch_items(batch_id,item_id,qty,rate,amount)
    select b.id, i.id, r.qty, i.rate, round(r.qty*i.rate,2)
    from b cross join jsonb_to_recordset(${JSON.stringify(rows)}::jsonb) as r(item_id int, qty numeric)
    join items i on i.id=r.item_id returning id`;
  if (!r.length) return { ok: false, msg: 'Group not found or already finalized.' };
  done();
  return { ok: true, msg: 'Production saved.' };
}
export async function deleteBatch(f) {
  ok();
  const id = n(f, 'id');
  await sql`delete from production_batches b using daily_groups d where b.id=${id} and d.id=b.daily_group_id and not d.finalized`;
  await audit('batch_delete', `batch ${id}`);
  done();
}

// ---------- distribution: finalize / reopen ----------
async function doFinalize(id) {
  const L = await loadGroup(id);
  if (!L.g || L.g.finalized) return;
  const poolStr = fromPaise(L.poolPaise);
  await sql.transaction((t) => [
    ...L.split.rows.map((x) => t`insert into employee_daily_distributions(daily_group_id,employee_id,work_date,pool,status,weight,share,cycle)
      select ${id}::int, ${x.employee_id}::int, ${L.g.d}::date, ${poolStr}::numeric, ${x.status}::text, ${x.weight}::numeric, ${fromPaise(x.paise)}::numeric, e.cycle_no
      from employees e where e.id=${x.employee_id}`),
    t`update daily_groups set finalized=true, finalized_at=now(), pool=${poolStr}, undistributed=${fromPaise(L.split.undistributed)} where id=${id} and not finalized`,
    t`insert into audit_logs(action,detail) values('finalize',${`group ${L.g.name} ${L.g.d} pool ${poolStr} undistributed ${fromPaise(L.split.undistributed)}`})`,
  ]);
}
export async function finalizeGroup(f) { ok(); await doFinalize(n(f, 'id')); done(); }
export async function finalizeDate(f) {
  ok();
  const ids = await sql`select id from daily_groups where work_date=${s(f,'date')}::date and not finalized order by id`;
  for (const { id } of ids) await doFinalize(id);
  done();
}
// Admin edit of a saved production batch (only while its group is not finalized). Unchanged items keep their saved rate.
export async function updateBatch(f) {
  ok();
  const id = n(f, 'id');
  let rows = [];
  try { rows = JSON.parse(s(f, 'rows')); } catch {}
  rows = rows.filter((r) => r.item_id && +r.qty > 0);
  if (!id || !rows.length) return { ok: false, msg: 'Add at least one item with a quantity.' };
  const r = await sql`with chk as (select b.id from production_batches b join daily_groups g on g.id=b.daily_group_id where b.id=${id} and not g.finalized),
      old as (select distinct on (item_id) item_id, rate from production_batch_items where batch_id=${id}),
      del as (delete from production_batch_items where batch_id in (select id from chk) returning 1),
      upd as (update production_batches set notes=${s(f,'notes')} where id in (select id from chk) returning id)
    insert into production_batch_items(batch_id,item_id,qty,rate,amount)
    select chk.id, r.item_id, r.qty, coalesce(o.rate,i.rate), round(r.qty*coalesce(o.rate,i.rate),2)
    from chk cross join jsonb_to_recordset(${JSON.stringify(rows)}::jsonb) as r(item_id int, qty numeric)
    join items i on i.id=r.item_id left join old o on o.item_id=r.item_id returning id`;
  if (!r.length) return { ok: false, msg: 'This group is finalized and locked. Reopen it on Earnings Distribution first.' };
  await audit('batch_edit', `batch ${id} edited`);
  done();
  return { ok: true, msg: 'Production updated.' };
}
// Close the employee's current period: record remaining balance as a final payment, save a history row, start next period at 0.
export async function closeCycle(f) {
  ok();
  const id = n(f, 'id');
  const [b] = await balances(id);
  if (!b) return;
  if (b.balance < 0) redirect(`/employees/${id}?err=` + encodeURIComponent('This employee has taken more advances than earned (negative balance). Recover or settle that before closing the period.'));
  const fin = b.balance, finStr = fin.toFixed(2), d = today();
  await sql.transaction((t) => [
    ...(fin > 0 ? [t`insert into employee_payments(employee_id,tx_date,amount,method,reference,notes,cycle) values(${id},${d}::date,${finStr},'Cash','Settlement',${`Final settlement, period ${b.cycle_no} closed`},${b.cycle_no})`] : []),
    t`insert into employee_cycles(employee_id,cycle_no,closed_on,earned,advances,paid,final_payment) values(${id},${b.cycle_no},${d}::date,${b.earned.toFixed(2)},${b.adv.toFixed(2)},${(b.paid + fin).toFixed(2)},${finStr})`,
    t`update employees set cycle_no = cycle_no + 1 where id=${id}`,
    t`insert into audit_logs(action,detail) values('close_period',${`employee ${id} period ${b.cycle_no} closed, final payment ${finStr}`})`,
  ]);
  done();
  redirect(`/employees/${id}`);
}

export async function reopenGroup(f) {
  ok();
  const id = n(f, 'id');
  await sql.transaction((t) => [
    t`delete from employee_daily_distributions where daily_group_id=${id}`,
    t`update daily_groups set finalized=false, finalized_at=null, pool=null, undistributed=0 where id=${id}`,
    t`insert into audit_logs(action,detail) values('reopen',${`daily group ${id} reopened by admin`})`,
  ]);
  done();
}

// ---------- advances & payments ----------
export async function addAdvance(f) {
  ok();
  if (n(f, 'amount') <= 0) return;
  await sql`insert into employee_advances(employee_id,tx_date,amount,method,reference,notes,cycle)
    select e.id, ${s(f,'date')}::date, ${n(f,'amount')}::numeric, ${s(f,'method')}::text, ${s(f,'reference')}::text, ${s(f,'notes')}::text, e.cycle_no from employees e where e.id=${n(f,'employee_id')}`;
  done();
}
export async function deleteAdvance(f) { ok(); const id = n(f, 'id'); await sql`delete from employee_advances where id=${id}`; await audit('advance_delete', `id ${id}`); done(); }
export async function addPayment(f) {
  ok();
  const emp = n(f, 'employee_id'), amt = n(f, 'amount');
  if (amt <= 0) return;
  const [b] = await balances(emp);
  if (b && amt > b.balance && f.get('allow_over') !== 'on')
    redirect('/payments?err=' + encodeURIComponent(`Payment ₹${amt} is more than the pending balance ₹${b.balance.toFixed(2)}. Tick "Allow overpayment" to confirm.`));
  await sql`insert into employee_payments(employee_id,tx_date,amount,method,reference,notes,cycle)
    select e.id, ${s(f,'date')}::date, ${amt}::numeric, ${s(f,'method')}::text, ${s(f,'reference')}::text, ${s(f,'notes')}::text, e.cycle_no from employees e where e.id=${emp}`;
  done();
}
export async function deletePayment(f) { ok(); const id = n(f, 'id'); await sql`delete from employee_payments where id=${id}`; await audit('payment_delete', `id ${id}`); done(); }

// ---------- settings (affect only FUTURE finalizations) ----------
export async function saveSettings(f) {
  ok();
  const kv = [['weight_present', String(n(f, 'weight_present') || 1)], ['weight_half', String(n(f, 'weight_half'))]];
  await sql.transaction((t) => kv.map(([k, v]) => t`insert into business_settings(key,value) values(${k},${v}) on conflict (key) do update set value=excluded.value`));
  done();
}

// ---------- employee app logins (admin only) ----------
const slip = (e, pw) => ({ id: e.id, name: e.name, code: e.code, username: e.code.toLowerCase(), password: pw });
export async function createLogin(f) { // create OR reset
  ok();
  const [e] = await sql`select id, code, name from employees where id=${n(f, 'id')}`;
  if (!e) return { ok: false, msg: 'Employee not found.' };
  const pw = s(f, 'password') || tempPw();
  if (pw.length < 4) return { ok: false, msg: 'Password must be at least 4 characters.' };
  await sql`insert into employee_logins(employee_id,username,password_hash,must_change) values(${e.id},${e.code.toLowerCase()},${hashPw(pw)},true)
    on conflict (employee_id) do update set password_hash=excluded.password_hash, must_change=true, active=true, pw_version=employee_logins.pw_version+1`;
  await audit('login_set', `employee ${e.code}`);
  done();
  return { ok: true, rows: [slip(e, pw)] };
}
export async function toggleLogin(f) {
  ok();
  await sql`update employee_logins set active = not active, pw_version = pw_version + 1 where employee_id=${n(f, 'id')}`;
  await audit('login_toggle', `employee id ${n(f, 'id')}`);
  done();
}
export async function createAllLogins() {
  ok();
  const emps = await sql`select e.id, e.code, e.name from employees e where e.active and not exists (select 1 from employee_logins l where l.employee_id=e.id) order by e.id`;
  if (!emps.length) return { ok: true, rows: [] };
  const rows = emps.map((e) => slip(e, tempPw()));
  await sql.transaction((t) => rows.map((r) => t`insert into employee_logins(employee_id,username,password_hash,must_change) values(${r.id},${r.username},${hashPw(r.password)},true) on conflict (employee_id) do nothing`));
  await audit('login_bulk', `${rows.length} logins created`);
  done();
  return { ok: true, rows };
}

// ---------- company profile and logo ----------
export async function saveCompany(f) {
  ok();
  const kv = [['business_name', s(f, 'business_name') || 'Mahadev Cement Product'], ['company_address', s(f, 'company_address')], ['company_phone', s(f, 'company_phone')],
    ['company_email', s(f, 'company_email')], ['company_gstin', s(f, 'company_gstin')], ['company_footer', s(f, 'company_footer')]];
  const logo = s(f, 'logo');
  if (f.get('remove_logo') === 'on') kv.push(['logo', ''], ['logo_v', '']);
  else if (logo) {
    if (!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(logo) || logo.length > 800000) return;
    kv.push(['logo', logo], ['logo_v', String(Date.now())]);
  }
  await sql.transaction((t) => kv.map(([k, v]) => t`insert into business_settings(key,value) values(${k},${v}) on conflict (key) do update set value=excluded.value`));
  await audit('company_saved', 'company profile updated');
  done();
  redirect('/settings?saved=1');
}

// ---------- look & feel ----------
export async function saveTheme(f) {
  ok();
  const key = s(f, 'theme');
  if (!THEMES.some((x) => x.key === key)) return;
  await sql`insert into business_settings(key,value) values('theme',${key}) on conflict (key) do update set value=excluded.value`;
  done();
}
export async function saveIcon(f) {
  ok();
  const icon = s(f, 'icon');
  if (f.get('remove_icon') === 'on') await sql.transaction((t) => [t`delete from business_settings where key in ('app_icon','app_icon_v')`]);
  else if (icon) {
    if (!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(icon) || icon.length > 900000) return;
    await sql.transaction((t) => [
      t`insert into business_settings(key,value) values('app_icon',${icon}) on conflict (key) do update set value=excluded.value`,
      t`insert into business_settings(key,value) values('app_icon_v',${String(Date.now())}) on conflict (key) do update set value=excluded.value`,
    ]);
  }
  await audit('app_icon', 'app icon changed');
  done();
  redirect('/settings?saved=icon');
}

// ---------- employee photo ----------
export async function savePhoto(f) {
  ok();
  const id = n(f, 'id'), photo = s(f, 'photo');
  if (!id || !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(photo) || photo.length > 500000) redirect(`/employees/${id}`);
  await sql`insert into employee_photos(employee_id,photo,v) values(${id},${photo},${Date.now()}) on conflict (employee_id) do update set photo=excluded.photo, v=excluded.v, updated_at=now()`;
  done();
  redirect(`/employees/${id}`);
}
export async function removePhoto(f) {
  ok();
  const id = n(f, 'id');
  await sql`delete from employee_photos where employee_id=${id}`;
  done();
  redirect(`/employees/${id}`);
}

// ---------- more edit options ----------
const METHODS = ['Cash', 'UPI', 'Bank'];
export async function updateAdvance(f) {
  ok();
  const amt = n(f, 'amount');
  if (amt > 0) await sql`update employee_advances set tx_date=${s(f,'date')}::date, amount=${amt}, method=${METHODS.includes(s(f,'method')) ? s(f,'method') : 'Cash'}, reference=${s(f,'reference')}, notes=${s(f,'notes')} where id=${n(f,'id')}`;
  await audit('advance_edit', `id ${n(f, 'id')}`);
  done(); redirect('/advances');
}
export async function updatePayment(f) {
  ok();
  const amt = n(f, 'amount');
  if (amt > 0) await sql`update employee_payments set tx_date=${s(f,'date')}::date, amount=${amt}, method=${METHODS.includes(s(f,'method')) ? s(f,'method') : 'Cash'}, reference=${s(f,'reference')}, notes=${s(f,'notes')} where id=${n(f,'id')}`;
  await audit('payment_edit', `id ${n(f, 'id')}`);
  done(); redirect('/payments');
}
export async function updateItemFull(f) {
  ok();
  const id = n(f, 'id'), rate = n(f, 'rate');
  const [cur] = await sql`select rate from items where id=${id}`;
  let dup = false;
  try {
    await sql`update items set code=${s(f,'code').toUpperCase()}, name=${s(f,'name')}, description=${s(f,'description')}, unit=${s(f,'unit') || 'pcs'}, rate=${rate}, active=${f.get('active') === 'on'} where id=${id}`;
  } catch { dup = true; }
  if (dup) redirect(`/items/edit/${id}?err=1`);
  if (cur && +cur.rate !== rate) await sql`insert into item_rate_history(item_id,rate) values(${id},${rate})`;
  await audit('item_edit', `item ${id}`);
  done(); redirect('/items');
}
export async function renameDailyGroup(f) {
  ok();
  try { await sql`update daily_groups set name=${s(f,'name')} where id=${n(f,'id')} and ${s(f,'name')} <> ''`; } catch {}
  done();
}
