import { createClient } from "npm:@supabase/supabase-js@2.95.0";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SITE = "https://mesaitakip.net.tr";
const EDGE = SUPABASE_URL + "/functions/v1/external-ai-broker";
const db = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
const encoder = new TextEncoder();
const cors = {
  "access-control-allow-origin": SITE,
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "authorization,content-type,mcp-session-id,mcp-protocol-version",
  "access-control-expose-headers": "www-authenticate,mcp-session-id",
  "vary": "Origin",
};
const json = (data: unknown, status = 200, headers: Record<string,string> = {}) =>
  new Response(JSON.stringify(data), { status, headers: { ...cors, "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "pragma": "no-cache", ...headers } });
const oauthError = (error: string, status = 400) => json({ error }, status);
const readJsonBody = async (req: Request, maxBytes: number): Promise<{ data?: any; response?: Response }> => {
  const contentType = (req.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (contentType !== "application/json") return { response: oauthError("unsupported_media_type", 415) };
  const declared = Number(req.headers.get("content-length") || "0");
  if (declared > maxBytes) return { response: oauthError("request_too_large", 413) };
  const raw = await req.text();
  if (encoder.encode(raw).byteLength > maxBytes) return { response: oauthError("request_too_large", 413) };
  try {
    const data = JSON.parse(raw);
    if (!data || typeof data !== "object" || Array.isArray(data)) return { response: oauthError("invalid_request") };
    return { data };
  } catch { return { response: oauthError("invalid_json") }; }
};
const readFormBody = async (req: Request, maxBytes = 8192): Promise<{ data?: URLSearchParams; response?: Response }> => {
  const contentType = (req.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (contentType !== "application/x-www-form-urlencoded") return { response: oauthError("unsupported_media_type", 415) };
  const declared = Number(req.headers.get("content-length") || "0");
  if (declared > maxBytes) return { response: oauthError("request_too_large", 413) };
  const raw = await req.text();
  if (encoder.encode(raw).byteLength > maxBytes) return { response: oauthError("request_too_large", 413) };
  return { data: new URLSearchParams(raw) };
};
const randomToken = (bytes = 32) => {
  const b = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...b)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
};
const hash = async (value: string) => {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return [...new Uint8Array(digest)].map(x => x.toString(16).padStart(2,"0")).join("");
};
async function audit(action: string, outcome: "success" | "denied" | "error", userId: string | null, clientId: string | null, metadata: Record<string,unknown> = {}) {
  const { error } = await db.from("external_ai_audit_logs").insert({
    action, outcome, user_id: userId, client_id: clientId, metadata,
  });
  if (error) throw error;
}
async function rateLimit(req: Request, bucket: string, limit: number, seconds: number, subject = "") {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
  const key = await hash(bucket + ":" + (subject || ip));
  const { data, error } = await db.rpc("external_ai_consume_rate_limit", {
    p_bucket_key: key, p_limit: limit, p_window_seconds: seconds,
  });
  if (error) throw error;
  return data === true;
}
const limited = () => json({ error: "rate_limited" }, 429, { "retry-after": "60" });

// OAuth redirect URIs may be HTTPS web callbacks or native-app loopback callbacks.
// Loopback HTTP is limited to localhost / IPv4 / IPv6 loopback; exact URI matching
// is still enforced at authorization time.
const validRedirectUri = (value: string) => {
  try {
    const u = new URL(value);
    if (u.username || u.password || u.hash) return false;
    if (u.protocol === "https:") return true;
    if (u.protocol !== "http:") return false;
    const host = u.hostname.toLowerCase();
    return host === "localhost" || host === "127.0.0.1" || host === "[::1]";
  } catch { return false; }
};
const signedInUser = async (req: Request) => {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  const userClient = createClient(SUPABASE_URL, ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { data, error } = await userClient.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
};
const userIsEligible = async (userId: string) => {
  const { data, error } = await db.auth.admin.getUserById(userId);
  if (error || !data.user || !data.user.email_confirmed_at || data.user.app_metadata?.role === "admin") return false;
  const { data: acks, error: ackError } = await db.from("account_access_acknowledgements")
    .select("purpose,notice_version").eq("user_id", userId).eq("notice_version", "2026-12-27-v5");
  if (ackError) throw ackError;
  const purposes = new Set((acks || []).map((x: any) => x.purpose));
  return purposes.has("privacy_notice") && purposes.has("identity_email_use");
};
const userFromRequest = async (req: Request) => {
  const user = await signedInUser(req);
  if (!user || !await userIsEligible(user.id)) return null;
  return user;
};
const clientById = async (clientId: string) => {
  const { data, error } = await db.from("external_ai_oauth_clients").select("*")
    .eq("client_id", clientId).is("disabled_at", null).maybeSingle();
  if (error) throw error;
  return data;
};
const base64url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
const pkceChallenge = async (verifier: string) => base64url(new Uint8Array(await crypto.subtle.digest("SHA-256", encoder.encode(verifier))));
const validDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value+"T00:00:00Z")) && new Date(value+"T00:00:00Z").toISOString().slice(0,10)===value;

async function registerClient(req: Request) {
  if (!await rateLimit(req,"register",10,3600)) return limited();
  const parsed = await readJsonBody(req, 16_384);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  const name = String(body.client_name || "").trim().slice(0,100);
  const redirects = Array.isArray(body.redirect_uris) ? body.redirect_uris : [];
  if (!name || !redirects.length || redirects.length > 10 || !redirects.every((x: unknown) => typeof x === "string" && validRedirectUri(x))) {
    return oauthError("invalid_client_metadata");
  }
  if ((body.token_endpoint_auth_method || "none") !== "none") return oauthError("invalid_client_metadata");
  if (body.grant_types && JSON.stringify(body.grant_types) !== JSON.stringify(["authorization_code","refresh_token"])) return oauthError("invalid_client_metadata");
  if (body.response_types && JSON.stringify(body.response_types) !== JSON.stringify(["code"])) return oauthError("invalid_client_metadata");
  const clientId = crypto.randomUUID();
  const { error } = await db.from("external_ai_oauth_clients").insert({
    client_id: clientId, client_name: name, redirect_uris: redirects,
    grant_types: ["authorization_code","refresh_token"], response_types: ["code"],
    token_endpoint_auth_method: "none",
  });
  if (error) throw error;
  await audit("client_registered","success",null,clientId,{redirect_uri_count:redirects.length});
  return json({
    client_id: clientId, client_name: name, redirect_uris: redirects,
    grant_types: ["authorization_code","refresh_token"], response_types: ["code"],
    token_endpoint_auth_method: "none", scope: "mesai:read",
  }, 201);
}

async function authorize(req: Request, url: URL) {
  if (!await rateLimit(req,"authorize",30,300)) return limited();
  const clientId = url.searchParams.get("client_id") || "";
  if (!await rateLimit(req,"authorize-client",30,300,clientId)) return limited();
  const redirectUri = url.searchParams.get("redirect_uri") || "";
  const state = url.searchParams.get("state") || "";
  const challenge = url.searchParams.get("code_challenge") || "";
  const method = url.searchParams.get("code_challenge_method") || "";
  const scope = url.searchParams.get("scope") || "mesai:read";
  const resource = url.searchParams.get("resource");
  if (resource && resource !== EDGE + "/mcp") return oauthError("invalid_target");
  if (url.searchParams.get("response_type") !== "code" || !state || state.length > 512 ||
      !/^[A-Za-z0-9_-]{43,128}$/.test(challenge) || method !== "S256" || scope !== "mesai:read") {
    return oauthError("invalid_request");
  }
  const client = await clientById(clientId);
  if (!client || !client.redirect_uris.includes(redirectUri)) return oauthError("invalid_client_or_redirect_uri");
  const requestId = crypto.randomUUID();
  const { error } = await db.from("external_ai_oauth_requests").insert({
    request_id: requestId, client_id: clientId, redirect_uri: redirectUri, state,
    code_challenge: challenge, code_challenge_method: "S256", scope,
    expires_at: new Date(Date.now() + 10 * 60_000).toISOString(),
  });
  if (error) throw error;
  await audit("authorization_requested","success",null,clientId,{scope});
  return new Response(null,{status:302,headers:{...cors,"location":SITE + "/oauth/consent/?request_id=" + encodeURIComponent(requestId),"cache-control":"no-store"}});
}

async function consentDetails(req: Request) {
  if (!await rateLimit(req,"consent-details",20,300)) return limited();
  const user = await userFromRequest(req);
  if (!user) return oauthError("login_or_account_approval_required", 403);
  if (!await rateLimit(req,"consent-details-user",20,300,user.id)) return limited();
  const parsed = await readJsonBody(req, 4_096);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  const { data: request, error } = await db.from("external_ai_oauth_requests").select("*")
    .eq("request_id", String(body.request_id || "")).eq("status","pending").gt("expires_at",new Date().toISOString()).maybeSingle();
  if (error) throw error;
  if (!request) return oauthError("authorization_request_expired", 410);
  const client = await clientById(request.client_id);
  if (!client) return oauthError("client_unavailable", 400);
  return json({
    client_name: client.client_name, redirect_uri: request.redirect_uri,
    scope: "mesai:read", data_access: ["Kendi vardiya kayıtların (shift_days)","Kendi vardiya ayarların (user_settings)"],
    restrictions: ["Sadece okuma","Kayıt ekleme/değiştirme/silme yok","Yedek, profil, finans, bildirim ve yönetici verisi yok"],
  });
}

async function consentDecision(req: Request, approve: boolean) {
  if (!await rateLimit(req,approve?"consent-approve":"consent-deny",10,300)) return limited();
  const user = await userFromRequest(req);
  if (!user) return oauthError("login_or_account_approval_required", 403);
  if (!await rateLimit(req,approve?"consent-approve-user":"consent-deny-user",10,300,user.id)) return limited();
  const parsed = await readJsonBody(req, 4_096);
  if (parsed.response) return parsed.response;
  const body = parsed.data;
  const requestId = String(body.request_id || "");
  const { data: request, error } = await db.from("external_ai_oauth_requests").select("*")
    .eq("request_id",requestId).eq("status","pending").gt("expires_at",new Date().toISOString()).maybeSingle();
  if (error) throw error;
  if (!request) return oauthError("authorization_request_expired",410);
  const client = await clientById(request.client_id);
  if (!client || !client.redirect_uris.includes(request.redirect_uri)) return oauthError("client_unavailable",400);
  let code: string | null = null;
  if (approve) {
    code = randomToken(32);
    const { error: codeError } = await db.from("external_ai_oauth_codes").insert({
      code_hash: await hash(code), client_id: request.client_id, user_id: user.id,
      redirect_uri: request.redirect_uri, code_challenge: request.code_challenge,
      scope: "mesai:read", expires_at: new Date(Date.now()+90_000).toISOString(),
    });
    if (codeError) throw codeError;
  }
  const { data: updated, error: updateError } = await db.from("external_ai_oauth_requests")
    .update({status: approve ? "approved":"denied", user_id:user.id})
    .eq("request_id",requestId).eq("status","pending").select("request_id").maybeSingle();
  if (updateError) throw updateError;
  if (!updated) {
    if (code) await db.from("external_ai_oauth_codes").delete().eq("code_hash",await hash(code));
    return oauthError("authorization_request_already_used",409);
  }
  await audit(approve?"consent_approved":"consent_denied",approve?"success":"denied",user.id,request.client_id,{scope:"mesai:read"});
  const target = new URL(request.redirect_uri);
  if (approve) target.searchParams.set("code",code!);
  else target.searchParams.set("error","access_denied");
  target.searchParams.set("state",request.state);
  return json({redirect_url:target.toString()});
}

async function listConnections(req: Request) {
  if (!await rateLimit(req,"connections-list",20,300)) return limited();
  const user = await signedInUser(req);
  if (!user) return oauthError("login_or_account_approval_required",403);
  if (!await rateLimit(req,"connections-list-user",20,300,user.id)) return limited();
  const {data:tokens,error}=await db.from("external_ai_oauth_tokens").select("client_id,expires_at")
    .eq("user_id",user.id).eq("token_type","refresh").is("revoked_at",null).gt("expires_at",new Date().toISOString());
  if(error) throw error;
  const ids=[...new Set((tokens||[]).map((x:any)=>x.client_id))];
  if(!ids.length) return json({connections:[]});
  const {data:clients,error:clientError}=await db.from("external_ai_oauth_clients")
    .select("client_id,client_name").in("client_id",ids);
  if(clientError) throw clientError;
  return json({connections:(clients||[]).map((c:any)=>({
    client_id:c.client_id,client_name:c.client_name,
    expires_at:(tokens||[]).filter((t:any)=>t.client_id===c.client_id).reduce((max:string,t:any)=>t.expires_at>max?t.expires_at:max,""),
  }))});
}

async function revokeConnection(req: Request) {
  if (!await rateLimit(req,"connections-revoke",10,300)) return limited();
  const user = await signedInUser(req);
  if (!user) return oauthError("login_or_account_approval_required",403);
  if (!await rateLimit(req,"connections-revoke-user",10,300,user.id)) return limited();
  const parsed = await readJsonBody(req, 4_096);
  if (parsed.response) return parsed.response;
  const body = parsed.data, clientId=String(body.client_id||"");
  if(!clientId) return oauthError("invalid_request");
  const {data:client}=await db.from("external_ai_oauth_clients").select("client_id")
    .eq("client_id",clientId).maybeSingle();
  if(!client) return oauthError("client_not_found",404);
  const {data:revoked,error}=await db.from("external_ai_oauth_tokens")
    .update({revoked_at:new Date().toISOString()}).eq("user_id",user.id).eq("client_id",clientId)
    .is("revoked_at",null).select("token_hash");
  if(error) throw error;
  await audit("user_revoked_client","success",user.id,clientId,{revoked_token_count:(revoked||[]).length});
  return json({revoked:true});
}

async function issueTokens(clientId: string,userId: string,familyId = crypto.randomUUID()) {
  const access = randomToken(), refresh = randomToken();
  const accessHash = await hash(access), refreshHash = await hash(refresh);
  const now = Date.now();
  const rows = [
    {token_hash:accessHash,token_type:"access",client_id:clientId,user_id:userId,family_id:familyId,scope:"mesai:read",expires_at:new Date(now+15*60_000).toISOString()},
    {token_hash:refreshHash,token_type:"refresh",client_id:clientId,user_id:userId,family_id:familyId,scope:"mesai:read",expires_at:new Date(now+30*24*60*60_000).toISOString()},
  ];
  const {error}=await db.from("external_ai_oauth_tokens").insert(rows);
  if(error) throw error;
  return {access_token:access,token_type:"Bearer",expires_in:900,refresh_token:refresh,scope:"mesai:read"};
}

async function tokenEndpoint(req: Request) {
  if (!await rateLimit(req,"token",30,300)) return limited();
  const parsed = await readFormBody(req);
  if (parsed.response) return parsed.response;
  const p=parsed.data!;
  const grant=p.get("grant_type");
  const clientId=p.get("client_id")||"";
  if (!await rateLimit(req,"token-client",30,300,clientId)) return limited();
  const client=await clientById(clientId);
  if(!client) return oauthError("invalid_client",401);
  if(grant==="authorization_code"){
    const code=p.get("code")||"", redirect=p.get("redirect_uri")||"", verifier=p.get("code_verifier")||"";
    const resource=p.get("resource");
    if(resource && resource!==EDGE+"/mcp") return oauthError("invalid_target");
    if(verifier.length<43||verifier.length>128||!client.redirect_uris.includes(redirect)) return oauthError("invalid_grant");
    const codeHash=await hash(code);
    const {data:candidate,error:candidateError}=await db.from("external_ai_oauth_codes").select("*")
      .eq("code_hash",codeHash).eq("client_id",clientId).eq("redirect_uri",redirect).is("used_at",null)
      .gt("expires_at",new Date().toISOString()).maybeSingle();
    if(candidateError) throw candidateError;
    if(!candidate||await pkceChallenge(verifier)!==candidate.code_challenge) return oauthError("invalid_grant");
    const {data:consumed,error}=await db.from("external_ai_oauth_codes").update({used_at:new Date().toISOString()})
      .eq("code_hash",codeHash).eq("client_id",clientId).eq("redirect_uri",redirect).is("used_at",null)
      .gt("expires_at",new Date().toISOString()).select("*").maybeSingle();
    if(error) throw error;
    if(!consumed) return oauthError("invalid_grant");
    const issued=await issueTokens(clientId,consumed.user_id);
    await audit("authorization_code_exchanged","success",consumed.user_id,clientId,{scope:"mesai:read"});
    return json(issued);
  }
  if(grant==="refresh_token"){
    const resource=p.get("resource");
    if(resource && resource!==EDGE+"/mcp") return oauthError("invalid_target");
    const old=p.get("refresh_token")||"", oldHash=await hash(old);
    const {data:known,error:knownError}=await db.from("external_ai_oauth_tokens").select("*")
      .eq("token_hash",oldHash).eq("token_type","refresh").eq("client_id",clientId).maybeSingle();
    if(knownError) throw knownError;
    if(!known || new Date(known.expires_at).getTime()<=Date.now()) return oauthError("invalid_grant");
    if(!await userIsEligible(known.user_id)){
      await db.from("external_ai_oauth_tokens").update({revoked_at:new Date().toISOString()})
        .eq("family_id",known.family_id).eq("client_id",clientId).is("revoked_at",null);
      await audit("refresh_denied_account_ineligible","denied",known.user_id,clientId,{});
      return oauthError("invalid_grant");
    }
    const access=randomToken();
    const accessHash=await hash(access);
    const now=Date.now();
    const {data:refreshResult,error:refreshError}=await db.rpc("external_ai_persist_refresh_token",{
      p_refresh_hash:oldHash,p_client_id:clientId,p_access_hash:accessHash,
      p_access_expires_at:new Date(now+15*60_000).toISOString(),
      p_refresh_expires_at:new Date(now+30*24*60*60_000).toISOString(),
    });
    if(refreshError) throw refreshError;
    const result=Array.isArray(refreshResult)?refreshResult[0]:refreshResult;
    if(!result||result.outcome!=="refreshed") return oauthError("invalid_grant");
    await audit("refresh_token_persisted","success",result.user_id,clientId,{});
    // Google Connected Apps requires the exact same refresh token on refresh.
    return json({access_token:access,token_type:"Bearer",expires_in:900,refresh_token:old,scope:"mesai:read"});
  }
  return oauthError("unsupported_grant_type");
}

async function revoke(req: Request) {
  if (!await rateLimit(req,"revoke",20,300)) return limited();
  const parsed = await readFormBody(req);
  if (parsed.response) return parsed.response;
  const p=parsed.data!, raw=p.get("token")||"", tokenHash=await hash(raw);
  const {data:token}=await db.from("external_ai_oauth_tokens").select("family_id,client_id,user_id")
    .eq("token_hash",tokenHash).maybeSingle();
  if(token){
    await db.from("external_ai_oauth_tokens").update({revoked_at:new Date().toISOString()})
      .eq("family_id",token.family_id).eq("client_id",token.client_id).is("revoked_at",null);
    await audit("token_family_revoked","success",token.user_id,token.client_id,{});
  }
  return new Response(null,{status:200,headers:cors});
}

async function authenticatedToken(req: Request) {
  const auth=req.headers.get("authorization")||"";
  if(!auth.startsWith("Bearer ")) return null;
  const tokenHash=await hash(auth.slice(7));
  const {data,error}=await db.from("external_ai_oauth_tokens").select("token_hash,client_id,user_id,family_id,scope,expires_at")
    .eq("token_hash",tokenHash).eq("token_type","access").is("revoked_at",null)
    .gt("expires_at",new Date().toISOString()).maybeSingle();
  if(error) throw error;
  if(!data) return null;
  if(!await userIsEligible(data.user_id)){
    await db.from("external_ai_oauth_tokens").update({revoked_at:new Date().toISOString()})
      .eq("family_id",data.family_id).eq("client_id",data.client_id).is("revoked_at",null);
    await audit("access_denied_account_ineligible","denied",data.user_id,data.client_id,{});
    return null;
  }
  const client = await clientById(data.client_id);
  if (!client) return null;
  await db.from("external_ai_oauth_tokens").update({last_used_at:new Date().toISOString()}).eq("token_hash",tokenHash);
  return data;
}

const readOnlyAnnotations = { readOnlyHint: true, destructiveHint: false, openWorldHint: false };
const tools = [
  {name:"who_am_i",title:"Check Mesai Takip connection",description:"Confirm that this Mesai Takip connection is active and read-only. No account identifier or secret is exposed.",inputSchema:{type:"object",properties:{},additionalProperties:false},annotations:readOnlyAnnotations},
  {name:"list_my_shift_days",title:"Read my shift records",description:"Read only your own shift records within a maximum 366-day date range. Dates must use YYYY-MM-DD.",inputSchema:{type:"object",properties:{start_date:{type:"string",pattern:"^\\d{4}-\\d{2}-\\d{2}$"},end_date:{type:"string",pattern:"^\\d{4}-\\d{2}-\\d{2}$"}},required:["start_date","end_date"],additionalProperties:false},annotations:readOnlyAnnotations},
  {name:"get_my_schedule_settings",title:"Read my shift settings",description:"Read only your own shift schedule settings.",inputSchema:{type:"object",properties:{},additionalProperties:false},annotations:readOnlyAnnotations},
];

async function mcp(req: Request) {
  if (!await rateLimit(req,"mcp",120,60)) return limited();
  const auth=await authenticatedToken(req);
  if(!auth) return json({jsonrpc:"2.0",error:{code:-32001,message:"Unauthorized"},id:null},401,{"www-authenticate":'Bearer resource_metadata="'+EDGE+'/.well-known/oauth-protected-resource"'});
  if (!await rateLimit(req,"mcp-user",120,60,auth.user_id+":"+auth.client_id)) return limited();
  const parsed = await readJsonBody(req, 32_768);
  if (parsed.response) return parsed.response;
  const body=parsed.data;
  if(!body||body.jsonrpc!=="2.0"||typeof body.method!=="string") return json({jsonrpc:"2.0",error:{code:-32600,message:"Invalid Request"},id:body?.id??null},400);
  if(body.method==="notifications/initialized"||body.method==="notifications/cancelled") return new Response(null,{status:202,headers:cors});
  if(body.method==="initialize") {
    const requested = body.params?.protocolVersion;
    const protocolVersion = requested === "2025-11-25" ? "2025-11-25" : "2025-03-26";
    return json({jsonrpc:"2.0",id:body.id,result:{protocolVersion,capabilities:{tools:{}},serverInfo:{name:"mesai-takip",version:"1.0.1"},instructions:"Read-only access to the authenticated user's own Mesai Takip shift records and schedule settings. Never infer or request another user's records."}});
  }
  if(body.method==="ping") return json({jsonrpc:"2.0",id:body.id,result:{}});
  if(body.method==="tools/list") return json({jsonrpc:"2.0",id:body.id,result:{tools}});
  if(body.method==="tools/call"){
    const name=body.params?.name, args=body.params?.arguments||{};
    let result:any;
    if(name==="who_am_i"){
      result={connected:true,access:"read-only"};
      await audit("mcp_who_am_i","success",auth.user_id,auth.client_id,{});
    } else if(name==="list_my_shift_days"){
      const start=String(args.start_date||""),end=String(args.end_date||"");
      if(!validDate(start)||!validDate(end)||start>end) return json({jsonrpc:"2.0",id:body.id,result:{isError:true,content:[{type:"text",text:"Geçersiz tarih aralığı."}]}});
      const days=(Date.parse(end+"T00:00:00Z")-Date.parse(start+"T00:00:00Z"))/86400000;
      if(!Number.isFinite(days)||days>365) return json({jsonrpc:"2.0",id:body.id,result:{isError:true,content:[{type:"text",text:"Tarih aralığı en fazla 366 gün olabilir."}]}});
      const {data,error}=await db.from("shift_days").select("work_date,shift_type,work_duration_hours,extra_shift_hours,note,meal_allowance,attended,extra_shift_type,start_time,end_time,crosses_midnight,lunch_allowance,evening_allowance,night_allowance").eq("user_id",auth.user_id).gte("work_date",start).lte("work_date",end).order("work_date",{ascending:true}).limit(500);
      if(error) throw error;
      result={records:data||[],count:(data||[]).length};
      await audit("mcp_list_my_shift_days","success",auth.user_id,auth.client_id,{start_date:start,end_date:end,count:(data||[]).length});
    } else if(name==="get_my_schedule_settings"){
      const {data,error}=await db.from("user_settings").select("cycle_anchor_date,cycle_anchor_shift,payroll_start_day,monthly_target_hours,default_work_hours,schedule_model,schedule_pattern,schedule_start_date,day_shift_start,day_shift_end,night_shift_start,night_shift_end,schedule_workdays,schedule_break_minutes,payroll_end_day,work_period_start_day,work_period_end_day,meal_period_start_day,meal_period_end_day").eq("user_id",auth.user_id).maybeSingle();
      if(error) throw error;
      result=data||{};
      await audit("mcp_get_my_schedule_settings","success",auth.user_id,auth.client_id,{found:!!data});
    } else {
      return json({jsonrpc:"2.0",id:body.id,error:{code:-32602,message:"Unknown tool"}});
    }
    return json({jsonrpc:"2.0",id:body.id,result:{content:[{type:"text",text:JSON.stringify(result)}]}});
  }
  return json({jsonrpc:"2.0",id:body.id,error:{code:-32601,message:"Method not found"}});
}

Deno.serve(async (req: Request) => {
  if(req.method==="OPTIONS") return new Response(null,{status:204,headers:cors});
  const url=new URL(req.url); const marker="/external-ai-broker"; const markerAt=url.pathname.indexOf(marker); const rawPath=markerAt>=0?url.pathname.slice(markerAt+marker.length):url.pathname; const path=rawPath.startsWith("/")?rawPath.slice(1):rawPath;
  try{
    if(path===".well-known/oauth-authorization-server") return json({
      issuer:EDGE,authorization_endpoint:EDGE+"/oauth/authorize",token_endpoint:EDGE+"/oauth/token",
      registration_endpoint:EDGE+"/oauth/register",revocation_endpoint:EDGE+"/oauth/revoke",
      response_types_supported:["code"],grant_types_supported:["authorization_code","refresh_token"],
      code_challenge_methods_supported:["S256"],token_endpoint_auth_methods_supported:["none"],
      scopes_supported:["mesai:read"],resource_parameter_supported:true,service_documentation:SITE,
    });
    if(path===".well-known/oauth-protected-resource"||path==="mcp/.well-known/oauth-protected-resource") return json({
      resource:EDGE+"/mcp",authorization_servers:[EDGE],scopes_supported:["mesai:read"],bearer_methods_supported:["header"],
    });
    if(path==="oauth/register"&&req.method==="POST") return await registerClient(req);
    if(path==="oauth/authorize"&&req.method==="GET") return await authorize(req,url);
    if(path==="oauth/consent/details"&&req.method==="POST") return await consentDetails(req);
    if(path==="oauth/consent/approve"&&req.method==="POST") return await consentDecision(req,true);
    if(path==="oauth/consent/deny"&&req.method==="POST") return await consentDecision(req,false);
    if(path==="oauth/consent/connections"&&req.method==="POST") return await listConnections(req);
    if(path==="oauth/consent/revoke-client"&&req.method==="POST") return await revokeConnection(req);
    if(path==="oauth/token"&&req.method==="POST") return await tokenEndpoint(req);
    if(path==="oauth/revoke"&&req.method==="POST") return await revoke(req);
    if(path==="mcp"&&req.method==="POST") return await mcp(req);
    if(path==="mcp"&&req.method==="GET") return new Response("SSE stream is not supported; use Streamable HTTP POST.",{status:405,headers:{...cors,"content-type":"text/plain"}});
    return oauthError("not_found",404);
  }catch(error){
    console.error("external-ai-broker failure",error instanceof Error?error.message:"unknown");
    return oauthError("server_error",500);
  }
});
