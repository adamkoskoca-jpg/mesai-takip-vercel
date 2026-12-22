import { createClient } from "npm:@supabase/supabase-js@2.95.0";
import webpush from "npm:web-push@3.6.7";

const corsHeaders = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const admin = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { autoRefreshToken: false, persistSession: false } });
function json(body: unknown, status = 200) { return Response.json(body, { status, headers: corsHeaders }); }
function istanbulDate(date = new Date()) { const p = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(date); const v = (t: string) => p.find(x => x.type === t)?.value ?? ""; return `${v("year")}-${v("month")}-${v("day")}`; }
function addDays(s: string, n: number) { const d = new Date(s + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0,10); }
function startEpoch(date: string, time: string) { const t = /^\d{2}:\d{2}(:\d{2})?$/.test(time) ? (time.length === 5 ? time + ":00" : time) : "08:00:00"; return Date.parse(`${date}T${t}+03:00`); }
function scheduledWorkday(date: string, settings: any) {
  const d = new Date(date + "T12:00:00Z");
  if (settings.schedule_model === "weekdays") return (settings.schedule_workdays || [1,2,3,4,5]).includes(d.getUTCDay() || 7);
  const anchor = String(settings.schedule_start_date || settings.cycle_anchor_date || "2026-11-10").slice(0,10);
  const diff = Math.round((d.getTime() - new Date(anchor + "T12:00:00Z").getTime()) / 86400000);
  const pattern = Array.isArray(settings.schedule_pattern) && settings.schedule_pattern.length ? settings.schedule_pattern : [{type:"day",days:2},{type:"night",days:2},{type:"off",days:2}];
  const total = pattern.reduce((n:number,x:any)=>n+Math.max(0,Number(x.days)||0),0) || 6;
  let pos = ((diff + 1) % total + total) % total;
  for (const item of pattern) { const days = Math.max(0,Number(item.days)||0); if (pos < days) return item.type !== "off"; pos -= days; }
  return false;
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" },405);
  try {
    const { data: cfg, error: ce } = await admin.rpc("get_shift_push_config");
    if (ce) throw ce;
    if (!cfg?.shift_reminder_cron_token || req.headers.get("x-cron-secret") !== cfg.shift_reminder_cron_token) return json({error:"Unauthorized"},401);
    if (!cfg.shift_reminder_vapid_public_key || !cfg.shift_reminder_vapid_private_key) return json({error:"Push keys are not initialized"},503);
    webpush.setVapidDetails(cfg.shift_reminder_vapid_subject || "mailto:admin@mesai-takip.com", cfg.shift_reminder_vapid_public_key, cfg.shift_reminder_vapid_private_key);
    const now = Date.now(), today = istanbulDate();
    const { data: prefs, error: pe } = await admin.from("notification_prefs").select("user_id,missed_mark_enabled,missed_mark_delay_minutes,pre_shift_enabled,pre_shift_minutes,overtime_enabled,overtime_threshold_hours").or("missed_mark_enabled.eq.true,pre_shift_enabled.eq.true,overtime_enabled.eq.true");
    if (pe) throw pe;
    if (!prefs?.length) return json({sent:0,users:0,date:today});
    const ids = prefs.map((p:any)=>p.user_id);
    const [settingsR, todayR, subsR, logsR, periodR, leavesR] = await Promise.all([
      admin.from("user_settings").select("user_id,day_shift_start,night_shift_start,payroll_start_day,monthly_target_hours,cycle_anchor_date,schedule_start_date,schedule_model,schedule_pattern,schedule_workdays").in("user_id",ids),
      admin.from("shift_days").select("user_id,work_date,shift_type,attended").in("user_id",ids).eq("work_date",today),
      admin.from("push_subscriptions").select("id,user_id,subscription").in("user_id",ids),
      admin.from("notification_log").select("user_id,kind,work_date").in("user_id",ids).gte("work_date",addDays(today,-40)),
      admin.from("shift_days").select("user_id,work_date,shift_type,attended,work_duration_hours,extra_shift_hours").in("user_id",ids).gte("work_date",addDays(today,-40)).lte("work_date",today).eq("attended",true),
      admin.from("planned_leaves").select("user_id,start_date,end_date,leave_type").in("user_id",ids).lte("start_date",today).gte("end_date",addDays(today,-40))
    ]);
    for (const r of [settingsR,todayR,subsR,logsR,periodR,leavesR]) if(r.error) throw r.error;
    const settings=settingsR.data??[], days=todayR.data??[], subs=subsR.data??[], logs=logsR.data??[], periodDays=periodR.data??[], leaves=leavesR.data??[];
    async function send(userId:string,kind:"pre_shift"|"missed_mark"|"overtime_threshold",title:string,body:string,logDate=today) {
      const { data: claim, error: claimError } = await admin.from("notification_log").insert({user_id:userId,kind,work_date:logDate}).select("user_id").maybeSingle();
      if (claimError) { if ((claimError as any).code === "23505") return false; console.error("Notification claim failed",claimError.message); return false; }
      if (!claim) return false;
      const targets=subs.filter((x:any)=>x.user_id===userId); let delivered=false;
      for(const target of targets) {
        try { await webpush.sendNotification(target.subscription,JSON.stringify({title,body,tag:`${kind}-${logDate}`,url:`/?date=${kind==="overtime_threshold"?today:logDate}`}),{TTL:3600}); delivered=true; }
        catch(e) { const status=(e as any)?.statusCode; if(status===404||status===410) await admin.from("push_subscriptions").delete().eq("id",target.id); else console.error("Push delivery failed",status,String(e)); }
      }
      if(delivered) {
        const {error:ne}=await admin.from("system_notifications").insert({user_id:userId,notification_type:kind,title,body,metadata:{work_date:logDate}});
        if(ne) console.error("In-app notification failed",ne.message);
      } else {
        await admin.from("notification_log").delete().eq("user_id",userId).eq("kind",kind).eq("work_date",logDate);
      }
      return delivered;
    }
    let sent=0;
    for(const pref of prefs as any[]) {
      const s:any=settings.find((x:any)=>x.user_id===pref.user_id)??{};
      const day=days.find((x:any)=>x.user_id===pref.user_id);
      const onLeave=leaves.some((x:any)=>x.user_id===pref.user_id&&x.start_date<=today&&x.end_date>=today);
      const already=(kind:string,date=today)=>logs.some((x:any)=>x.user_id===pref.user_id&&x.kind===kind&&x.work_date===date);
      if(day && !onLeave && (day.shift_type==="day"||day.shift_type==="night")) {
        const time=day.shift_type==="day"?(s.day_shift_start??"08:00:00"):(s.night_shift_start??"20:00:00");
        const start=startEpoch(today,String(time));
        if(Number.isFinite(start)) {
          if(pref.pre_shift_enabled&&!already("pre_shift")) { const from=start-pref.pre_shift_minutes*60000; if(now>=from&&now<start) { const mins=Math.max(1,Math.round((start-now)/60000)); if(await send(pref.user_id,"pre_shift","Vardiya yaklaşıyor",`${day.shift_type==="night"?"Gece":"Gündüz"} vardiyan yaklaşık ${mins} dakika sonra başlıyor.`)) sent++; } }
          if(pref.missed_mark_enabled&&!day.attended&&!already("missed_mark")) { const from=start+pref.missed_mark_delay_minutes*60000; if(now>=from&&now<from+3*3600000) { if(await send(pref.user_id,"missed_mark","İşe gittim işaretlenmedi","Vardiyan başladı ama bugünü “İşe gittim” olarak işaretlemedin.")) sent++; } }
        }
      }
      if(pref.overtime_enabled) {
        const startDay=Math.min(28,Math.max(1,Number(s.payroll_start_day)||10));
        const todayDate=new Date(today+"T12:00:00Z"); let y=todayDate.getUTCFullYear(),m=todayDate.getUTCMonth();
        if(todayDate.getUTCDate()<startDay){m--;if(m<0){m=11;y--;}}
        const periodStart=`${y}-${String(m+1).padStart(2,"0")}-${String(startDay).padStart(2,"0")}`;
        if(!already("overtime_threshold",periodStart)) {
          const actual=periodDays.filter((x:any)=>x.user_id===pref.user_id&&x.work_date>=periodStart&&x.attended&&x.shift_type!=="off");
          const actualDates=new Set(actual.map((x:any)=>x.work_date));
          const totalActual=actual.reduce((sum:number,x:any)=>sum+Number(x.work_duration_hours||0)+Number(x.extra_shift_hours||0),0);
          const leaveDates=new Set<string>();
          for(const leave of leaves) { if(leave.user_id!==pref.user_id||leave.leave_type==="unpaid") continue; let d=leave.start_date>periodStart?leave.start_date:periodStart; const end=leave.end_date<today?leave.end_date:today; for(;d<=end;d=addDays(d,1)) if(!actualDates.has(d)&&scheduledWorkday(d,s)) leaveDates.add(d); }
          const total=totalActual+leaveDates.size*7.5;
          const threshold=Math.min(Number(s.monthly_target_hours)||180,Number(pref.overtime_threshold_hours)||160);
          if(total>=threshold) if(await send(pref.user_id,"overtime_threshold","Fazla mesai sınırına yaklaşıyorsun",`Bu hesap döneminde ${total.toFixed(1)} saat çalıştın. ${threshold} saatlik uyarı eşiğine ulaştın; normal hedefin ${Number(s.monthly_target_hours)||180} saat.`,periodStart)) sent++;
        }
      }
    }
    return json({sent,users:prefs.length,date:today});
  } catch(error) { console.error("shift-notifier error",error); return json({error:"Bildirim işlemi tamamlanamadı."},500); }
});
