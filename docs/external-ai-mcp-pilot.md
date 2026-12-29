# External AI connection (MCP) — pilot preparation

Status: isolated preparation only. This branch is not the production branch and must not be deployed automatically.

## Goal
Allow a compatible external assistant (for example, a future Gemini custom-app client or a Copilot Studio agent) to access only the signed-in Mesai Takip user's own records.

## Required architecture
- Host the MCP endpoint as a Supabase Edge Function using Streamable HTTP.
- Authenticate MCP clients with Supabase Auth OAuth 2.1 and Dynamic Client Registration, after verifying the project's JWT signing-key compatibility and configuring the OAuth consent callback.
- Every tool call must use the authenticated user's Supabase client (auth: user) so existing RLS policies remain the data boundary.
- Never expose the service-role key to the client or MCP tools.
- Keep this integration separate from the existing in-app Gemini assistant and its Edge Function.

## Initial pilot scope
1. who_am_i: return only the authenticated user's own basic identity.
2. list_my_shift_days: read a bounded date range from public.shift_days, always scoped to the authenticated user's RLS identity.
3. get_my_settings: read only the authenticated user's own schedule settings.

Read-only first. Do not expose generic SQL, arbitrary table access, admin tools, or cross-user search.

## Write safety — later phase, not enabled in this pilot
- A write request must first create a preview, not mutate data.
- The server must issue a short-lived, single-use confirmation nonce bound to the authenticated user, operation, and exact payload.
- A separate confirmation call must re-check ownership, validate the payload, consume the nonce atomically, and use an idempotency key.
- No delete tool in the initial integration.
- Any later edit/delete support requires explicit product approval and dedicated audit logging.

## Production safety
- Do not change the production Supabase Auth OAuth settings, JWT signing keys, RLS policies, existing Edge Functions, frontend, or Cloudflare deployment as part of this preparation.
- Do not deploy this branch to production.
- Before activation, verify OAuth 2.1/DCR support and the consent route on a non-production environment; inspect the existing JWT signing algorithm first.
- Keep the existing accounts, records, business rules, notifications, backup and in-app Gemini assistant unchanged.

## Client availability caveat
The endpoint is client-neutral. Actual client connection depends on each provider's current regional, language, account and product restrictions. A personal Google or Hotmail address alone does not guarantee that Gemini custom apps or Copilot Studio MCP can be used in the consumer mobile apps.