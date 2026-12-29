# External AI connection (MCP) — pilot preparation

Status: **BLOCKED — DO NOT DEPLOY.** This branch is isolated and not deployed. Production OAuth settings, RLS policies, signing keys, accounts, records, and the existing in-app Gemini assistant have not been changed. The Supabase OAuth token model has a separate Auth API privilege risk that RLS cannot contain; see the blocker below.

## Implemented in this branch
- `supabase/functions/mcp/index.ts`: fail-closed placeholder that returns HTTP 503; it does not expose MCP tools or accept bearer tokens.
- `oauth/consent/index.html`: Turkish disabled notice. It does not authenticate users or issue consent.
- `build.sh`: copies the consent route into the Cloudflare Pages static output and fails the build if it is missing.
- `supabase/config.toml`: adds the MCP function with gateway JWT verification disabled only because the MCP middleware must serve OAuth discovery and validate bearer tokens itself.
- The three read-only tool definitions from the earlier prototype are not active; they must be reimplemented behind the opaque-token broker.
- Shift reads require a date range of at most 366 days and explicitly filter by the authenticated user ID.

## OAuth token isolation migration — prepared, not applied
File: `supabase/migrations/20261229000100_external_ai_client_isolation.sql`

The migration implements a default-deny allowlist in the non-API `private` schema:
- An OAuth client receives no database access until a `client_id + user_id` pair is explicitly enabled in `private.external_ai_client_allowlist`.
- An approved client can read only that user's `shift_days` and `user_settings` rows.
- OAuth-issued tokens cannot insert, update, or delete rows in any existing RLS-enabled public table.\n- OAuth-issued tokens are denied access to authenticated-accessible Storage tables, including the private automatic-backup bucket.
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

## Critical blocker: Supabase OAuth user tokens are too powerful for this integration

Supabase's own token-security guide says OAuth access tokens are standard Supabase user JWTs and that OAuth scopes do not restrict database/API access. A currently open Supabase Auth issue (#2877) reports that third-party OAuth tokens can call account-management endpoints such as `PUT /auth/v1/user` and `POST /auth/v1/factors`; the report includes password-change and MFA-enrollment behavior for accounts without a verified TOTP factor. RLS policies on Postgres tables and Storage cannot protect these Auth endpoints.

Therefore this pilot's current Supabase OAuth approach is **not approved for production**, even with the RLS allowlist migration. Do not enable the Supabase OAuth server or give its user JWTs to Gemini, Copilot, or another external AI client.

### Safer replacement architecture

Use a Mesai Takip-controlled OAuth 2.1 broker that issues opaque, short-lived, revocable tokens rather than Supabase user JWTs:
- The user signs into Mesai Takip normally; only the consent page sees the existing Supabase session.
- The broker validates that session, displays the client name and redirect URI, and requires a deliberate approval.
- The external AI receives only an opaque MCP access token and rotating refresh token. It never receives a Supabase access/refresh token, API secret, or database credential.
- Store only hashes of opaque codes/tokens; enforce PKCE S256, exact redirect URI matching, short expiry, one-time authorization codes, refresh-token rotation, revocation, per-user/per-client scope, and audit logging.
- The MCP data layer exposes only fixed read-only queries for the authenticated user's own `shift_days` and `user_settings`; no arbitrary SQL, generic RPC, Storage, Auth, or admin endpoints.
- Any server-side database credential remains in a private Edge Function secret and is never returned to the MCP client. The data broker must derive `user_id` from the validated opaque token, not from tool input, and apply fixed query filters.
- Before activation, test credential-change attempts, MFA endpoints, Storage access, RLS isolation, token theft/revocation, refresh replay, PKCE failures, and cross-user access in a disposable environment.

The current branch's Supabase OAuth MCP implementation has been disabled. The endpoint returns HTTP 503 and the consent route displays a disabled notice. The read-only table/Storage policies are defense in depth, not a solution to the Auth API issue.

## Mandatory pre-activation security gates
1. **Do not proceed with Supabase-issued OAuth JWTs.** The active signing algorithm is also unverified, but resolving that alone would not address the Auth API privilege risk.
2. Build and test the separate opaque-token OAuth broker described above. Do not enable the Supabase OAuth 2.1 server for external AI clients.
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
