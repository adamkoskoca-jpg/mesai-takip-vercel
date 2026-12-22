(()=> {
"use strict";
const URL="https://dtimfuvwzfuidyggnuxu.supabase.co";
const KEY="sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide";
if(!window.supabase?.createClient)return;
const db=window.supabase.createClient(URL,KEY);
const START='input[aria-label="Maaş dönemi başlangıç tarihi"]';
const END='input[aria-label="Maaş dönemi bitiş tarihi"]';
let user=null,loadedUserId=null,loading=false;
const bound=new WeakSet();
function fields(){return {start:document.querySelector(START),end:document.querySelector(END)}}
function status(text,bad=false){
 const el=document.getElementById("payroll-period-status");
 if(el){el.textContent=text;el.style.color=bad?"#b91c1c":"#0f766e";}
}
function setReactValue(input,value){
 const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")?.set;
 if(setter)setter.call(input,value);else input.value=value;
 input.dispatchEvent(new Event("input",{bubbles:true}));
 input.dispatchEvent(new Event("change",{bubbles:true}));
}
function ensureControls(){
 const {start,end}=fields();
 if(!start||!end)return false;
 const holder=start.parentElement;
 if(!holder)return false;
 if(!document.getElementById("payroll-period-save")){
  const button=document.createElement("button");
  button.id="payroll-period-save";button.type="button";button.textContent="Kaydet";
  button.style.cssText="padding:6px 11px;border:1px solid var(--border-color,#cbd5e1);border-radius:8px;background:var(--card-bg,#fff);color:inherit;font:inherit;font-weight:650;cursor:pointer";
  const label=document.createElement("span");
  label.id="payroll-period-status";label.setAttribute("role","status");
  label.style.cssText="font-size:11px;min-width:72px;color:#64748b";
  holder.append(button,label);
  button.addEventListener("click",save);
 }
 for(const input of [start,end]){
  if(!bound.has(input)){
   bound.add(input);
   input.addEventListener("change",()=>status("Değişiklikleri kaydetmen gerekiyor."));
  }
 }
 return true;
}
async function loadPreferences(){
 if(!user||loadedUserId===user.id||loading)return;
 if(!ensureControls())return;
 loading=true;
 try{
  const {data,error}=await db.from("payroll_period_preferences")
   .select("start_date,end_date").eq("user_id",user.id).maybeSingle();
  if(error)throw error;
  if(data?.start_date&&data?.end_date&&data.end_date>=data.start_date){
   const {start,end}=fields();
   setReactValue(start,String(data.start_date).slice(0,10));
   setReactValue(end,String(data.end_date).slice(0,10));
   status("Kayıtlı dönem yüklendi.");
  }
  loadedUserId=user.id;
 }catch(e){status(e.message||"Maaş dönemi yüklenemedi.",true)}
 finally{loading=false}
}
async function save(){
 if(!user){status("Önce giriş yapmalısın.",true);return}
 const {start,end}=fields();
 if(!start?.value||!end?.value||end.value<start.value){status("Başlangıç ve bitiş tarihlerini kontrol et.",true);return}
 const button=document.getElementById("payroll-period-save");
 if(button)button.disabled=true;
 try{
  const {error}=await db.from("payroll_period_preferences").upsert({
   user_id:user.id,start_date:start.value,end_date:end.value,updated_at:new Date().toISOString()
  },{onConflict:"user_id"});
  if(error)throw error;
  loadedUserId=user.id;status("Maaş dönemi kaydedildi.");
 }catch(e){status(e.message||"Maaş dönemi kaydedilemedi.",true)}
 finally{if(button)button.disabled=false}
}
async function setSession(session){
 const next=session?.user||null;
 if(user?.id!==next?.id){user=next;loadedUserId=null}
 if(user){ensureControls();await loadPreferences()}
}
db.auth.getSession().then(x=>setSession(x.data.session)).catch(()=>{});
db.auth.onAuthStateChange((_event,session)=>setTimeout(()=>setSession(session),0));
const observer=new MutationObserver(()=>{if(user){ensureControls();loadPreferences()}});
if(document.body)observer.observe(document.body,{childList:true,subtree:true});
})();
