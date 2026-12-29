// External AI MCP is intentionally disabled in this branch.
// Supabase OAuth access tokens are ordinary user JWTs and can reach Auth
// account-management endpoints that Postgres RLS cannot restrict.
// Do not replace this guard with Supabase OAuth middleware. The approved
// replacement design is documented in docs/external-ai-opaque-oauth-broker-design.md.
Deno.serve(() => new Response(
  JSON.stringify({
    error: "external_ai_connection_disabled",
    message: "External AI access is not enabled. A separate opaque-token OAuth broker is required.",
  }),
  { status: 503, headers: { "content-type": "application/json; charset=utf-8" } },
));
