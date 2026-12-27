# Mesai Takip Completion Implementation Plan

> **For agentic workers:** Use this plan task-by-task. Preserve the current static Cloudflare Pages architecture and existing Supabase data.

**Goal:** Bring the full Mesai Takip application closer to the supplied B12 visual reference while completing the missing navigation, shift models, planned calendar, date-range calculations, and safe record workflows.

**Architecture:** Keep the existing compiled Vite application and its plain JavaScript dashboard modules. Add only focused browser-side modules/helpers and minimal edits to existing scripts; preserve the existing Supabase project, RLS, Gemini Edge Function, notification Edge Function, and user_settings/shift_days data model. Deploy through the existing Cloudflare Pages Git-connected production branch.

**Tech Stack:** Existing static HTML/CSS/JavaScript, Supabase JS v2, Cloudflare Pages, GitHub.

**Spec:** User-provided “MESAI TAKİP – ANA PROJE MASTER PROMPT” in the current conversation.

## Global Constraints

- Production site is https://mesaitakip.net.tr; Cloudflare Pages project is mesaitakip.
- Production branch is cloudflare-live-sync; Vercel is not used.
- Build command is `bash build.sh`; output directory is `dist`.
- Do not rewrite the app, migrate databases, delete users, or alter existing records.
- Preserve Supabase, Gemini, notification services, authentication, and row-level security.
- Every AI-created/updated/deleted record requires explicit user confirmation.
- B12 demo identities and records must never enter production data.
- Run a build and inspect the production deployment after each production update.

## Review Focus

- Existing shift settings may contain fractional cycle durations; do not round 12/24 or 12/36 intervals incorrectly.
- Night shifts crossing midnight must appear on both affected calendar dates without double-counting worked hours.
- A saved attendance record must override a generated planned shift for that date.
- Users without settings must retain the existing 2-day/2-night/2-off defaults.
- Missing/expired Supabase sessions must not allow writes or leak another user's records.

## Implementation Tasks

### Task 1: Reference and production audit
- Capture B12 desktop/mobile appearance and available routes.
- Inventory current production scripts, menus, popup entry points, and deployed assets.
- Record the current production commit/deployment and identify unimplemented requirements.

### Task 2: Shared shift schedule engine
- Add tests for 2/2/2, 5/2, 6/1, 4/2, 1/2, 1/3, 12/24, 12/36, and 24/48 schedules.
- Add a shared date/time-aware schedule resolver; preserve fractional durations and overnight overlaps.
- Integrate the resolver with the home dashboard and Vardiyalarım calendar.
- Extend the shift settings selector for every requested model and custom cycles.

### Task 3: Navigation and B12 visual consistency
- Add direct menu access to all requested existing views and tools without removing the four primary mobile tabs.
- Apply one white/light-blue B12 visual system to login, dashboard, calendars, forms, modals, and assistant.
- Verify responsive layout at 390px and desktop widths; fix overflow and overlapping controls.

### Task 4: Date-range calculations and finance
- Verify user-selected date ranges for overtime and meal entitlements.
- Verify 10th–9th payroll periods, 1st payday, 225 divisor, holiday deductions, 180-hour target, 270-hour overtime warning, and configured meal amounts.
- Ensure changing dates refreshes totals and daily breakdowns.

### Task 5: Unified new-record workflows
- Provide a common + Yeni Kayıt entry point on every primary screen.
- Preserve record types and existing table shapes; show a review/confirmation step before writes.
- Ensure calendar-selected dates prefill the record form.

### Task 6: AI and notifications
- Verify Gemini-first/fallback behavior, Turkish intent parsing, per-user data scope, and explicit CRUD approval.
- Verify notification preferences, service worker, and existing reminder endpoint.

### Task 7: Reports, backup, and security
- Verify daily/monthly reports, meal/payroll periods, income/expense, exports, backup/restore.
- Review Supabase query filters and preserve RLS; test account isolation without modifying production data.

### Task 8: Final verification and deployment
- Run automated tests and the existing production build.
- Inspect the latest Cloudflare Pages deployment and production URL.
- Verify login page, loaded assets, and available unauthenticated routes; record any authenticated flows that cannot be tested without a live user session.
