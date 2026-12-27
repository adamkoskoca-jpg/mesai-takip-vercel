import { createClient } from "npm:@supabase/supabase-js@2.95.0";
const URL=Deno.env.get("SUPABASE_URL")!;
const ANON=Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const cors={"Access-Control-Allow-Origin":"https://mesaitakip.net.tr","Access-Control-Allow-Headers":"authorization, x-client-info, apikey, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
const reply=(status:number,body:unknown)=>new Response(JSON.stringify(body),{status,headers:cors});
Deno.serve(async(req)=>{
 if(req.method==="OPTIONS")return new Response("ok",{headers:cors});
 if(req.method!=="POST")return reply(405,{error:"method_not_allowed"});
 try{
  const token=(req.headers.get("Authorization")||"").replace(/^Bearer\s+/i,"");
  if(!token)return reply(401,{error:"unauthorized"});
  const caller=createClient(URL,ANON,{global:{headers:{Authorization:"Bearer "+token}},auth:{persistSession:false}});
  const {data:{user},error:authError}=await caller.auth.getUser(token);
  if(authError||!user)return reply(401,{error:"unauthorized"});
  if(user.app_metadata?.role!=="admin")return reply(403,{error:"forbidden"});
  const body=await req.json(),action=String(body.action||""),targetId=String(body.user_id||""),reason=String(body.reason||"").trim().slice(0,500);
  if(!targetId)return reply(400,{error:"user_id_required"});
  if(user.id===targetId&&["block","unblock"].includes(action))return reply(400,{error:"self_action_not_allowed"});
  const admin=createClient(URL,SERVICE,{auth:{persistSession:false}});
  const {data:{user:target},error:getErr}=await admin.auth.admin.getUserById(targetId);
  if(getErr||!target)return reply(404,{error:"user_not_found"});
  if(target.app_metadata?.role==="admin")return reply(403,{error:"admin_target_protected"});
  let auditAction="";
  if(action==="block"||action==="unblock"){
   if(action==="block"&&!reason)return reply(400,{error:"reason_required"});
   const {error:updateErr}=await admin.auth.admin.updateUserById(targetId,{ban_duration:action==="block"?"876000h":"none"});
   if(updateErr)return reply(400,{error:"user_update_failed"});
   if(action==="block")await admin.auth.admin.signOut(targetId,"global");
   auditAction=action==="block"?"user_blocked":"user_unblocked";
  }else if(action==="log_password_reset"){auditAction="password_reset_email_requested";}
  else return reply(400,{error:"unsupported_action"});
  const {error:logErr}=await admin.from("admin_audit_log").insert({actor_user_id:user.id,action:auditAction,target_user_id:targetId,target_email:target.email||null,details:{reason:reason||null,source:"admin_panel"}});
  if(logErr)return reply(500,{error:"audit_log_failed",action_applied:action!=="log_password_reset"});
  return reply(200,{ok:true,action:auditAction});
 }catch(_){return reply(500,{error:"internal_error"});}
});