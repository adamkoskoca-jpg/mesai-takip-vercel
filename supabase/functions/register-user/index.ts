import { createClient } from "npm:@supabase/supabase-js@2.95.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return Response.json({ error: "Method not allowed" }, { status: 405, headers: corsHeaders });

  try {
    const bearer = (req.headers.get("Authorization") || "").match(/^Bearer\s+(\S+)$/i)?.[1] || "";
    if (!bearer) return Response.json({ error: "Oturum doğrulanamadı." }, { status: 401, headers: corsHeaders });
    const { data: actorData, error: actorError } = await admin.auth.getUser(bearer);
    if (actorError || !actorData.user) return Response.json({ error: "Oturum geçersiz." }, { status: 401, headers: corsHeaders });
    if (actorData.user.app_metadata?.role !== "admin") return Response.json({ error: "Bu işlem için yönetici yetkisi gerekli." }, { status: 403, headers: corsHeaders });
    const body = await req.json();
    const username = String(body.username ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const displayName = String(body.display_name ?? "").trim().slice(0, 80);

    if (!/^[a-z0-9._-]{3,32}$/.test(username)) {
      return Response.json({ error: "Kullanıcı adı 3-32 karakter olmalı; harf, rakam, nokta, tire ve alt çizgi kullanılabilir." }, { status: 400, headers: corsHeaders });
    }
    if (password.length < 8 || password.length > 72) {
      return Response.json({ error: "Şifre en az 8, en fazla 72 karakter olmalı." }, { status: 400, headers: corsHeaders });
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    if (!supabaseUrl || !serviceKey) throw new Error("Auth service is not configured");

    const admin = createClient(supabaseUrl, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const email = username + "@users.mesai-takip.com";
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username, display_name: displayName || username },
    });

    if (error) {
      const message = /already|registered|exists/i.test(error.message)
        ? "Bu kullanıcı adı zaten kullanılıyor."
        : "Kayıt oluşturulamadı. Bilgileri kontrol edip tekrar deneyin.";
      return Response.json({ error: message }, { status: 400, headers: corsHeaders });
    }

    return Response.json({ ok: true, user_id: data.user.id, username }, { status: 201, headers: corsHeaders });
  } catch (_error) {
    return Response.json({ error: "Şu anda kayıt oluşturulamıyor. Lütfen daha sonra tekrar deneyin." }, { status: 500, headers: corsHeaders });
  }
});