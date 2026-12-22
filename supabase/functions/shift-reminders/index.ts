import { createClient } from "npm:@supabase/supabase-js@2.95.0";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function b64url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromB64url(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((value.length + 3) % 4);
  const raw = atob(padded);
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function getConfig() {
  const { data, error } = await admin.rpc("get_shift_push_config");
  if (error) throw error;
  return data ?? {};
}

function localDateInIstanbul(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function localHourInIstanbul(date = new Date()) {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    hourCycle: "h23",
  }).format(date);
  return Number(hour);
}

function addDays(dateString: string, days: number) {
  const d = new Date(dateString + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });

  try {
    const body = await req.json();
    const action = String(body.action ?? "");

    if (action === "send_due") {
      const config = await getConfig();
      if (!config.shift_reminder_cron_token || req.headers.get("x-cron-secret") !== config.shift_reminder_cron_token) {
        return Response.json({ error: "Unauthorized" }, { status: 401, headers: corsHeaders });
      }
      if (!config.shift_reminder_vapid_public_key || !config.shift_reminder_vapid_private_key) {
        return Response.json({ error: "Push keys are not initialized" }, { status: 503, headers: corsHeaders });
      }
      if (localHourInIstanbul() < 9) {
        return Response.json({ sent: 0, skipped: "before_09_00" }, { headers: corsHeaders });
      }
      webpush.setVapidDetails(
        config.shift_reminder_vapid_subject || "mailto:admin@mesai-takip.com",
        config.shift_reminder_vapid_public_key,
        config.shift_reminder_vapid_private_key,
      );

      const tomorrow = addDays(localDateInIstanbul(), 1);
      const { data: reminders, error: reminderError } = await admin
        .from("shift_reminder_days")
        .select("id,user_id,work_date")
        .eq("work_date", tomorrow)
        .is("notified_at", null);
      if (reminderError) throw reminderError;
      if (!reminders?.length) return Response.json({ sent: 0, date: tomorrow }, { headers: corsHeaders });

      const userIds = [...new Set(reminders.map((r: any) => r.user_id))];
      const { data: leaveRows, error: leaveError } = await admin
        .from("planned_leaves")
        .select("user_id,start_date,end_date")
        .eq("status", "approved")
        .in("user_id", userIds)
        .lte("start_date", tomorrow)
        .gte("end_date", tomorrow);
      if (leaveError) throw leaveError;
      const leaveUsers = new Set((leaveRows ?? []).map((l: any) => l.user_id));
      const skippedForLeave = reminders.filter((r: any) => leaveUsers.has(r.user_id));
      const eligibleReminders = reminders.filter((r: any) => !leaveUsers.has(r.user_id));
      if (!eligibleReminders.length) return Response.json({ sent: 0, skipped: "planned_leave", date: tomorrow }, { headers: corsHeaders });

      const eligibleUserIds = [...new Set(eligibleReminders.map((r: any) => r.user_id))];
      const { data: shifts, error: shiftError } = await admin.from("shift_days")
        .select("user_id,work_date,shift_type,extra_shift_type")
        .in("user_id", eligibleUserIds)
        .eq("work_date", tomorrow);
      if (shiftError) throw shiftError;
      const { data: subscriptions, error: subscriptionError } = await admin
        .from("push_subscriptions")
        .select("id,user_id,subscription")
        .in("user_id", eligibleUserIds);
      if (subscriptionError) throw subscriptionError;

      let sent = 0;
      for (const reminder of eligibleReminders) {
        const shift = (shifts ?? []).find((row: any) => row.user_id === reminder.user_id && row.work_date === reminder.work_date);
        const shiftLabel = shift?.shift_type === "day" ? "gündüz" : shift?.shift_type === "night" ? "gece" : shift?.extra_shift_type === "day" ? "ek gündüz" : shift?.extra_shift_type === "night" ? "ek gece" : "";
        const reminderBody = shiftLabel ? `Yarın ${shiftLabel} vardiyan var.` : "Yarın takvimde işaretlediğin vardiya var.";
        const { data: claim, error: claimError } = await admin.from("shift_reminder_days")
          .update({ notified_at: new Date().toISOString() }).eq("id", reminder.id).is("notified_at", null).select("id").maybeSingle();
        if (claimError) throw claimError;
        if (!claim) continue;
        const targets = (subscriptions ?? []).filter((s: any) => s.user_id === reminder.user_id);
        let delivered = false;
        for (const target of targets) {
          try {
            await webpush.sendNotification(target.subscription, JSON.stringify({
              title: "Mesai Takip",
              body: reminderBody,
              tag: "shift-" + reminder.work_date,
              url: `/?date=${reminder.work_date}`,
            }), { TTL: 86400 });
            sent++;
            delivered = true;
          } catch (error) {
            const statusCode = (error as any)?.statusCode;
            if (statusCode === 404 || statusCode === 410) {
              await admin.from("push_subscriptions").delete().eq("id", target.id);
            } else {
              console.error("Push delivery failed", statusCode, String(error));
            }
          }
        }
        if (delivered) {
          const { error: notificationError } = await admin.from("system_notifications").insert({
            user_id: reminder.user_id,
            notification_type: "shift_reminder",
            title: "Vardiya hatırlatması",
            body: reminderBody,
            metadata: { work_date: reminder.work_date },
          });
          if (notificationError) console.error("In-app notification insert failed", notificationError.message);
        } else {
          await admin.from("shift_reminder_days").update({ notified_at: null }).eq("id", reminder.id);
        }
      }
      return Response.json({ sent, skipped_for_leave: skippedForLeave.length, date: tomorrow }, { headers: corsHeaders });
    }

    const authHeader = req.headers.get("Authorization") ?? "";
    const accessToken = authHeader.replace(/^Bearer\s+/i, "");
    if (!accessToken) return Response.json({ error: "Oturum bulunamadı. Yeniden giriş yapın." }, { status: 401, headers: corsHeaders });
    const { data: authData, error: authError } = await admin.auth.getUser(accessToken);
    if (authError || !authData.user) return Response.json({ error: "Oturum geçersiz. Yeniden giriş yapın." }, { status: 401, headers: corsHeaders });
    const userId = authData.user.id;

    if (action === "subscribe") {
      const subscription = body.subscription;
      if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
        return Response.json({ error: "Bildirim aboneliği geçersiz." }, { status: 400, headers: corsHeaders });
      }
      const { data: existing, error: existingError } = await admin.from("push_subscriptions")
        .select("user_id").eq("endpoint", subscription.endpoint).maybeSingle();
      if (existingError) throw existingError;
      if (existing && existing.user_id !== userId) return Response.json({ error: "Bu cihaz aboneliği başka bir hesaba bağlı." }, { status: 409, headers: corsHeaders });
      const { error } = await admin.from("push_subscriptions").upsert({
        user_id: userId,
        endpoint: subscription.endpoint,
        subscription,
        updated_at: new Date().toISOString(),
      }, { onConflict: "endpoint" });
      if (error) throw error;
      return Response.json({ ok: true }, { headers: corsHeaders });
    }

    if (action === "test_push") {
      const config = await getConfig();
      if (!config.shift_reminder_vapid_public_key || !config.shift_reminder_vapid_private_key) return Response.json({ error: "Push anahtarları ayarlanmamış." }, { status: 503, headers: corsHeaders });
      webpush.setVapidDetails(config.shift_reminder_vapid_subject || "mailto:admin@mesai-takip.com", config.shift_reminder_vapid_public_key, config.shift_reminder_vapid_private_key);
      const { data: targets, error } = await admin.from("push_subscriptions").select("id,subscription").eq("user_id", userId);
      if (error) throw error;
      if (!targets?.length) return Response.json({ error: "Bu hesapta kayıtlı telefon bildirimi yok. Önce bildirimleri etkinleştir." }, { status: 404, headers: corsHeaders });
      let sent = 0;
      for (const target of targets) {
        try {
          await webpush.sendNotification(target.subscription, JSON.stringify({ title: "Mesai Takip · Test", body: "Test bildirimi başarıyla sunucudan gönderildi.", tag: "mesai-test-" + Date.now(), url: "/" }), { TTL: 300 });
          sent++;
        } catch (error) {
          const statusCode = (error as any)?.statusCode;
          if (statusCode === 404 || statusCode === 410) await admin.from("push_subscriptions").delete().eq("id", target.id);
          else console.error("Test push failed", statusCode, String(error));
        }
      }
      return Response.json({ ok: sent > 0, sent, total: targets.length }, { headers: corsHeaders });
    }

    if (action === "unsubscribe") {
      const endpoint = String(body.endpoint ?? "");
      if (!endpoint.startsWith("https://")) return Response.json({ error: "Abonelik adresi geçersiz." }, { status: 400, headers: corsHeaders });
      const { error } = await admin.from("push_subscriptions").delete().eq("user_id", userId).eq("endpoint", endpoint);
      if (error) throw error;
      return Response.json({ ok: true }, { headers: corsHeaders });
    }

    if (action === "get_preferences") {
      const { data, error } = await admin.from("notification_prefs").select("missed_mark_enabled,missed_mark_delay_minutes,pre_shift_enabled,pre_shift_minutes,overtime_enabled,overtime_threshold_hours").eq("user_id", userId).maybeSingle();
      if (error) throw error;
      const defaults = { missed_mark_enabled: false, missed_mark_delay_minutes: 30, pre_shift_enabled: false, pre_shift_minutes: 60, overtime_enabled: true, overtime_threshold_hours: 160 };
      return Response.json({ preferences: { ...defaults, ...(data ?? {}) } }, { headers: corsHeaders });
    }

    if (action === "save_preferences") {
      const p = body.preferences ?? {};
      const payload = {
        user_id: userId,
        missed_mark_enabled: p.missed_mark_enabled === true,
        missed_mark_delay_minutes: Math.min(240, Math.max(5, Number(p.missed_mark_delay_minutes) || 30)),
        pre_shift_enabled: p.pre_shift_enabled === true,
        pre_shift_minutes: Math.min(360, Math.max(15, Number(p.pre_shift_minutes) || 60)),
        overtime_enabled: p.overtime_enabled === true,
        overtime_threshold_hours: Math.min(180, Math.max(120, Number(p.overtime_threshold_hours) || 160)),
        updated_at: new Date().toISOString(),
      };
      const { error } = await admin.from("notification_prefs").upsert(payload, { onConflict: "user_id" });
      if (error) throw error;
      return Response.json({ ok: true, preferences: payload }, { headers: corsHeaders });
    }

    if (action === "set_day") {
      const workDate = String(body.work_date ?? "");
      if (!/^\d{4}-\d{2}-\d{2}$/.test(workDate) || workDate < localDateInIstanbul()) {
        return Response.json({ error: "Geçmiş bir gün seçilemez." }, { status: 400, headers: corsHeaders });
      }
      const { error } = await admin.from("shift_reminder_days").upsert({
        user_id: userId,
        work_date: workDate,
        notified_at: null,
      }, { onConflict: "user_id,work_date" });
      if (error) throw error;
      return Response.json({ ok: true }, { headers: corsHeaders });
    }

    if (action === "remove_day") {
      const workDate = String(body.work_date ?? "");
      const { data: actualShift, error: shiftLookupError } = await admin.from("shift_days")
        .select("shift_type,extra_shift_type").eq("user_id", userId).eq("work_date", workDate).maybeSingle();
      if (shiftLookupError) throw shiftLookupError;
      if (actualShift && (["day", "night"].includes(actualShift.shift_type) || ["day", "night"].includes(actualShift.extra_shift_type))) {
        return Response.json({ error: "Bu tarih vardiya takviminde kayıtlı. Hatırlatmayı kaldırmak için vardiya kaydını düzenle." }, { status: 409, headers: corsHeaders });
      }
      const { error } = await admin.from("shift_reminder_days").delete().eq("user_id", userId).eq("work_date", workDate);
      if (error) throw error;
      return Response.json({ ok: true }, { headers: corsHeaders });
    }

    if (action === "list_days") {
      const start = String(body.start ?? "");
      const end = String(body.end ?? "");
      const { data, error } = await admin.from("shift_reminder_days")
        .select("work_date").eq("user_id", userId).gte("work_date", start).lte("work_date", end);
      if (error) throw error;
      return Response.json({ dates: (data ?? []).map((r: any) => r.work_date) }, { headers: corsHeaders });
    }

    return Response.json({ error: "Bilinmeyen işlem." }, { status: 400, headers: corsHeaders });
  } catch (error) {
    console.error("shift-reminders error", error);
    return Response.json({ error: "Hatırlatma işlemi tamamlanamadı." }, { status: 500, headers: corsHeaders });
  }
});