# Mahadev Cement Product Employee Management System
Group-wise production and piece-rate earnings. Next.js 14 + Neon Postgres + Vercel.

## Deploy (no local run needed)
1. Neon: create a project, click Connect, turn pooling ON, copy the connection string.
2. Neon > SQL Editor: paste all of `schema.sql` and Run.
   (If you ever ran the OLD production-pro schema in the same database, first run `reset_all.sql` (deletes everything), then `schema.sql`. Or use a brand-new Neon database.)
   After deploying, open `/status` on your site: it shows which variables, tables or columns are wrong.
3. Upload this folder's contents to a GitHub repo, import it in Vercel.
4. Environment variables: `DATABASE_URL`, `ADMIN_PASSWORD`, `SESSION_SECRET` (see `.env.example`). Deploy.

## Updating an existing install (keeps your data)
Run `migrate_v2.sql` once in the Neon SQL Editor, then upload the new files to GitHub.

## Update (adds app install, company profile and employee logins)
1. Neon > SQL Editor > run `update.sql` (adds new tables only; your data is not touched).
2. Upload these files to GitHub (replace same-named files). Vercel redeploys. No new environment variables.
3. Log in as admin > **Settings**: add company details and upload the logo.
4. **Employees** page > *Create logins for all employees*, print the slips and hand them out.
   Employees sign in with their Login ID (EMP005) or mobile number, set their own password, and see only their own work, attendance, advances and payments.
5. Install as an app: Android/Chrome/Edge show *Install app*; on iPhone use Safari > Share > Add to Home Screen.

## Update 2 (theme colours, app icon, employee photos, more edit options)
1. Neon > SQL Editor > run `update_v2.sql` (one new table; nothing existing is touched).
2. Upload the new files to GitHub. Vercel redeploys.
3. **Settings**: click a theme colour (changes everything at once), upload the app icon, company details and logo.
4. **Employees > open an employee**: add the profile photo. The employee sees it on their own Home and Profile screens.
5. Everything is editable: items (all fields), advances, payments, production batches, daily group names, employees (incl. joining date).

## Roles
- **Admin**: full access (password from `ADMIN_PASSWORD`).
- **Employee**: can open only `/me/*` (their own data). The employee id comes from a signed cookie and every query is limited to it. The server blocks employees from every admin page and action.

## Daily workflow
1. Daily Groups & Attendance: pick date, create groups (or copy yesterday), assign employees, set attendance.
2. Daily Production: pick group, enter items and quantities, Save (several batches allowed).
3. Earnings Distribution: review, then Finalize. Earnings are saved to employee accounts and the group locks.
4. Advances / Payments: record money; balances update automatically.
5. Reports & Settlement: monthly statement, group-wise, item-wise, attendance.

## Rules implemented
- Each group is its own pool: share = pool x weight / total eligible weights (Present 1, Half Day 0.5, Absent/Leave 0; editable in Settings).
- Never divides by registered employee count. One worker present gets the whole pool. Nobody eligible: pool stays undistributed with a warning, no divide by zero.
- Money is NUMERIC in the database and integer paise in code; the rounding remainder goes to the last eligible employees, so shares always add up exactly (100 / 3 = 33.33 + 33.33 + 33.34).
- One employee can be in only one group per date (database unique constraint).
- Rates are frozen into each production line. Finalized groups are locked; "Reopen" is an admin correction recorded in the audit log.
- Balance = opening balance + finalized earnings - advances - payments (computed, never overwritten).

## Test the money logic
`npm test` runs the distribution engine tests (equal split, separate groups, one worker, half day, all absent, rounding, balance).

## Periods (employee goes home, comes back)
On an employee profile, **Settle and start new period** pays the remaining balance as a final payment, saves the period under *Previous periods*, and the employee restarts at ₹0 on return. Lifetime history is kept.
