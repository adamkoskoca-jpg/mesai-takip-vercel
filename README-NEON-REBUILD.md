# Mesai Takip — Neon rebuild (test branch)

This branch is a separate, editable Vite + React implementation. It does not replace the production app.

## Test services
- Neon Auth and Neon Data API: test branch only.
- Production Vercel and production Supabase are not changed by this branch.

## Local setup
1. Copy `.env.example` to `.env.local`.
2. Run `npm install`.
3. Run `npm run typecheck` and `npm run build`.
4. Run `npm run dev`.

## Current scope
- Neon Auth sign-in/sign-out and session restore.
- RLS-protected reads from `shift_days` and `income_expense_entries`.
- Attendance toggle on existing shift records.
- Income/expense creation with user-editable payroll period dates.
- Initial summary and responsive dashboard shell.

## Next implementation phases
1. Editable shift calendar, date popup editor, attendance and schedule settings.
2. Payroll period selection/calculation and income/expense create/edit/delete.
3. Leave management, notification preferences, announcements and admin screens.
4. Port and test the six Supabase Edge Functions on Neon Functions.
5. Verify real browser sign-in, RLS isolation, CRUD, notification delivery and scheduled triggers.
6. Plan production cutover only after acceptance.

No production credentials belong in this repository. Existing migrated test users do not yet have passwords, so password setup/reset is required before real sign-in testing.
