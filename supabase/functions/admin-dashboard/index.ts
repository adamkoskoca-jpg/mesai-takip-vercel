import { createClient } from "npm:@supabase/supabase-js@2";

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
  const respond = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), {
      status,
      headers: { ...cors, "Content-Type": "application/json" },
    });
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    const url = Deno.env.get("SUPABASE_URL")!;
    const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const authClient = createClient(url, anon);
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    const actor = authData.user;
    if (authError || !actor) return respond({ error: "Oturum geçersiz. Lütfen yeniden giriş yap." }, 401);
    if (actor.app_metadata?.role !== "admin") return respond({ error: "Yönetici yetkisi gerekli." }, 403);

    const db = createClient(url, service);
    const body = await req.json().catch(() => ({}));
    const audit = async (action: string, targetUserId: string | null, targetEmail: string | null, details: Record<string, unknown> = {}) => {
      const { error } = await db.from("admin_audit_log").insert({
        actor_user_id: actor.id, action, target_user_id: targetUserId,
        target_email: targetEmail, details,
      });
      if (error) console.error("audit log error", error);
    };

    if (body.action === "user_action") {
      const userId = String(body.user_id || "");
      const operation = String(body.operation || "");
      if (!userId) return respond({ error: "Kullanıcı seçilmedi." }, 400);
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

    if (body.action === "create_announcement") {
      const title = String(body.title || "").trim().slice(0, 120);
      const message = String(body.message || "").trim().slice(0, 2000);
      const targetUserId = body.target_user_id ? String(body.target_user_id) : null;
      const expiresAt = body.expires_at ? new Date(body.expires_at).toISOString() : null;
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
      if (!id) return respond({ error: "Duyuru seçilmedi." }, 400);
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
      const { data, error } = await db.from("admin_announcements").select("*").order("created_at", { ascending: false }).limit(200);
      if (error) throw error;
      const { data: authUsers, error: usersError } = await db.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (usersError) throw usersError;
      const userMap = new Map((authUsers.users || []).map((u: any) => [u.id, u.email || ""]));
      return respond({ announcements: (data || []).map((x: any) => ({ ...x, target_email: x.target_user_id ? userMap.get(x.target_user_id) || "" : null })) });
    }

    if (body.action === "timesheets") {
      const datePattern = /^\d{4}-\d{2}-\d{2}$/;
      const from = datePattern.test(String(body.from || "")) ? String(body.from) : new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
      const to = datePattern.test(String(body.to || "")) ? String(body.to) : new Date().toISOString().slice(0, 10);
      if (from > to) return respond({ error: "Başlangıç tarihi bitiş tarihinden sonra olamaz." }, 400);
      let query = db.from("shift_days")
        .select("id,user_id,work_date,shift_type,work_duration_hours,extra_shift_hours,meal_allowance,attended,note,extra_shift_type")
        .gte("work_date", from).lte("work_date", to)
        .order("work_date", { ascending: false }).limit(2000);
      if (body.user_id) query = query.eq("user_id", String(body.user_id));
      const [{ data: days, error: daysError }, { data: profiles, error: profilesError }, { data: authUsers, error: authUsersError }] = await Promise.all([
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
      return respond({ rows, from, to, total: rows.length, truncated: rows.length === 2000 });
    }

    if (body.action === "update_feedback") {
      if (!["Yeni", "İnceleniyor", "Çözüldü"].includes(body.status)) return respond({ error: "Durum geçersiz." }, 400);
      const { data, error } = await db.from("user_feedback")
        .update({ status: body.status, admin_note: String(body.note || "").slice(0, 1000) || null })
        .eq("id", body.id).select().single();
      if (error) throw error;
      await audit("feedback_updated", data.user_id || null, null, { feedback_id: data.id, status: data.status });
      return respond({ data });
    }

    const [
      { data: authUsers, error: usersError },
      { data: profiles, error: profilesError },
      { data: feedback, error: feedbackError },
      { data: logs, error: logsError },
      { data: notes, error: notesError },
    ] = await Promise.all([
      db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
      db.from("user_profiles").select("user_id,username,display_name,created_at"),
      db.from("user_feedback").select("*").order("created_at", { ascending: false }).limit(500),
      db.from("admin_audit_log").select("*").order("created_at", { ascending: false }).limit(100),
      db.from("admin_user_notes").select("user_id,note,updated_at,updated_by"),
    ]);
    if (usersError) throw usersError;
    if (profilesError) throw profilesError;
    if (feedbackError) throw feedbackError;
    if (logsError) throw logsError;
    if (notesError) throw notesError;

    const profileMap = new Map((profiles || []).map((p: any) => [p.user_id, p]));
    const noteMap = new Map((notes || []).map((n: any) => [n.user_id, n]));
    const users = (authUsers.users || []).map((u: any) => {
      const p: any = profileMap.get(u.id) || {};
      const banned = !!u.banned_until && new Date(u.banned_until).getTime() > Date.now();
      return {
        id: u.id, email: u.email || "", name: p.display_name || u.user_metadata?.full_name || "",
        username: p.username || "", created_at: u.created_at, last_sign_in_at: u.last_sign_in_at,
        banned, banned_until: u.banned_until || null, role: u.app_metadata?.role || "user",
        email_confirmed_at: u.email_confirmed_at || null,
        admin_note: noteMap.get(u.id)?.note || "",
        admin_note_updated_at: noteMap.get(u.id)?.updated_at || null,
      };
    });
    const userMap = new Map(users.map((u: any) => [u.id, u]));
    const messages = (feedback || []).map((f: any) => ({
      ...f, user: userMap.get(f.user_id) || { email: "Kullanıcı bulunamadı" },
    }));
    const blockedCount = users.filter((u: any) => u.banned).length;
    return respond({
      users, messages, logs: logs || [],
      stats: {
        totalUsers: users.length, blockedUsers: blockedCount,
        activeUsers: users.length - blockedCount,
        totalMessages: messages.length,
        newMessages: messages.filter((m: any) => m.status === "Yeni" || !m.status).length,
      },
    });
  } catch (error) {
    console.error(error);
    return respond({ error: "İşlem tamamlanamadı. Sunucu kayıtlarını kontrol edin." }, 500);
  }
});