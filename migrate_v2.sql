-- Run ONCE in Neon SQL Editor. Keeps all your existing data.
alter table employees add column if not exists cycle_no int not null default 1;
alter table employee_daily_distributions add column if not exists cycle int not null default 1;
alter table employee_advances add column if not exists cycle int not null default 1;
alter table employee_payments add column if not exists cycle int not null default 1;
create table if not exists employee_cycles(
  id serial primary key, employee_id int not null references employees(id),
  cycle_no int not null, closed_on date not null,
  earned numeric(14,2) not null, advances numeric(14,2) not null, paid numeric(14,2) not null,
  final_payment numeric(14,2) not null default 0,
  created_at timestamptz not null default now(), unique (employee_id, cycle_no));
