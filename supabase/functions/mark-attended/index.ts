import { createClient } from "npm:@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-automation-token",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const admin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function json(body: unknown, status = 200) {
  return Response.json(body, { status, headers: corsHeaders });
}

async function sha256Hex(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function istanbulDate(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Istanbul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function addDays(dateString: string, days: number) {
  const d = new Date(dateString + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

async function userFromJwt(req: Request) {
  const accessToken = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!accessToken) return null;
  const { data, error } = await admin.auth.getUser(accessToken);
  if (error || !data.user) return null;
  return data.user;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "GET" && req.method !== "POST") {
    return json({ ok: false, error: "method_not_allowed", message: "Yöntem desteklenmiyor." }, 405);
  }

  try {
    const url = new URL(req.url);

    // --- Oturum açmış kullanıcı: bağlantı oluştur / iptal et ---
    if (req.method === "POST") {
      let body: any = {};
      try { body = await req.json(); } catch (_) { body = {}; }
      const action = String(body?.action ?? "");

      if (action === "create_token" || action === "revoke_token") {
        const user = await userFromJwt(req);
        if (!user) return json({ ok: false, error: "unauthorized", message: "Oturum geçersiz. Yeniden giriş yapın." }, 401);

        if (action === "revoke_token") {
          const { error } = await admin.from("automation_tokens").delete().eq("user_id", user.id);
          if (error) throw error;
          return json({ ok: true, message: "Otomasyon bağlantısı iptal edildi." });
        }

        const token = randomToken();
        const tokenHash = await sha256Hex(token);
        const { error } = await admin.from("automation_tokens").upsert({
          user_id: user.id,
          token_hash: tokenHash,
          created_at: new Date().toISOString(),
          last_used_at: null,
        }, { onConflict: "user_id" });
        if (error) throw error;
        return json({
          ok: true,
          token,
          url: `${supabaseUrl}/functions/v1/mark-attended?t=${token}`,
          message: "Bağlantı oluşturuldu. Bir daha gösterilmeyecek, kopyalayın. Eski bağlantı geçersiz oldu.",
        });
      }
    }

    // --- Otomasyon: bugünü "İşe gittim" olarak işaretle ---
    const token = (req.headers.get("x-automation-token") ?? url.searchParams.get("t") ?? "").trim().toLowerCase();
    if (!/^[0-9a-f]{64}$/.test(token)) {
      return json({ ok: false, error: "unauthorized", message: "Geçersiz bağlantı." }, 401);
    }
    const tokenHash = await sha256Hex(token);
    const { data: tokenRow, error: tokenError } = await admin
      .from("automation_tokens").select("user_id").eq("token_hash", tokenHash).maybeSingle();
    if (tokenError) throw tokenError;
    if (!tokenRow) return json({ ok: false, error: "unauthorized", message: "Geçersiz bağlantı." }, 401);
    const userId = tokenRow.user_id as string;

    // Varsayılan: İstanbul saatine göre bugün. İsteğe bağlı ?date=YYYY-MM-DD (dün veya bugün) gece vardiyası için.
    const today = istanbulDate();
    const requested = url.searchParams.get("date");
    let workDate = today;
    if (requested) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(requested) || (requested !== today && requested !== addDays(today, -1))) {
        return json({ ok: false, error: "bad_date", message: "Tarih sadece bugün veya dün olabilir." }, 400);
      }
      workDate = requested;
    }

    const { data: day, error: dayError } = await admin
      .from("shift_days").select("id,shift_type,attended")
      .eq("user_id", userId).eq("work_date", workDate).maybeSingle();
    if (dayError) throw dayError;

    if (!day) {
      return json({ ok: false, error: "no_row", date: workDate, message: "Bu gün için kayıt yok. Uygulamayı bir kez açıp takvimi görüntüleyin." }, 409);
    }
    if (day.shift_type === "off") {
      return json({ ok: false, error: "off_day", date: workDate, message: "Bugün vardiya günü değil, işaretlenmedi." }, 422);
    }

    await admin.from("automation_tokens").update({ last_used_at: new Date().toISOString() }).eq("user_id", userId);

    if (day.attended) {
      return json({ ok: true, already: true, date: workDate, shift_type: day.shift_type, message: "Zaten işaretli." });
    }

    const { error: updateError } = await admin
      .from("shift_days").update({ attended: true, updated_at: new Date().toISOString() })
      .eq("id", day.id).eq("user_id", userId);
    if (updateError) throw updateError;

    return json({ ok: true, already: false, date: workDate, shift_type: day.shift_type, message: "İşe gittim olarak işaretlendi." });
  } catch (error) {
    console.error("mark-attended error", error);
    return json({ ok: false, error: "server_error", message: "İşlem tamamlanamadı." }, 500);
  }
});
