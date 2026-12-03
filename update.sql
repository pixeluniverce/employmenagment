-- update.sql  (ADD-ONLY: creates new tables. It does not change or delete any of your existing data.)
-- Run once in Neon SQL Editor. Safe to run again.

-- 1) Employee app logins (one login per employee)
create table if not exists employee_logins(
  employee_id int primary key references employees(id) on delete cascade,
  username text not null unique,
  password_hash text not null,
  must_change boolean not null default true,
  active boolean not null default true,
  pw_version int not null default 1,
  last_login timestamptz,
  created_at timestamptz not null default now());

-- 2) Failed-login log (blocks repeated wrong passwords for 15 minutes)
create table if not exists login_attempts(
  id serial primary key, username text not null, ip text,
  created_at timestamptz not null default now());
create index if not exists ix_login_attempts on login_attempts(username, created_at);

-- 3) Company profile fields (stored in the existing business_settings table; existing rows untouched)
insert into business_settings(key,value) values
  ('company_address',''),('company_phone',''),('company_email',''),('company_gstin',''),('company_footer','')
on conflict (key) do nothing;
