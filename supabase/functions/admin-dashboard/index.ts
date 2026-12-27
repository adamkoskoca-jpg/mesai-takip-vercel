import { createClient } from "npm:@supabase/supabase-js@2";

const RATE_LIMIT_MAX = 60;
const RATE_LIMIT_WINDOW_MS = 60_000;
const MAX_PAGE_SIZE = 100;
const DEFAULT_PAGE_SIZE = 50;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALLOWED_ACTIONS = new Set([
  "overview", "user_action", "create_announcement", "toggle_announcement",
  "security", "announcements", "timesheets", "update_feedback", "update_deletion_request",
]);
const USER_OPERATIONS = new Set(["block", "block_temp", "save_note", "unblock", "reset_password"]);
// Sayaç örnek (instance) belleğinde tutulur; örnek başına 60 istek/dakika sınırıdır.
const rateBuckets = new Map<string, { start: number; count: number }>();
function hitRateLimit(key: string): { allowed: boolean; retryAfter: number } {
  const now = Date.now();
  if (rateBuckets.size > 2000) {
    for (const [k, v] of rateBuckets) {
      if (now - v.start >= RATE_LIMIT_WINDOW_MS) rateBuckets.delete(k);
    }
  }
  const entry = rateBuckets.get(key);
  if (!entry || now - entry.start >= RATE_LIMIT_WINDOW_MS) {
    rateBuckets.set(key, { start: now, count: 1 });
    return { allowed: true, retryAfter: 0 };
  }
  entry.count += 1;
  if (entry.count > RATE_LIMIT_MAX) {
    return { allowed: false, retryAfter: Math.max(1, Math.ceil((entry.start + RATE_LIMIT_WINDOW_MS - now) / 1000)) };
  }
  return { allowed: true, retryAfter: 0 };
}
function parsePagination(body: Record<string, any>, defaultPageSize = DEFAULT_PAGE_SIZE): { page: number; pageSize: number; error: string | null } {
  const rawPage = body.page;
  const rawSize = body.page_size;
  if (typeof rawPage === "boolean" || typeof rawSize === "boolean") {
    return { page: 1, pageSize: defaultPageSize, error: "Sayfa bilgileri geçersiz." };
  }
  const page = rawPage === undefined || rawPage === null || rawPage === "" ? 1 : Number(rawPage);
  const pageSize = rawSize === undefined || rawSize === null || rawSize === "" ? defaultPageSize : Number(rawSize);
  if (!Number.isInteger(page) || page < 1) return { page: 1, pageSize: defaultPageSize, error: "Sayfa numarası 1 veya daha büyük bir tam sayı olmalı." };
  if (page > 100000) return { page: 1, pageSize: defaultPageSize, error: "Sayfa numarası çok büyük." };
  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > MAX_PAGE_SIZE) {
    return { page: 1, pageSize: defaultPageSize, error: `Sayfa boyutu 1 ile ${MAX_PAGE_SIZE} arasında bir tam sayı olmalı.` };
  }
  return { page, pageSize, error: null };
}
const hasPagingParams = (body: Record<string, any>) => body.page !== undefined || body.page_size !== undefined;

const ALLOWED_ORIGINS = new Set([
  "https://mesaitakip.net.tr",
  "https://www.mesaitakip.net.tr",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

Deno.serve(async (req) => {
  const requestOrigin = req.headers.get("Origin") || "";
  const cors: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
  if (ALLOWED_ORIGINS.has(requestOrigin)) cors["Access-Control-Allow-Origin"] = requestOrigin;
  const respond = (body: unknown, status = 200, extraHeaders: Record<string, string> = {}) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...cors, "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...extraHeaders },
    });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return respond({ error: "Yalnızca POST istekleri kabul edilir." }, 405);
  const forwarded = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const clientIp = forwarded || (req.headers.get("x-real-ip") || "").trim() || "bilinmeyen";
  const ipLimit = hitRateLimit("ip:" + clientIp);
  if (!ipLimit.allowed) {
    return respond({ error: "Çok fazla istek gönderildi. Lütfen biraz bekleyip tekrar deneyin." }, 429, { "Retry-After": String(ipLimit.retryAfter) });
  }
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const anon = Deno.env.get("SUPABASE_ANON_KEY");
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !anon || !service) {
      console.error("admin-dashboard yapılandırması eksik");
      return respond({ error: "Sunucu yapılandırması eksik. Lütfen yöneticinize bildirin." }, 500);
    }
    const authMatch = (req.headers.get("Authorization") || "").match(/^Bearer\s+(\S+)$/i);
    const token = authMatch ? authMatch[1] : "";
    if (!token) return respond({ error: "Oturum doğrulanamadı. Lütfen yeniden giriş yap." }, 401);
    const authClient = createClient(url, anon);
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    const actor = authData?.user || null;
    if (authError || !actor) return respond({ error: "Oturum geçersiz veya süresi dolmuş. Lütfen yeniden giriş yap." }, 401);
    if (actor.app_metadata?.role !== "admin") return respond({ error: "Yönetici yetkisi gerekli." }, 403);
    const userLimit = hitRateLimit("user:" + actor.id);
    if (!userLimit.allowed) {
      return respond({ error: "Çok fazla istek gönderildi. Lütfen biraz bekleyip tekrar deneyin." }, 429, { "Retry-After": String(userLimit.retryAfter) });
    }

    const db = createClient(url, service);
    const rawBody = await req.json().catch(() => null);
    if (!rawBody || typeof rawBody !== "object" || Array.isArray(rawBody)) {
      return respond({ error: "İstek gövdesi geçersiz. Lütfen geçerli bir JSON gönderin." }, 400);
    }
    const body = rawBody as Record<string, any>;
    if (typeof body.action !== "string" || !ALLOWED_ACTIONS.has(body.action)) {
      return respond({ error: "Bilinmeyen işlem adı. Lütfen desteklenen bir işlem seçin." }, 400);
    }
    const audit = async (action: string, targetUserId: string | null, targetEmail: string | null, details: Record<string, unknown> = {}) => {
      const { error } = await db.from("admin_audit_log").insert({
        actor_user_id: actor.id, action, target_user_id: targetUserId,
        target_email: targetEmail, details,
      });
      if (error) console.error("audit log error:", error.message || String(error));
    };

    if (body.action === "user_action") {
      const userId = String(body.user_id || "");
      const operation = String(body.operation || "");
      if (!operation || !USER_OPERATIONS.has(operation)) return respond({ error: "Geçersiz kullanıcı işlemi." }, 400);
      if (!UUID_PATTERN.test(userId)) return respond({ error: "Kullanıcı seçilmedi veya kullanıcı kimliği geçersiz." }, 400);
      if (userId === actor.id) return respond({ error: "Kendi yönetici hesabınızı bu panelden engelleyemezsiniz." }, 400);

      const { data: targetData, error: targetError } = await db.auth.admin.getUserById(userId);
      if (targetError || !targetData.user) return respond({ error: "Kullanıcı bulunamadı." }, 404);
      const target = targetData.user;
      if (target.app_metadata?.role === "admin") return respond({ error: "Yönetici hesabı bu işlemle değiştirilemez." }, 403);

      if (operation === "block") {
        const { error } = await db.auth.admin.updateUserById(userId, { ban_duration: "876000h" });
        if (error) throw error;
        await audit("user_blocked", userId, target.email || null, { duration: "permanent" });
        return respond({ success: true, message: "Kullanıcı kalıcı olarak engellendi." });
      }
      if (operation === "block_temp") {
        const days = Number(body.days);
        if (![1, 7, 30].includes(days)) return respond({ error: "Geçici engel süresi 1, 7 veya 30 gün olmalı." }, 400);
        const { error } = await db.auth.admin.updateUserById(userId, { ban_duration: days + "d" });
        if (error) throw error;
        await audit("user_temp_blocked", userId, target.email || null, { days });
        return respond({ success: true, message: "Kullanıcı " + days + " gün engellendi." });
      }
      if (operation === "save_note") {
        const note = String(body.note || "").slice(0, 2000);
        const { error } = await db.from("admin_user_notes").upsert({
          user_id: userId, note, updated_by: actor.id, updated_at: new Date().toISOString()
        }, { onConflict: "user_id" });
        if (error) throw error;
        await audit("user_note_updated", userId, target.email || null, { note_length: note.length });
        return respond({ success: true, message: "Yönetici notu kaydedildi." });
      }
      if (operation === "unblock") {
        const { error } = await db.auth.admin.updateUserById(userId, { ban_duration: "none" });
        if (error) throw error;
        await audit("user_unblocked", userId, target.email || null);
        return respond({ success: true, message: "Kullanıcının engeli kaldırıldı." });
      }
      if (operation === "reset_password") {
        if (!target.email) return respond({ error: "Kullanıcının e-posta adresi bulunamadı." }, 400);
        const appUrl = Deno.env.get("APP_URL") || (ALLOWED_ORIGINS.has(requestOrigin) ? requestOrigin.replace(/\/+$/, "") + "/" : "");
        const { error } = await authClient.auth.resetPasswordForEmail(target.email, appUrl ? { redirectTo: appUrl } : {});
        if (error) throw error;
        await audit("password_reset_sent", userId, target.email);
        return respond({ success: true, message: "Şifre yenileme e-postası gönderildi." });
      }
      return respond({ error: "Geçersiz kullanıcı işlemi." }, 400);
    }

    if (body.action === "update_deletion_request") {
      const requestId = String(body.request_id || "");
      const status = String(body.status || "");
      const note = String(body.admin_note || "").slice(0, 2000);
      if (!UUID_PATTERN.test(requestId)) return respond({ error: "Silme talebi kimliği geçersiz." }, 400);
      if (!["received", "reviewing", "partially_completed", "completed", "rejected"].includes(status)) return respond({ error: "Talep durumu geçersiz." }, 400);
      const { data: current, error: readError } = await db.from("data_deletion_requests")
        .select("id,user_id,status").eq("id", requestId).maybeSingle();
      if (readError) throw readError;
      if (!current) return respond({ error: "Silme talebi bulunamadı." }, 404);
      const now = new Date().toISOString();
      const { data, error } = await db.from("data_deletion_requests").update({
        status, admin_note: note || null, updated_at: now,
        completed_at: status === "completed" ? now : null
      }).eq("id", requestId).select("id,status,updated_at,completed_at").single();
      if (error) throw error;
      await audit("data_deletion_request_updated", current.user_id, null, { request_id: requestId, status });
      return respond({ data, message: "Silme talebi durumu güncellendi." });
    }

    if (body.action === "create_announcement") {
      const title = String(body.title || "").trim().slice(0, 120);
      const message = String(body.message || "").trim().slice(0, 2000);
      const targetUserId = body.target_user_id ? String(body.target_user_id) : null;
      if (targetUserId && !UUID_PATTERN.test(targetUserId)) return respond({ error: "Hedef kullanıcı kimliği geçersiz." }, 400);
      let expiresAt: string | null = null;
      if (body.expires_at !== undefined && body.expires_at !== null && body.expires_at !== "") {
        const parsedExpiry = new Date(body.expires_at);
        if (Number.isNaN(parsedExpiry.getTime())) return respond({ error: "Bitiş tarihi geçersiz." }, 400);
        expiresAt = parsedExpiry.toISOString();
      }
      if (title.length < 3 || message.length < 5) return respond({ error: "Başlık en az 3, duyuru metni en az 5 karakter olmalı." }, 400);
      if (targetUserId) {
        const { data: targetData, error: targetError } = await db.auth.admin.getUserById(targetUserId);
        if (targetError || !targetData.user) return respond({ error: "Hedef kullanıcı bulunamadı." }, 404);
      }
      if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) return respond({ error: "Bitiş tarihi gelecekte olmalı." }, 400);
      const { data, error } = await db.from("admin_announcements").insert({
        title, body: message, target_user_id: targetUserId, created_by: actor.id,
        expires_at: expiresAt, is_active: true
      }).select().single();
      if (error) throw error;
      await audit("announcement_created", targetUserId, null, { announcement_id: data.id, title, targeted: !!targetUserId });
      return respond({ data, message: "Duyuru oluşturuldu." });
    }

    if (body.action === "toggle_announcement") {
      const id = String(body.id || "");
      if (!UUID_PATTERN.test(id)) return respond({ error: "Duyuru seçilmedi veya duyuru kimliği geçersiz." }, 400);
      const { data: current, error: readError } = await db.from("admin_announcements").select("id,is_active,title,target_user_id").eq("id", id).single();
      if (readError) throw readError;
      const { data, error } = await db.from("admin_announcements").update({ is_active: !current.is_active }).eq("id", id).select().single();
      if (error) throw error;
      await audit("announcement_toggled", current.target_user_id || null, null, { announcement_id: id, is_active: data.is_active });
      return respond({ data, message: data.is_active ? "Duyuru yayına alındı." : "Duyuru pasife alındı." });
    }

    if (body.action === "security") {
      const [{ data: authUsers, error: usersError }, { data: adminLogs, error: logsError }, { data: authEvents, error: eventsError }] = await Promise.all([
        db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
        db.from("admin_audit_log").select("*").order("created_at", { ascending: false }).limit(100),
        db.from("admin_auth_audit_events").select("id,created_at,ip_address,payload").order("created_at", { ascending: false }).limit(100),
      ]);
      if (usersError) throw usersError;
      if (logsError) throw logsError;
      if (eventsError) throw eventsError;
      const users = authUsers.users || [];
      const now = Date.now();
      const blocked = users.filter((u: any) => u.banned_until && new Date(u.banned_until).getTime() > now).length;
      const unverified = users.filter((u: any) => !u.email_confirmed_at).length;
      const admins = users.filter((u: any) => u.app_metadata?.role === "admin").length;
      return respond({
        stats: { totalUsers: users.length, blockedUsers: blocked, unverifiedUsers: unverified, adminUsers: admins, authEvents: (authEvents || []).length },
        adminLogs: adminLogs || [],
        authEvents: (authEvents || []).map((x: any) => ({
          id: x.id, created_at: x.created_at, ip_address: x.ip_address || "",
          action: x.payload?.action || x.payload?.event || x.payload?.type || "Kimlik doğrulama olayı",
          email: x.payload?.actor_email || x.payload?.user_email || x.payload?.email || "",
        })),
      });
    }

    if (body.action === "announcements") {
      const paging = parsePagination(body);
      if (paging.error) return respond({ error: paging.error }, 400);
      const rangeFrom = (paging.page - 1) * paging.pageSize;
      const rangeTo = rangeFrom + paging.pageSize - 1;
      const { data, error, count } = await db.from("admin_announcements").select("*", { count: "exact" }).order("created_at", { ascending: false }).range(rangeFrom, rangeTo);
      if (error) throw error;
      const { data: authUsers, error: usersError } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (usersError) throw usersError;
      const userMap = new Map((authUsers.users || []).map((u: any) => [u.id, u.email || ""]));
      const total = count ?? (data || []).length;
      return respond({
        announcements: (data || []).map((x: any) => ({ ...x, target_email: x.target_user_id ? userMap.get(x.target_user_id) || "" : null })),
        page: paging.page, page_size: paging.pageSize, total,
        total_pages: Math.max(1, Math.ceil(total / paging.pageSize)),
      });
    }

    if (body.action === "timesheets") {
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;
      if (body.from !== undefined && body.from !== null && body.from !== "" && !datePattern.test(String(body.from))) {
        return respond({ error: "Başlangıç tarihi YYYY-AA-GG biçiminde olmalı." }, 400);
      }
      if (body.to !== undefined && body.to !== null && body.to !== "" && !datePattern.test(String(body.to))) {
        return respond({ error: "Bitiş tarihi YYYY-AA-GG biçiminde olmalı." }, 400);
      }
      if (body.user_id && !UUID_PATTERN.test(String(body.user_id))) return respond({ error: "Kullanıcı filtresi geçersiz." }, 400);
      let paging: { page: number; pageSize: number } | null = null;
      if (hasPagingParams(body)) {
        const parsed = parsePagination(body);
        if (parsed.error) return respond({ error: parsed.error }, 400);
        paging = { page: parsed.page, pageSize: parsed.pageSize };
      }
      const from = datePattern.test(String(body.from || "")) ? String(body.from) : new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
      const to = datePattern.test(String(body.to || "")) ? String(body.to) : new Date().toISOString().slice(0, 10);
      if (from > to) return respond({ error: "Başlangıç tarihi bitiş tarihinden sonra olamaz." }, 400);
      const columns = "id,user_id,work_date,shift_type,work_duration_hours,extra_shift_hours,meal_allowance,attended,note,extra_shift_type";
      let query = db.from("shift_days")
        .select(columns, paging ? { count: "exact" } : {})
        .gte("work_date", from).lte("work_date", to)
        .order("work_date", { ascending: false });
      query = paging
        ? query.range((paging.page - 1) * paging.pageSize, paging.page * paging.pageSize - 1)
        : query.limit(2000);
      if (body.user_id) query = query.eq("user_id", String(body.user_id));
      const [{ data: days, error: daysError, count: daysCount }, { data: profiles, error: profilesError }, { data: authUsers, error: authUsersError }] = await Promise.all([
        query,
        db.from("user_profiles").select("user_id,username,display_name"),
        db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      ]);
      if (daysError) throw daysError;
      if (profilesError) throw profilesError;
      if (authUsersError) throw authUsersError;
      const profileMap = new Map((profiles || []).map((x: any) => [x.user_id, x]));
      const authMap = new Map((authUsers.users || []).map((x: any) => [x.id, x]));
      const rows = (days || []).map((x: any) => {
        const profile: any = profileMap.get(x.user_id) || {};
        const auth: any = authMap.get(x.user_id) || {};
        return { ...x, name: profile.display_name || auth.user_metadata?.full_name || "", username: profile.username || "", email: auth.email || "" };
      });
      if (paging) {
        const total = daysCount ?? rows.length;
        return respond({ rows, from, to, total, truncated: false, page: paging.page, page_size: paging.pageSize, total_pages: Math.max(1, Math.ceil(total / paging.pageSize)) });
      }
      return respond({ rows, from, to, total: rows.length, truncated: rows.length === 2000 });
    }

    if (body.action === "update_feedback") {
      if (!["Yeni", "İnceleniyor", "Çözüldü"].includes(body.status)) return respond({ error: "Durum geçersiz." }, 400);
      if (!UUID_PATTERN.test(String(body.id || ""))) return respond({ error: "Mesaj seçilmedi veya mesaj kimliği geçersiz." }, 400);
      const { data, error } = await db.from("user_feedback")
        .update({ status: body.status, admin_note: String(body.note || "").slice(0, 1000) || null })
        .eq("id", body.id).select().single();
      if (error) throw error;
      await audit("feedback_updated", data.user_id || null, null, { feedback_id: data.id, status: data.status });
      return respond({ data });
    }

    const paging = parsePagination(body);
    if (paging.error) return respond({ error: paging.error }, 400);
    const [
      { data: authUsers, error: usersError },
      { data: profiles, error: profilesError },
      { data: feedback, error: feedbackError },
      { data: logs, error: logsError },
      { data: notes, error: notesError },
      { data: privacyAcks, error: privacyAcksError },
      { data: consentEvents, error: consentEventsError },
      { data: deletionRequests, error: deletionRequestsError },
    ] = await Promise.all([
      db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      db.from("user_profiles").select("user_id,username,display_name,created_at"),
      db.from("user_feedback").select("*").order("created_at", { ascending: false }).limit(500),
      db.from("admin_audit_log").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("admin_user_notes").select("user_id,note,updated_at,updated_by"),
      db.from("privacy_notice_acknowledgements").select("user_id,notice_version,source,created_at").order("created_at", { ascending: false }),
      db.from("privacy_consent_events").select("user_id,purpose,granted,created_at").eq("purpose", "gemini_ai").order("created_at", { ascending: false }).limit(5000),
      db.from("data_deletion_requests").select("id,user_id,request_type,details,status,created_at,updated_at").order("created_at", { ascending: false }).limit(5000),
    ]);
    if (usersError) throw usersError;
    if (profilesError) throw profilesError;
    if (feedbackError) throw feedbackError;
    if (logsError) throw logsError;
    if (notesError) throw notesError;
    if (privacyAcksError) throw privacyAcksError;
    if (consentEventsError) throw consentEventsError;
    if (deletionRequestsError) throw deletionRequestsError;

    const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p]));
    const noteMap = new Map((notes || []).map((n: any) => [n.user_id, n]));
    const privacyAckMap = new Map<string, any>();
    for (const ack of privacyAcks || []) {
      if (!privacyAckMap.has(ack.user_id)) privacyAckMap.set(ack.user_id, ack);
    }
    const consentMap = new Map<string, any>();
    for (const event of consentEvents || []) if (!consentMap.has(event.user_id)) consentMap.set(event.user_id, event);
    const deletionMap = new Map<string, any>();
    for (const request of deletionRequests || []) if (!deletionMap.has(request.user_id)) deletionMap.set(request.user_id, request);
    const allUsers = (authUsers.users || []).map((u: any) => {
      const p: any = profileMap.get(u.id) || {};
      const ack: any = privacyAckMap.get(u.id) || null;
      const consent: any = consentMap.get(u.id) || null;
      const deletion: any = deletionMap.get(u.id) || null;
      const legacyAckAt = u.user_metadata?.privacy_notice_acknowledged_at || null;
      const legacyAckVersion = u.user_metadata?.privacy_notice_version || null;
      const banned = !!u.banned_until && new Date(u.banned_until).getTime() > Date.now();
      return {
        id: u.id, email: u.email || "", name: p.display_name || u.user_metadata?.full_name || "",
        username: p.username || "", created_at: u.created_at, last_sign_in_at: u.last_sign_in_at,
        banned, banned_until: u.banned_until || null, role: u.app_metadata?.role || "user",
        email_confirmed_at: u.email_confirmed_at || null,
        privacy_notice_acknowledged: !!ack || !!legacyAckAt,
        privacy_notice_audit_record: !!ack,
        privacy_notice_acknowledged_at: ack?.created_at || legacyAckAt,
        privacy_notice_version: ack?.notice_version || legacyAckVersion,
        privacy_notice_source: ack?.source || (legacyAckAt ? "legacy_metadata" : null),
        gemini_ai_consent: consent ? consent.granted === true : null,
        gemini_ai_consent_at: consent?.created_at || null,
        deletion_request_id: deletion?.id || null,
        deletion_request_status: deletion?.status || null,
        deletion_request_details: deletion?.details || "",
        deletion_request_at: deletion?.created_at || null,
        admin_note: noteMap.get(u.id)?.note || "",
        admin_note_updated_at: noteMap.get(u.id)?.updated_at || null,
      };
    });
    const userMap = new Map(allUsers.map((u: any) => [u.id, u]));
    const messages = (feedback || []).map((f: any) => ({
      ...f, user: userMap.get(f.user_id) || { email: "Kullanıcı bulunamadı" },
    }));
    const totalUsers = allUsers.length;
    const blockedCount = allUsers.filter((u: any) => u.banned).length;
    const pageStart = (paging.page - 1) * paging.pageSize;
    const users = allUsers.slice(pageStart, pageStart + paging.pageSize);
    return respond({
      users, messages, logs: logs || [],
      stats: {
        totalUsers, blockedUsers: blockedCount,
        activeUsers: totalUsers - blockedCount,
        privacyAcknowledgedUsers: allUsers.filter((u: any) => u.privacy_notice_audit_record).length,
        privacySignupMetadataUsers: allUsers.filter((u: any) => !u.privacy_notice_audit_record && u.privacy_notice_acknowledged).length,
        privacyPendingUsers: allUsers.filter((u: any) => !u.privacy_notice_acknowledged).length,
        geminiConsentUsers: allUsers.filter((u: any) => u.gemini_ai_consent === true).length,
        deletionRequestsPending: (deletionRequests || []).filter((x: any) => !["completed", "rejected"].includes(x.status)).length,
        totalMessages: messages.length,
        newMessages: messages.filter((m: any) => m.status === "Yeni" || !m.status).length,
      },
      page: paging.page, page_size: paging.pageSize, total: totalUsers,
      total_pages: Math.max(1, Math.ceil(totalUsers / paging.pageSize)),
    });
  } catch (error) {
    console.error("admin-dashboard error:", error instanceof Error ? error.message : String(error));
    return respond({ error: "İşlem tamamlanamadı. Lütfen tekrar deneyin. Sorun sürerse yöneticinize bildirin." }, 500);
  }
});