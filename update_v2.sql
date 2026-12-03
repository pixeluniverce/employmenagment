-- update_v2.sql  (ADD-ONLY: one new table for employee profile photos. Nothing existing is changed or deleted.)
-- Run once in Neon SQL Editor. Safe to run again.
create table if not exists employee_photos(
  employee_id int primary key references employees(id) on delete cascade,
  photo text not null,
  v bigint not null default 0,
  updated_at timestamptz not null default now());
-- (theme colour, app icon and company logo are saved in the existing business_settings table; no change needed.)
