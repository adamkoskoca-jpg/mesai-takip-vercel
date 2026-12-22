(()=> {
"use strict";
const URL="https://dtimfuvwzfuidyggnuxu.supabase.co",KEY="sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide";
if(!window.supabase?.createClient)return;
const db=window.supabase.createClient(URL,KEY);
const defaults={weeklyHours:45,monthlyTargetHours:180,payrollStartDay:1,monthlyThresholdEnabled:false,monthlyThresholdHours:180,salaryType:"gross",monthlySalary:"",hourlyDivisor:225,divisorMode:"custom",overtimeRate:1.5,contractExtraRate:1.25,breakMinutes:60,nightStart:"20:00",nightEnd:"06:00",nightLimit:7.5,nightException:false,averagingEnabled:false,averagingMonths:2,sector:"general",weekStartsOn:1};
let user=null,profile={...defaults},overlay;
const $=(root,id)=>root.querySelector("#"+id),el=(t,c,txt)=>{const n=document.createElement(t);if(c)n.className=c;if(txt!==undefined)n.textContent=txt;return n};
const style=el("style");style.textContent=`
#work-rules-open{border:1px solid #cbd5e1!important;border-radius:9px!important;background:#fff!important;color:#163f67!important;padding:8px 11px!important;font:650 13px system-ui!important;cursor:pointer!important}
#work-rules-overlay{position:fixed;inset:0;z-index:100060;background:#f4f7fb;color:#152238;display:none;flex-direction:column;overflow:auto;font:14px system-ui,-apple-system,Segoe UI,sans-serif}
#work-rules-overlay.open{display:flex}#work-rules-overlay *{box-sizing:border-box}
#work-rules-overlay header{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:14px max(16px,calc((100vw - 900px)/2));background:#163f67;color:#fff}
#work-rules-overlay header strong{font-size:17px;flex:1}#work-rules-overlay header button{border:1px solid #ffffff66;border-radius:9px;background:#ffffff18;color:#fff;padding:9px 13px}
#work-rules-overlay main{width:min(900px,100%);margin:0 auto;padding:16px}
#work-rules-overlay section{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:15px;margin-bottom:13px}
#work-rules-overlay h3{margin:0 0 12px;font-size:16px}
#work-rules-overlay .wr-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#work-rules-overlay label{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:700;color:#475569}
#work-rules-overlay input,#work-rules-overlay select{width:100%;min-width:0;border:1px solid #cbd5e1;border-radius:9px;padding:10px;background:#fff;color:#172033;font:inherit}
#work-rules-overlay .wr-check{display:flex;flex-direction:row;align-items:center;gap:8px;margin:10px 0}
#work-rules-overlay .wr-check input{width:auto}
#work-rules-overlay .wr-actions{display:flex;gap:8px;flex-wrap:wrap}
#work-rules-overlay .wr-primary{background:#155e75;color:white;border:0;border-radius:9px;padding:11px 15px;font-weight:750}
#work-rules-overlay .wr-note{font-size:12px;line-height:1.55;color:#64748b;margin:10px 0}
#work-rules-overlay .wr-result{background:#eff6ff;padding:12px;border-radius:10px;margin-top:10px;line-height:1.6}
#work-rules-overlay #wr-status{font-size:12px;margin-top:9px;min-height:18px}
@media(max-width:540px){#work-rules-overlay .wr-grid{grid-template-columns:1fr}}
`;document.head.append(style);
overlay=el("section");overlay.id="work-rules-overlay";overlay.innerHTML=`<header><button type="button" id="wr-back">‹ Geri</button><strong>Çalışma ve Ücret Kuralları</strong><span></span></header><main>
<section><h3>Çalışma düzeni</h3><p class="wr-note">Her kullanıcı kendi iş sözleşmesine ve vardiya düzenine göre ayar yapar. Vardiya takvimi ayrı, çalışma/ücret kuralları ayrıdır.</p><div class="wr-grid">
<label>Sözleşmedeki haftalık normal süre (saat)<input id="wr-weekly" type="number" min="1" max="90" step=".25"></label>
<label>Aylık işyeri hedefi (saat)<input id="wr-target" type="number" min="0" max="744" step=".25"></label>
<label>Maaş dönemi başlangıç günü<input id="wr-period" type="number" min="1" max="28"></label>
<label>Hafta başlangıcı<select id="wr-weekstart"><option value="1">Pazartesi</option><option value="0">Pazar</option><option value="6">Cumartesi</option></select></label>
<label>Mola süresi (dakika)<input id="wr-break" type="number" min="0" max="240"></label>
<label>Sektör / mevzuat profili<select id="wr-sector"><option value="general">Genel işçi (4857)</option><option value="security">Özel güvenlik</option><option value="health">Sağlık</option><option value="tourism">Turizm</option><option value="petroleum">Petrol arama/sondaj</option><option value="maritime">Deniz işçisi (ayrı mevzuat)</option><option value="press">Basın çalışanı (ayrı mevzuat)</option><option value="public">Kamu görevlisi (ayrı mevzuat)</option><option value="custom">Diğer / özel durum</option></select></label>
</div><label class="wr-check"><input id="wr-average" type="checkbox"> Yazılı denkleştirme anlaşmam var</label><div class="wr-grid"><label>Denkleştirme süresi (ay)<select id="wr-average-months"><option value="2">2 ay</option><option value="4">4 ay</option><option value="6">6 ay (uygulanabildiği özel durumlar)</option></select></label></div></section>
<section><h3>Gece çalışması</h3><div class="wr-grid">
<label>Gece dönemi başlangıcı<input id="wr-night-start" type="time"></label><label>Gece dönemi bitişi<input id="wr-night-end" type="time"></label>
<label>Gece çalışması günlük sınırı (saat)<input id="wr-night-limit" type="number" min="0" max="24" step=".25"></label>
</div><label class="wr-check"><input id="wr-night-exception" type="checkbox"> Sektörümde kanuni gece çalışması istisnası ve gerekli yazılı onay mevcut</label></section>
<section><h3>Maaş ve fazla çalışma</h3><div class="wr-grid">
<label>Maaş türü<select id="wr-salary-type"><option value="gross">Brüt maaş</option><option value="net">Net maaş</option><option value="hourly">Saatlik ücret</option><option value="daily">Günlük ücret</option></select></label>
<label>Aylık / esas maaş tutarı (TL)<input id="wr-salary" inputmode="decimal" placeholder="İsteğe bağlı"></label>
<label>Saatlik ücret böleni<input id="wr-divisor" type="number" min="1" max="744" step=".01"></label>
<label>Bölen yöntemi<select id="wr-divisor-mode"><option value="custom">Kullanıcının belirlediği</option><option value="225">225 (45 saatlik haftalık düzen için yaygın yöntem)</option><option value="weekly">Haftalık süreye göre hesapla</option></select></label>
<label>Fazla çalışma katsayısı<input id="wr-ot-rate" type="number" min="1" max="3" step=".05"></label>
<label>45 saate kadar fazla sürelerle çalışma katsayısı<input id="wr-extra-rate" type="number" min="1" max="3" step=".05"></label>
</div><label class="wr-check"><input id="wr-month-threshold" type="checkbox"> İşyerimin ayrıca aylık saat eşiği var</label><div class="wr-grid"><label>Aylık işyeri fazla mesai eşiği<input id="wr-month-threshold-hours" type="number" min="0" max="744" step=".25"></label></div><p class="wr-note">Aylık işyeri eşiği, kanuni haftalık fazla çalışma hesabından ayrı tutulur. Net maaştan brüt bordro hesabı; vergi matrahı, SGK tavanı, istisnalar ve yıl bilgisi gerektirdiği için burada otomatik kesin sonuç olarak gösterilmez.</p><div class="wr-result" id="wr-preview">Saatlik ücret ve fazla çalışma örneği için maaş tutarı gir.</div></section>
<div class="wr-actions"><button class="wr-primary" id="wr-save">Kuralları kaydet</button></div><div id="wr-status"></div>
</main>`;
document.body.append(overlay);
const ids={weekly:"wr-weekly",monthlyTargetHours:"wr-target",payrollStartDay:"wr-period",weekStartsOn:"wr-weekstart",breakMinutes:"wr-break",sector:"wr-sector",averagingEnabled:"wr-average",averagingMonths:"wr-average-months",nightStart:"wr-night-start",nightEnd:"wr-night-end",nightLimit:"wr-night-limit",nightException:"wr-night-exception",salaryType:"wr-salary-type",monthlySalary:"wr-salary",hourlyDivisor:"wr-divisor",divisorMode:"wr-divisor-mode",overtimeRate:"wr-ot-rate",contractExtraRate:"wr-extra-rate",monthlyThresholdEnabled:"wr-month-threshold",monthlyThresholdHours:"wr-month-threshold-hours"};
function fill(){for(const [k,id] of Object.entries(ids)){const n=$(overlay,id),v=profile[k]??defaults[k];if(n.type==="checkbox")n.checked=!!v;else n.value=v??""}preview()}
function read(){const p={};for(const [k,id] of Object.entries(ids)){const n=$(overlay,id);p[k]=n.type==="checkbox"?n.checked:n.type==="number"?Number(n.value||0):n.value}if(p.divisorMode==="225")p.hourlyDivisor=225;else if(p.divisorMode==="weekly")p.hourlyDivisor= p.weeklyHours*52/12;return p}
const parseMoney=v=>{let s=String(v||"").trim().replace(/\s/g,"");if(s.includes(",")&&s.includes("."))s=s.lastIndexOf(",")>s.lastIndexOf(".")?s.replace(/\./g,"").replace(",","."):s.replace(/,/g,"");else s=s.replace(",",".");const n=Number(s);return Number.isFinite(n)?n:0};
function preview(){const p=read(),salary=parseMoney($(overlay,"wr-salary").value),div=p.hourlyDivisor||225,hourly=salary/(p.salaryType==="hourly"?1:div),ot=hourly*p.overtimeRate;$(overlay,"wr-preview").textContent=salary>0?`Hesaplama önizlemesi: saatlik esas ücret yaklaşık ${hourly.toLocaleString("tr-TR",{maximumFractionDigits:2})} TL · fazla çalışma saat ücreti ${ot.toLocaleString("tr-TR",{maximumFractionDigits:2})} TL. Bu tutar brüt/net bordro kesintileri uygulanmadan önceki hesaplamadır.`:"Saatlik ücret ve fazla çalışma örneği için maaş tutarı gir."}
for(const id of ["wr-weekly","wr-salary","wr-divisor","wr-divisor-mode","wr-ot-rate","wr-extra-rate","wr-salary-type"])$(overlay,id).addEventListener("input",preview);
$(overlay,"wr-back").onclick=()=>overlay.classList.remove("open");
async function load(){const {data:{user:u},error:a}=await db.auth.getUser();if(a)throw a;if(!u)throw Error("Giriş yapmalısın.");user=u;const {data,error}=await db.from("work_rule_profiles").select("profile").eq("user_id",u.id).maybeSingle();if(error)throw error;profile={...defaults,...(data?.profile||{})};fill()}
async function save(){const b=$(overlay,"wr-save"),s=$(overlay,"wr-status");b.disabled=true;s.textContent="Kaydediliyor…";try{const p=read();if(p.weeklyHours<=0)throw Error("Haftalık normal süre 0'dan büyük olmalı.");if(p.payrollStartDay<1||p.payrollStartDay>28)throw Error("Maaş dönemi başlangıcı 1–28 arasında olmalı.");if(p.hourlyDivisor<=0)throw Error("Saatlik ücret böleni 0'dan büyük olmalı.");if(p.salaryType==="gross"&&parseMoney($(overlay,"wr-salary").value)<=0){}const {error}=await db.from("work_rule_profiles").upsert({user_id:user.id,profile:p,updated_at:new Date().toISOString()},{onConflict:"user_id"});if(error)throw error;profile=p;s.textContent="Ayarlar kaydedildi. Bu profil yalnızca kendi hesabında geçerlidir."}catch(e){s.textContent="Kaydedilemedi: "+e.message;s.style.color="#b91c1c"}finally{b.disabled=false}}
$(overlay,"wr-save").onclick=save;
function mountButton(){if(!user||document.getElementById("work-rules-open"))return;const logout=[...document.querySelectorAll("button")].find(x=>x.textContent.replace(/\s+/g," ").trim()==="Çıkış");if(!logout?.parentElement)return;const b=el("button",null,"Çalışma Kuralları");b.id="work-rules-open";b.type="button";b.className=logout.className;b.onclick=async()=>{overlay.classList.add("open");$(overlay,"wr-status").textContent="Yükleniyor…";try{await load();$(overlay,"wr-status").textContent="Kişisel çalışma ve ücret kurallarını düzenleyebilirsin."}catch(e){$(overlay,"wr-status").textContent=e.message}};logout.parentElement.insertBefore(b,logout)}
async function auth(s){user=s?.user||null;if(!user){overlay.classList.remove("open");document.getElementById("work-rules-open")?.remove();return}mountButton()}
db.auth.getSession().then(x=>auth(x.data.session)).catch(()=>{});db.auth.onAuthStateChange((_e,s)=>setTimeout(()=>auth(s),0));const mo=new MutationObserver(()=>mountButton());if(document.body)mo.observe(document.body,{childList:true,subtree:true});
})();
