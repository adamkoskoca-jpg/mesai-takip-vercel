# External AI connection (MCP) — pilot preparation

Status: code prepared on an isolated feature branch only. Not deployed. Production OAuth settings, RLS policies, signing keys, accounts, records, and the existing in-app Gemini assistant have not been changed.

## Implemented in this branch
- `supabase/functions/mcp/index.ts`: authenticated Streamable HTTP MCP endpoint using Supabase OAuth middleware.
- `oauth/consent/index.html`: Turkish consent page that identifies the requesting app and asks the user to approve or deny access.
- `build.sh`: copies the consent route into the Cloudflare Pages static output and fails the build if it is missing.
- `supabase/config.toml`: adds the MCP function with gateway JWT verification disabled only because the MCP middleware must serve OAuth discovery and validate bearer tokens itself.
- Read-only tools: `who_am_i`, `list_my_shift_days`, and `get_my_schedule_settings`.
- Shift reads require a date range of at most 366 days and explicitly filter by the authenticated user ID.

## Security decisions
- The MCP function uses `withSupabase({ auth: "user" })`; database calls run under the signed-in user's RLS identity.
- It does not use the service-role key and exposes no SQL, arbitrary table, admin, or RPC tools.
- The shift query explicitly filters `user_id` even though RLS is enabled. This is deliberate because the existing database also has an admin SELECT policy on `shift_days`; relying on RLS alone could return other users' rows for an administrator account.
- No write or delete tools exist in the pilot.
- The consent page displays the requesting client and scopes before allowing or denying access.

## Mandatory pre-activation security gates
1. Verify the project's active JWT signing algorithm is asymmetric (ES256 or RS256). Supabase's `withSupabase` MCP middleware rejects legacy HS256 user tokens.
2. Enable Supabase Auth OAuth 2.1 and Dynamic Client Registration only after the authorization consent route is live and tested. These production Auth settings are not enabled by this branch.
3. Review all exposed Data API tables and RPC functions for OAuth client access. The security advisor flags three SECURITY DEFINER admin RPC functions as executable by the authenticated role; inspection confirmed each checks `public.is_admin()` before returning data. This is not an unauthenticated data leak, but an administrator's OAuth token could still invoke them directly. OAuth access tokens can be used against Supabase APIs, not only through MCP tools. Before connecting an administrator account, add and test client_id/scope restrictions or otherwise ensure the external client cannot invoke unrelated tables or privileged RPCs.
4. Test the consent flow, token issuance, token refresh, RLS, account-approval gate, and cross-user isolation in a non-production environment.
5. Confirm the external AI client supports remote Streamable HTTP MCP and OAuth 2.1 dynamic registration. A personal Google or Hotmail account alone does not guarantee availability in the consumer Gemini or Copilot mobile apps.

## Future write phase — disabled
- First return a preview only.
- Require a short-lived, single-use confirmation nonce bound to user, operation, and exact payload.
- Re-check ownership and validate the payload at confirmation time; consume the nonce atomically and use an idempotency key.
- No delete tool in the initial integration. Any later edit/delete capability requires separate explicit approval and audit logging.

## Production safety
- Do not deploy this branch or change production OAuth settings, JWT signing keys, RLS policies, existing Edge Functions, frontend, or Cloudflare configuration until all mandatory gates pass.
- Preserve all existing accounts, records, business rules, notifications, backup features, and the in-app Gemini assistant.
