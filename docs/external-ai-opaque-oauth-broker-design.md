# Mesai Takip external AI — opaque-token OAuth broker design

Status: proposed replacement for the Supabase OAuth-token pilot. This document is not permission to deploy or to change production settings.

## Goal

Allow a compatible external AI client to connect to Mesai Takip through remote MCP, read only the signed-in user's own shift records and schedule settings, and never receive a Supabase user JWT, refresh token, API key, or database credential.

## Non-goals for the first release

- No add, edit, delete, bulk write, or admin actions.
- No access to other users' records, profiles, finance, privacy, notifications, backups, Storage, Auth account management, or arbitrary RPC/SQL.
- No changes to the existing in-app Gemini assistant.
- No production deployment until the full flow is tested in an isolated environment.

## Architecture

1. **OAuth authorization server** — a Mesai Takip-controlled OAuth 2.1 server with Dynamic Client Registration, Authorization Code + PKCE S256, exact redirect URI matching, state validation, and the MCP OAuth discovery metadata endpoints.
2. **Consent page** — hosted at the Mesai Takip domain. It uses the existing Supabase browser session only to identify the user and show the verified client name, redirect URI, requested scope, and the exact data categories. The browser session token is sent only to the broker's consent endpoint and never returned to the AI client.
3. **Opaque-token store** — authorization codes, access tokens, and refresh tokens are cryptographically random; only SHA-256 hashes are stored. Codes are single-use and short-lived. Access tokens are short-lived. Refresh tokens rotate on every use and replay revokes the token family. User/client grants can be revoked.
4. **MCP resource server** — validates the opaque bearer token by hash, expiry, revocation state, client, user, and scope. It does not accept Supabase JWTs as MCP credentials.
5. **Narrow data broker** — performs only fixed, parameterized read queries. The user ID comes from the validated token record, never from model/tool input. A server-side secret may be used only inside the broker function; it is never sent to the browser or MCP client. No generic table or RPC interface exists.
6. **Audit and limits** — log client ID, user ID, tool name, request time, outcome, and bounded date range without storing shift payloads or raw bearer tokens. Apply per-client/user rate limits and a 366-day maximum query window.

## Required server endpoints

- `/.well-known/oauth-authorization-server`
- `/.well-known/oauth-protected-resource`
- `/oauth/register`
- `/oauth/authorize`
- `/oauth/token`
- `/oauth/revoke`
- `/oauth/consent/details`
- `/oauth/consent/approve`
- `/oauth/consent/deny`
- `/mcp`

All endpoints use strict method, content-type, size, and rate-limit validation. Authorization codes are bound to client ID, user ID, exact redirect URI, PKCE challenge, state, and expiry.

## Consent and account checks

Before issuing a code, the broker must:
- Validate the Supabase session with Supabase Auth server-side.
- Reject administrator accounts.
- Require a confirmed email.
- Enforce the current account approval/privacy acknowledgement gate using the exact active policy version; do not guess or silently bypass it.
- Require an explicit user click after showing the requesting client and redirect URI.
- Create a grant limited to `mesai:read` and the two named data resources.

## Data access

The only first-release tools are:
- `who_am_i`
- `list_my_shift_days(start_date, end_date)`
- `get_my_schedule_settings()`

The data broker uses fixed column lists, fixed table names, a token-derived user ID, strict date validation, a maximum 366-day range, and a hard result limit. It does not call `admin_*` functions or use Storage. The external AI cannot change records.

## Required tests before activation

- DCR rejects malformed clients, unsafe redirect URIs, unsupported grants, and non-PKCE flows.
- Authorization rejects wrong client, redirect URI, state, missing/invalid PKCE, expired requests, and unapproved accounts.
- Authorization codes are single-use.
- Refresh rotation rejects replay and revokes the token family.
- Revocation blocks the next MCP request.
- Raw Supabase access/refresh tokens never appear in OAuth responses, logs, or MCP payloads.
- Attempts to call Supabase Auth account-management endpoints with an opaque MCP token fail because it is not a Supabase JWT.
- MCP tokens cannot access any table except the two fixed read tools; no Storage, Auth, admin RPC, or cross-user access.
- User ID is never accepted as a tool argument.
- Account approval/privacy gate, user ownership, date bounds, and rate limits are enforced.
- The existing Mesai Takip login, records, notifications, backups, and in-app Gemini assistant remain unchanged.

## Rollout

1. Implement on the isolated GitHub feature branch only.
2. Run unit, protocol, database-isolation, and end-to-end tests against a disposable Supabase project.
3. Review the complete branch independently.
4. Verify the selected AI client supports remote MCP with OAuth 2.1 DCR in the user's region/account.
5. Obtain explicit production approval before creating production secrets, applying migrations, configuring routes, or deploying.
