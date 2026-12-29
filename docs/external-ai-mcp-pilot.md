# External AI connection (MCP) — pilot preparation

Status: isolated feature branch only. Not deployed. Production OAuth settings, RLS policies, signing keys, accounts, records, and the existing in-app Gemini assistant have not been changed.

## Implemented in this branch
- `supabase/functions/mcp/index.ts`: authenticated Streamable HTTP MCP endpoint using Supabase OAuth middleware.
- `oauth/consent/index.html`: Turkish consent page that identifies the requesting app and asks the user to approve or deny access.
- `build.sh`: copies the consent route into the Cloudflare Pages static output and fails the build if it is missing.
- `supabase/config.toml`: adds the MCP function with gateway JWT verification disabled only because the MCP middleware must serve OAuth discovery and validate bearer tokens itself.
- Read-only tools: `who_am_i`, `list_my_shift_days`, and `get_my_schedule_settings`.
- Shift reads require a date range of at most 366 days and explicitly filter by the authenticated user ID.

## OAuth token isolation migration — prepared, not applied
File: `supabase/migrations/20261229000100_external_ai_client_isolation.sql`

The migration implements a default-deny allowlist in the non-API `private` schema:
- An OAuth client receives no database access until a `client_id + user_id` pair is explicitly enabled in `private.external_ai_client_allowlist`.
- An approved client can read only that user's `shift_days` and `user_settings` rows.
- OAuth-issued tokens cannot insert, update, or delete rows in any existing RLS-enabled public table.
- Restrictive policies are ANDed with existing policies, so an administrator's broad SELECT policies cannot widen the external client's access.
- Administrator accounts are rejected by the read allowlist.
- Three SECURITY DEFINER administrator RPCs explicitly reject OAuth-issued tokens.
- The allowlist defaults to disabled and is not exposed through the public Data API.

Normal app sessions without a `client_id` claim retain the existing RLS policy behavior. The migration has only been committed to this feature branch; it has not been run against production or any live database.

## Security decisions
- The MCP function uses `withSupabase({ auth: "user" })`; database calls run under the signed-in user's RLS identity.
- It does not use the service-role key and exposes no SQL, arbitrary table, admin, or RPC tools.
- The shift query explicitly filters `user_id` even though RLS is enabled. This is deliberate because the existing database also has an admin SELECT policy on `shift_days`.
- No write or delete tools exist in the pilot.
- OAuth scopes such as `openid`, `email`, and `profile` do not limit database table access. Database access is limited separately through RLS and the client allowlist.
- The initial allowlist has no approved client entries. A client must be reviewed and explicitly enabled per user after registration; do not pre-approve unknown dynamic client IDs.

## Mandatory pre-activation security gates
1. Verify the project's active JWT signing algorithm is asymmetric (ES256 or RS256). Supabase's MCP middleware requires asymmetric signing keys; the project's current active algorithm has not yet been verified.
2. Verify the OAuth 2.1 server and Dynamic Client Registration behavior for this project. Do not enable production OAuth settings until the consent route and database isolation have been tested in a non-production environment.
3. Apply the migration in a disposable/non-production database and verify:
   - direct user sessions still retain existing behavior;
   - unapproved OAuth client IDs cannot read any public table;
   - approved client/user pairs can read only their own `shift_days` and `user_settings`;
   - administrator OAuth tokens cannot read shift data or call the three admin overview RPCs;
   - all OAuth insert/update/delete attempts are denied;
   - account-approval restrictive policies continue to apply.
4. Test consent, token issuance, token refresh, revocation, and cross-user isolation with a real MCP client.
5. Confirm the selected external AI client supports remote Streamable HTTP MCP and OAuth 2.1 dynamic registration. A personal Google or Hotmail account alone does not guarantee availability in the consumer Gemini or Copilot mobile apps.

## Future write phase — disabled
- First return a preview only.
- Require a short-lived, single-use confirmation nonce bound to user, operation, and exact payload.
- Re-check ownership and validate the payload at confirmation time; consume the nonce atomically and use an idempotency key.
- No delete tool in the initial integration. Any later edit/delete capability requires separate explicit approval and audit logging.

## Production safety
- Do not deploy this branch or apply the migration/change production OAuth settings, JWT signing keys, RLS policies, existing Edge Functions, frontend, or Cloudflare configuration until all mandatory gates pass and the user explicitly approves production activation.
- Preserve all existing accounts, records, business rules, notifications, backup features, and the in-app Gemini assistant.
