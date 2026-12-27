(()=>{"use strict";
const DBURL="https://dtimfuvwzfuidyggnuxu.supabase.co",DBKEY="sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide";
if(!window.supabase?.createClient||window.__mealInlineLoaded)return;window.__mealInlineLoaded=true;
const db=window.supabase.createClient(DBURL,DBKEY);let user=null,observer=null,loading=false;const cache=window.__mealInlineCache||(window.__mealInlineCache={});
const css=document.createElement("style");css.textContent=".meal-category-fields{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:0 0 12px}.meal-category-fields label{display:flex;flex-direction:column;gap:6px;font-size:12px;font-weight:700}.meal-category-fields input{width:100%;min-width:0;box-sizing:border-box;padding:10px;border:1px solid var(--border,#cbd5e1);border-radius:9px;background:var(--input,#fff);color:var(--text,#172033);font:inherit}.meal-category-note{grid-column:1/-1;font-size:11px;line-height:1.45;color:var(--muted,#64748b)}@media(max-width:520px){.meal-category-fields{grid-template-columns:1fr}}";document.head.append(css);
const norm=s=>String(s||"").replace(/\s+/g," ").trim().toLocaleLowerCase("tr-TR");
const dateOf=wrap=>wrap?.dataset?.workDate||wrap?.querySelector('input[type="date"]')?.value||"";
const money=n=>(Number(n)||0).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+" TL";
async function read(date){if(!user||!date)return null;const q=await db.from("shift_days").select("meal_allowance,lunch_allowance,evening_allowance,night_allowance").eq("user_id",user.id).eq("work_date",date).maybeSingle();if(q.error)throw q.error;return q.data}
function setNative(input,value){const setter=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value").set;setter.call(input,String(value));input.dispatchEvent(new Event("input",{bubbles:true}));input.dispatchEvent(new Event("change",{bubbles:true}))}
function attach(label){
 if(label.dataset.mealEnhanced==="1")return;
 const base=label.querySelector("input");if(!base)return;
 const wrap=label.closest("section")||label.parentElement;if(!wrap)return;
 label.dataset.mealEnhanced="1";label.style.display="none";
 const box=document.createElement("div");box.className="meal-category-fields";
 const fields={};for(const [key,title] of [["lunch","Öğle yemeği (TL)"],["evening","Akşam yemeği (TL)"],["night","Gece yemeği (TL)"]]){
  const l=document.createElement("label");l.textContent=title;const input=document.createElement("input");input.type="number";input.min="0";input.step="0.01";input.inputMode="decimal";input.value="0";l.append(input);box.append(l);fields[key]=input;
 }
 const note=document.createElement("div");note.className="meal-category-note";box.append(note);label.insertAdjacentElement("afterend",box);
 let touched=false,activeDate="";
 const total=()=>Object.values(fields).reduce((s,x)=>s+(Number(x.value)||0),0);
 const updateBase=()=>setNative(base,total().toFixed(2));
 Object.values(fields).forEach(input=>input.addEventListener("input",()=>{touched=true;updateBase();note.textContent="Toplam yemek: "+money(total())}));
 const load=async()=>{const date=dateOf(wrap);if(!date||date===activeDate)return;activeDate=date;touched=!!cache[date]?.touched;try{if(cache[date]){fields.lunch.value=cache[date].values.lunch_allowance;fields.evening.value=cache[date].values.evening_allowance;fields.night.value=cache[date].values.night_allowance;note.textContent="Toplam yemek: "+money(total());updateBase();return}const row=await read(date);if(!row)return;fields.lunch.value=Number(row.lunch_allowance||0);fields.evening.value=Number(row.evening_allowance||0);fields.night.value=Number(row.night_allowance||0);const sum=Number(row.lunch_allowance||0)+Number(row.evening_allowance||0)+Number(row.night_allowance||0);cache[date]={values:values(),touched:false};note.textContent=sum>0?"Kayıtlı kategori toplamı: "+money(sum):(Number(row.meal_allowance)>0?"Bu kayıtta eski toplam "+money(row.meal_allowance)+" olarak duruyor. Kategorilere sen dağıtmadan değiştirilmez.":"Öğle, akşam ve gece tutarlarını ayrı gir.");}catch(e){note.textContent="Yemek bilgisi okunamadı: "+(e.message||"")}};
 const dateInput=wrap.querySelector('input[type="date"]');dateInput?.addEventListener("change",()=>{activeDate="";load()});
 const saveButtons=[...wrap.querySelectorAll("button")].filter(b=>/mesai kaydını ekle|kaydet/i.test(norm(b.textContent)));
 saveButtons.forEach(btn=>btn.addEventListener("click",()=>{if(!touched)return;const date=dateOf(wrap),values=values();if(!date)return;let tries=0;const persist=async()=>{tries++;try{const check=await db.from("shift_days").select("work_date,meal_allowance").eq("user_id",user.id).eq("work_date",date).maybeSingle();if(check.error)throw check.error;if(!check.data||Math.abs(Number(check.data.meal_allowance||0)-Object.values(values).reduce((a,n)=>a+n,0))>0.011){if(tries<18)return setTimeout(persist,450);note.textContent="Ana mesai kaydı tamamlanmadığı için kategori kaydı beklemede kaldı.";return}const result=await db.from("shift_days").update(values).eq("user_id",user.id).eq("work_date",date);if(result.error)throw result.error;note.textContent="Kategori tutarları kaydedildi. Toplam: "+money(total());cache[date]={values,touched:false};window.dispatchEvent(new CustomEvent("meal-categories-updated",{detail:{date,values,mealAllowance:total()}}));touched=false}catch(e){note.textContent="Kategori kaydı tamamlanamadı: "+(e.message||"")}};setTimeout(persist,350)},true));
 load();
}
window.addEventListener("meal-categories-updated",e=>{const d=e.detail;if(d?.date&&d.values)cache[d.date]={values:{lunch_allowance:Number(d.values.lunch_allowance)||0,evening_allowance:Number(d.values.evening_allowance)||0,night_allowance:Number(d.values.night_allowance)||0},touched:false}});\nfunction scan(){if(!user)return;document.querySelectorAll("label").forEach(label=>{const text=norm(label.childNodes[0]?.textContent||"");if((text==="yemek (₺)"||text==="yemek (tl)")&&label.querySelector("input")&&!label.closest(".meal-category-fields"))attach(label)})}
async function auth(session){user=session?.user||null;if(!user)return;scan();if(!observer){observer=new MutationObserver(()=>scan());observer.observe(document.body,{childList:true,subtree:true})}}
db.auth.getSession().then(x=>auth(x.data.session)).catch(()=>{});db.auth.onAuthStateChange((_e,s)=>setTimeout(()=>auth(s),0));
})();