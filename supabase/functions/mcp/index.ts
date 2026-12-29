import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { createMcpHandler, McpServer } from "npm:@modelcontextprotocol/server@^2.0.0";
import { z } from "npm:zod@^4.3.6";
import { pipeline } from "npm:@supabase/middleware@1";
import { withOAuthProtectedResource, withSupabase } from "npm:@supabase/server@1";

function validDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + "T00:00:00.000Z");
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function dayDistance(start: string, end: string): number {
  return Math.round((Date.parse(end + "T00:00:00.000Z") - Date.parse(start + "T00:00:00.000Z")) / 86_400_000);
}

Deno.serve(
  pipeline(
    [withOAuthProtectedResource(), withSupabase({ auth: "user" })],
    async (req, { supabase }) => {
      const handler = createMcpHandler(() => {
        const server = new McpServer({ name: "mesai-takip", version: "0.1.0" });

        server.registerTool("who_am_i", {
          title: "Mesai Takip hesabımı doğrula",
          description: "Bağlı Mesai Takip hesabının kimliğini doğrular. E-posta veya parola döndürmez.",
          inputSchema: z.object({}),
          annotations: { readOnlyHint: true },
        }, async () => {
          const { data, error } = await supabase.auth.getUser();
          if (error || !data.user) throw new Error("Mesai Takip oturumu doğrulanamadı.");
          return { content: [{ type: "text", text: JSON.stringify({ authenticated: true, user_id: data.user.id, app: "Mesai Takip" }) }] };
        });

        server.registerTool("list_my_shift_days", {
          title: "Kendi vardiya kayıtlarımı listele",
          description: "Yalnızca giriş yapmış kullanıcının kendi vardiya kayıtlarını, en fazla 366 günlük tarih aralığında okur. Kayıt oluşturmaz veya değiştirmez.",
          inputSchema: z.object({
            start_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
            end_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
          }),
          annotations: { readOnlyHint: true },
        }, async ({ start_date, end_date }) => {
          if (!validDate(start_date) || !validDate(end_date)) throw new Error("Geçerli tarih girilmelidir (YYYY-MM-DD).");
          const days = dayDistance(start_date, end_date);
          if (days < 0 || days > 365) throw new Error("Tarih aralığı 1–366 gün olmalıdır.");

          const { data: authData, error: authError } = await supabase.auth.getUser();
          if (authError || !authData.user) throw new Error("Oturum doğrulanamadı.");

          // Explicit user_id filter is intentional: shift_days also has an admin SELECT policy.
          const { data, error } = await supabase
            .from("shift_days")
            .select("id,work_date,shift_type,work_duration_hours,extra_shift_hours,attended,start_time,end_time,meal_allowance,lunch_allowance,evening_allowance,night_allowance")
            .eq("user_id", authData.user.id)
            .gte("work_date", start_date)
            .lte("work_date", end_date)
            .order("work_date", { ascending: true })
            .limit(366);

          if (error) throw new Error("Vardiya kayıtları okunamadı.");
          return { content: [{ type: "text", text: JSON.stringify({ start_date, end_date, count: data?.length ?? 0, records: data ?? [] }) }] };
        });

        server.registerTool("get_my_schedule_settings", {
          title: "Kendi vardiya ayarlarımı oku",
          description: "Yalnızca giriş yapmış kullanıcının vardiya döngüsü ve çalışma saatleri ayarlarını okur.",
          inputSchema: z.object({}),
          annotations: { readOnlyHint: true },
        }, async () => {
          const { data: authData, error: authError } = await supabase.auth.getUser();
          if (authError || !authData.user) throw new Error("Oturum doğrulanamadı.");

          const { data, error } = await supabase
            .from("user_settings")
            .select("cycle_anchor_date,cycle_anchor_shift,schedule_model,schedule_pattern,schedule_start_date,day_shift_start,day_shift_end,night_shift_start,night_shift_end,schedule_break_minutes,monthly_target_hours,default_work_hours,work_period_start_day,work_period_end_day")
            .eq("user_id", authData.user.id)
            .maybeSingle();

          if (error) throw new Error("Vardiya ayarları okunamadı.");
          return { content: [{ type: "text", text: JSON.stringify({ settings: data ?? null }) }] };
        });

        return server;
      });
      return handler.fetch(req);
    },
  ),
);
