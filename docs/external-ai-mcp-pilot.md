# Mesai Takip — external AI / MCP pilot

Status: **implemented on an isolated feature branch; static/build/type/SQL-permission checks pass; NOT deployed or end-to-end tested. Do not activate in production yet.**

Branch: `feature/external-ai-mcp-pilot`

Production branch and live Supabase project have not been changed. No migration has been applied to production, no production secret has been created or changed, and no Cloudflare deployment has been triggered. Cloudflare Pages preview deployments are disabled for this project. Existing accounts, records, RLS, app features, notifications, backups, and the in-app Gemini assistant remain untouched.

## Current implementation

- `supabase/functions/external-ai-broker/index.ts`: separate OAuth 2.1/DCR authorization server and stateless MCP Streamable HTTP endpoint.
- `oauth/consent/index.html`: first-party Turkish consent screen; uses the existing Mesai Takip browser session only to authenticate the user and submit explicit approval. The external AI receives only opaque broker tokens.
- `supabase/migrations/20261229000200_external_ai_opaque_oauth.sql`: server-only OAuth client, request, one-time code, and hashed token tables.
- `supabase/migrations/20261229000300_external_ai_rate_limits.sql`: atomic server-side rate limiting.
- `supabase/migrations/20261229000400_external_ai_audit_logs.sql`: metadata-only audit trail; no raw tokens or shift payloads are logged.
- `supabase/migrations/20261229000500_external_ai_atomic_refresh.sql`: initial refresh-token rotation function, superseded by the Google-compatible persistent refresh behavior below.
- `supabase/migrations/20261229000600_external_ai_persistent_refresh.sql`: persistent refresh tokens with transactional row locking; the same refresh token is returned and its expiry is extended.
- `oauth/connections/index.html`: signed-in account page to list and revoke external AI connections.
- `supabase/config.toml`: external broker has gateway JWT verification disabled because the broker validates its own opaque bearer tokens and independently verifies the Supabase browser session on consent endpoints.
- `build.sh`: copies both consent and connected-app management routes to the static output.

The earlier broad RLS experiment and legacy MCP placeholder were removed. No production RLS policy migration is included in this current implementation.

## OAuth and token protections

- Dynamic Client Registration accepts only public clients with `token_endpoint_auth_method=none`, HTTPS redirect URIs, Authorization Code, and refresh token.
- Authorization Code requires PKCE S256, exact registered redirect URI matching, state, a 10-minute pending request, and a 90-second one-time code.
- Consent validates the Supabase session server-side, rejects admin accounts, requires confirmed email, and requires both current account acknowledgements for policy version `2026-12-27-v5`.
- Consent is explicit and displays the requesting client, callback URI, and allowed data categories.
- Only SHA-256 hashes of authorization codes, access tokens, and refresh tokens are stored. Raw opaque credentials are returned only at issuance.
- Access tokens expire in 15 minutes. Refresh tokens are persistent: the same opaque refresh token is returned on refresh and its server-side expiry is extended by 30 days, as required by Google Connected Apps. The refresh row is locked transactionally; revoked or expired tokens cannot be used. Raw tokens are never stored.
- Revocation invalidates the token family.
- Atomic rate limits are applied by IP for unauthenticated routes and by account/client identity for authenticated operations, so spoofed forwarding headers cannot bypass authenticated quotas.
- OAuth lifecycle and MCP read actions are recorded in a service-role-only audit table; shift contents and bearer credentials are never logged.
- The signed-in account owner can revoke all tokens for a client from `/oauth/connections/`; this remains available even if the account no longer qualifies for a new OAuth consent.
- The external client never receives a Supabase access token, refresh token, publishable key, service-role key, or database credential. Current email confirmation, admin status, and the same privacy acknowledgements are rechecked on every MCP request and refresh; ineligible accounts have their token family revoked.
- The server-side service-role key is used only inside the Edge Function. The MCP endpoint has no generic SQL, table, RPC, Storage, Auth, admin, or write interface.

## MCP tools — read-only

1. `who_am_i`: confirms the connection is active and read-only; it does not expose the internal user UUID.
2. `list_my_shift_days(start_date, end_date)`: fixed field list, maximum 366-day inclusive range, maximum 500 records, user ID derived from the validated opaque token.
3. `get_my_schedule_settings()`: fixed field list and token-derived user ID.

The model cannot supply a user ID. Queries are always filtered by the user ID stored with the validated opaque token. All three tools explicitly declare `readOnlyHint: true`, `destructiveHint: false`, and `openWorldHint: false`. The initialize handshake negotiates protocol `2025-11-25` for Gemini Connected Apps, with `2025-03-26` fallback. There are no create, edit, delete, finance, leave CRUD, or admin tools.

## Validation completed

The earlier baseline run `52582822589` passed. The latest branch revision (`316dd7f8c94e13919f87c6707ee07e3e9d6652d3`) passed the complete GitHub Actions safety workflow (run `52590912523`).
- PostgreSQL 16 disposable database: all OAuth migrations applied successfully.
- Database assertions: OAuth token tables are not readable by `anon` or `authenticated`; service role has the required access; RLS is enabled; rate-limit RPC is not executable by client roles; atomic rate-limit first/second-call behavior passed. The latest CI run additionally tests persistent refresh behavior, revocation handling, and service-role-only refresh RPC grants.
- `deno check` passed for the Edge Function.
- Existing schedule-engine assertions passed.
- `bash build.sh` passed and prepared the static output, including both OAuth pages.

A further revision added per-request eligibility rechecks, made user revocation available regardless of consent eligibility, aligned the required acknowledgement version with the app's current v5 gate, and added Google-compatible persistent refresh tokens with transaction-safe expiry extension. The latest CI run validates that revision.

These checks do not replace a real Supabase Edge Function deployment or end-to-end OAuth/MCP client test.

## Remaining blockers before activation

1. CI passed for the latest revision: PostgreSQL migration/permission tests, Deno check, schedule tests, and static build.
2. Verify grants, RLS, Auth admin checks, and account-eligibility revocation against a disposable Supabase project. No paid Supabase branch was created; production must not be used as a substitute.
3. Deploy the Edge Function only to a disposable project with the required built-in Supabase secrets.
4. Run OAuth interoperability tests with a real MCP client: DCR, metadata discovery, PKCE, consent, code exchange, persistent refresh, revocation, and MCP initialize/tools calls.
5. Test cross-user isolation, admin rejection, unconfirmed email, missing/outdated acknowledgements, expired codes, redirect mismatch, PKCE mismatch, rate limiting, malformed payloads, and that opaque tokens cannot call Auth account-management endpoints.
6. Verify the connected-apps page lists grants and revokes all access/refresh tokens, including for an account that no longer qualifies for new consent.
7. Confirm that the selected Gemini client supports remote MCP and OAuth DCR in the user's region/account. Google's current consumer Gemini custom-app help says the feature requires a user located in the US, a personal Google Account, History enabled, and English. This is a current rollout limitation for this user in Türkiye; test Gemini Apps Developer Mode separately before choosing the final user-facing path. Do not assume consumer availability.
8. Obtain explicit approval before production migration, secret/config changes, or deployment.

## Production safety

- Keep this branch isolated.
- Do not deploy to `mesaitakip.net.tr` or apply migrations to production until every blocker is resolved and the user explicitly approves activation.
- Do not change the existing in-app Gemini assistant or its data/write approval workflow.
- Initial external integration remains read-only. Any future write capability requires a separate design with preview, explicit confirmation, short-lived single-use nonce, idempotency, audit trail, and a separate approval.


## Antigravity Android client compatibility (2026-12-29)

The user's current client is Antigravity Mobile on Android. Google's current documentation distinguishes the mobile plugin marketplace from custom MCP configuration:

- Antigravity Mobile's Settings > Manage plugins manages Marketplace integrations scoped to Remote or a paired Remote Control computer.
- Manual installation of local plugin directories and local stdio MCP servers is managed through the desktop Antigravity App or Antigravity CLI.
- The documented custom remote MCP setup flow (Plugins > Installed > MCP Servers > Add MCP Server > + Custom) is for the Antigravity App; the Knowledge Work layout hides MCP Servers until Settings > General > Interface Layout is changed to Software Engineering.
- Therefore, do not ask the user to paste a server URL into the mobile Marketplace or Network Permissions screen. The mobile Marketplace's Network Permissions is not an MCP server registration form. If the user has no paired remote computer and no desktop/CLI access, direct custom MCP registration from the Android-only surface is not currently documented as supported.
- Antigravity remote MCP servers must use Streamable HTTP. The broker's /mcp endpoint is designed for this transport and OAuth DCR/PKCE, but still requires deployment and real client interoperability testing before use.

References: https://antigravity.google/docs/plugins/ and https://antigravity.google/docs/mcp/ .


## Isolated Supabase test deployment (2026-12-29)

A free, separate Supabase project `mesai-takip-mcp-test` (Frankfurt; ref `wgdvmozuxupsiuzjhdwk`) was created. The five broker migrations and a minimal, schema-only subset of the three required application tables (`shift_days`, `user_settings`, and `account_access_acknowledgements`) were applied there. No production rows or credentials were copied. The three test-only application tables have RLS enabled, no client policies, and direct `anon`/`authenticated` table privileges revoked; the broker uses its server-side service role.

The Edge Function was deployed to this test project only. Initial discovery requests exposed a route-path parsing defect; the handler was corrected to robustly strip the function slug, committed as `24b1021c3998c57fbe63a7209772ce5d26ee18ed`, and redeployed as function version 2. Both OAuth authorization-server metadata and protected-resource metadata now return valid JSON from the isolated endpoint.

Still not completed: DCR POST, PKCE authorization/consent, code exchange, refresh/revocation, authenticated MCP tool calls, cross-user isolation with synthetic Auth users, and Joey MCP Client Lite interoperability. The static consent/connection pages are not deployed to the live site because that would require a production Pages release. Do not provide the test endpoint to the user as a ready-to-connect server until these remaining checks and client compatibility are complete.


### Native MCP client redirect compatibility

Dynamic client registration accepts HTTPS redirect URIs and native-app loopback HTTP redirect URIs restricted to `localhost`, `127.0.0.1`, and `[::1]`. All redirects remain matched exactly against the registered URI at authorization time. Arbitrary HTTP hosts and non-HTTP(S) custom schemes remain rejected. This supports common desktop/mobile native OAuth callback patterns without opening arbitrary redirect destinations.
