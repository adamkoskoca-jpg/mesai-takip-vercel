(()=>{"use strict";
const CONFIG=window.MESAI_CONFIG||{};
const DB_URL=CONFIG.supabaseUrl||"https://dtimfuvwzfuidyggnuxu.supabase.co";
const DB_KEY=CONFIG.supabaseKey||"sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide";
if(!window.supabase?.createClient||!window.MesaiPayrollEngine)return;
const db=window.supabase.createClient(DB_URL,DB_KEY);
let user=null, profile=null, rules=null, loading=false, observer=null, mountedFor=null;
const $=(s,root=document)=>root.querySelector(s);
const money=n=>(Number(n)||0).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+" TL";
const num=v=>{const n=Number(String(v??"").replace(",", "."));return Number.isFinite(n)&&n>0?n:0;};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const defaults=()=>({
  grossMonthlySalary:0,previousCumulativeTaxBase:0,disabilityDegree:0,otherMonthlyTaxBaseRelief:0,
  employmentStartMonth:1,company:{
    overtimeMultiplier:1.5,hourlyWageDivisor:225,applyMinimumWageExemption:true,
    mealIncludedInIncomeTax:true,mealIncludedInSgkBase:false,mealIncludedInStampBase:false,
    transportIncludedInIncomeTax:true,transportIncludedInSgkBase:false,transportIncludedInStampBase:false
  }
});
function normalized(p){const d=defaults();return {...d,...(p||{}),company:{...d.company,...(p?.company||{})}};}
async function loadRules(){if(rules)return rules;const res=await fetch("/payroll-tax-rules-2027.json",{cache:"no-cache"});if(!res.ok)throw new Error("2027 mevzuat tablosu yüklenemedi.");rules=await res.json();return rules;}
async function loadProfile(){
  if(!user)return;
  const r=await db.from("payroll_profiles").select("profile").eq("user_id",user.id).maybeSingle();
  if(r.error)throw r.error;
  profile=normalized(r.data?.profile);
}
function currentMonth(){const d=new Date();return d.getMonth()===11?1:d.getMonth()+2;}
function currentYear(){const d=new Date();return d.getMonth()===11?d.getFullYear()+1:d.getFullYear();}
function field(id,label,value,type="number",extra=""){
 return '<label class="pfe-field"><span>'+label+'</span><input id="'+id+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
}
function selectField(id,label,value,options){
 return '<label class="pfe-field"><span>'+label+'</span><select id="'+id+'">'+options.map(x=>'<option value="'+x[0]+'" '+(String(x[0])===String(value)?"selected":"")+'>'+x[1]+'</option>').join("")+'</select></label>';
}
function toggle(id,label,checked){
 return '<label class="pfe-toggle"><input id="'+id+'" type="checkbox" '+(checked?"checked":"")+'><span>'+label+'</span></label>';
}
function mount(){
 const content=$("#content"),active=$('.sidebar [data-page="pay"].active');
 if(!content||!active||!user||loading||$("#payroll-forecast-card",content))return;
 const p=normalized(profile);
 const section=document.createElement("section");
 section.className="card";
 section.id="payroll-forecast-card";
 const month=currentMonth(),year=currentYear();
 const degreeOptions=[[0,"Yok"],[1,"1. derece"],[2,"2. derece"],[3,"3. derece"]];
 section.innerHTML='<div class="pfe-head"><div><h3>Gelecek Ay Maaş Tahmini</h3><p class="muted">Brüt ücret, kümülatif vergi matrahı ve şirket bordro kurallarıyla hesaplanır.</p></div><span class="pfe-year">'+year+'</span></div>'+
 '<div class="pfe-privacy">🔒 Bordro ayarların kullanıcı hesabına bağlı özel kayıttır; diğer kullanıcıların erişimi satır düzeyinde güvenlikle engellenir.</div>'+
 '<div class="pfe-grid">'+
 field("pfe-gross","Aylık brüt ücret (₺)",p.grossMonthlySalary,"number",'min="0" step="0.01"')+
 field("pfe-cumulative","Önceki ay sonu kümülatif GV matrahı (₺)",p.previousCumulativeTaxBase,"number",'min="0" step="0.01"')+
 selectField("pfe-start-month","Bu işyerinde işe giriş ayı",p.employmentStartMonth,Array.from({length:12},(_,i)=>[i+1,new Date(2027,i,1).toLocaleDateString("tr-TR",{month:"long"})]))+
 selectField("pfe-disability","Engellilik indirimi (yalnızca hak kazanıyorsan)",p.disabilityDegree,degreeOptions)+
 '<div class="pfe-overtime-box"><b>Fazla mesai saatleri</b><p class="muted">Her zam oranı için saatleri ayrı gir. Ücret brüt maaşın 225’e bölünmesiyle hesaplanır.</p><div class="pfe-overtime-grid">'+
 field("pfe-ot-50","%50 zamlı (1,5 kat)",0,"number",'min="0" step="0.5"')+
 field("pfe-ot-100","%100 zamlı (2 kat)",0,"number",'min="0" step="0.5"')+
 field("pfe-ot-150","%150 zamlı (2,5 kat)",0,"number",'min="0" step="0.5"')+
 field("pfe-ot-custom-hours","Özel oranlı mesai saati",0,"number",'min="0" step="0.5"')+
 field("pfe-ot-custom-rate","Özel zam oranı (%)",50,"number",'min="0" step="1"')+
 '</div></div>'+
 field("pfe-holiday","Bayram / hafta tatili brüt ödemesi (₺)",0,"number",'min="0" step="0.01"')+
 field("pfe-bonus","Prim / ikramiye brüt (₺)",0,"number",'min="0" step="0.01"')+
 field("pfe-other-taxable","Diğer vergiye tabi brüt ödemeler (₺)",0,"number",'min="0" step="0.01"')+
 field("pfe-other-relief","Diğer aylık vergi matrahı indirimi (₺)",p.otherMonthlyTaxBaseRelief||0,"number",'min="0" step="0.01"')+
 field("pfe-actual-net","Gerçek bordrodaki net tutar (karşılaştırma için)",0,"number",'min="0" step="0.01"')+
 field("pfe-meal","Aylık yemek ödemesi (₺)",0,"number",'min="0" step="0.01"')+
 field("pfe-meal-days","Yemek istisnası uygulanacak gün",0,"number",'min="0" max="31" step="1"')+
 field("pfe-transport","Aylık yol ödemesi (₺)",0,"number",'min="0" step="0.01"')+
 field("pfe-transport-days","Yol istisnası uygulanacak gün",0,"number",'min="0" max="31" step="1"')+
 field("pfe-other-deductions","Diğer net kesintiler (₺)",0,"number",'min="0" step="0.01"')+
 '</div><details class="pfe-company"><summary>Şirketin yemek ve yol bordro uygulaması</summary><div class="pfe-toggle-grid">'+
 '<div><b>Yemek ödemesi</b>'+toggle("pfe-meal-income","Gelir vergisi matrahına dahil",p.company.mealIncludedInIncomeTax)+toggle("pfe-meal-sgk","SGK matrahına dahil",p.company.mealIncludedInSgkBase)+toggle("pfe-meal-stamp","Damga vergisi matrahına dahil",p.company.mealIncludedInStampBase)+'</div>'+
 '<div><b>Yol ödemesi</b>'+toggle("pfe-transport-income","Gelir vergisi matrahına dahil",p.company.transportIncludedInIncomeTax)+toggle("pfe-transport-sgk","SGK matrahına dahil",p.company.transportIncludedInSgkBase)+toggle("pfe-transport-stamp","Damga vergisi matrahına dahil",p.company.transportIncludedInStampBase)+'</div></div>'+toggle("pfe-apply-exemption","Bu işyerinde asgari ücret gelir ve damga vergisi istisnası uygulanıyor",p.company.applyMinimumWageExemption)+'</details>'+
 '<div class="pfe-actions"><button class="btn light" id="pfe-save" type="button">Bordro ayarlarımı kaydet</button><button class="btn" id="pfe-calc" type="button">Gelecek ayı hesapla</button></div>'+
 '<div id="pfe-result" class="pfe-result" aria-live="polite">Brüt ücretini ve önceki kümülatif vergi matrahını girerek tahmin oluştur.</div>'+
 '<p class="muted pfe-foot">Bu sonuç tahmindir; şirket bordrosundaki istisna, yan hak, SGK kapsamı ve özel kesintiler farklılık gösterebilir. 2027 kuralları yüklüdür; başka yıl için o yılın resmî parametreleri gerekir.</p>';
 content.append(section);
 $("#pfe-save",section).addEventListener("click",save);
 $("#pfe-calc",section).addEventListener("click",calculate);
}
function readForm(){
 const p=normalized(profile),v=id=>$("#"+id)?.value;
 p.grossMonthlySalary=num(v("pfe-gross"));
 p.previousCumulativeTaxBase=num(v("pfe-cumulative"));
 p.employmentStartMonth=Number(v("pfe-start-month"))||1;
 p.disabilityDegree=Number(v("pfe-disability"))||0;
 p.otherMonthlyTaxBaseRelief=num(v("pfe-other-relief"));
 p.company.overtimeMultiplier=Number(v("pfe-overtime-rate"))||1.5;
 p.company.hourlyWageDivisor=225;
 p.company.applyMinimumWageExemption=!!$("#pfe-apply-exemption")?.checked;
 for(const [key,id] of [["mealIncludedInIncomeTax","pfe-meal-income"],["mealIncludedInSgkBase","pfe-meal-sgk"],["mealIncludedInStampBase","pfe-meal-stamp"],["transportIncludedInIncomeTax","pfe-transport-income"],["transportIncludedInSgkBase","pfe-transport-sgk"],["transportIncludedInStampBase","pfe-transport-stamp"]])p.company[key]=!!$("#"+id)?.checked;
 return p;
}
async function save(){
 const button=$("#pfe-save"),status=$("#pfe-result");if(!user||!button)return;
 const next=readForm();if(!(next.grossMonthlySalary>0)){status.textContent="Önce aylık brüt ücretini gir.";return;}
 button.disabled=true;button.textContent="Kaydediliyor…";
 try{
  const payload={...next,updatedAt:new Date().toISOString()};
  const r=await db.from("payroll_profiles").upsert({user_id:user.id,profile:payload,updated_at:new Date().toISOString()},{onConflict:"user_id"});
  if(r.error)throw r.error;profile=payload;status.textContent="Bordro ayarların güvenli şekilde kaydedildi.";
 }catch(e){status.textContent="Kaydedilemedi. Bağlantıyı ve hesabını kontrol et.";}
 finally{button.disabled=false;button.textContent="Bordro ayarlarımı kaydet";}
}
function calculate(){
 const p=readForm(),out=$("#pfe-result");if(!out)return;
 if(!(p.grossMonthlySalary>0)){out.textContent="Aylık brüt ücretini gir.";return;}
 if(currentYear()!==2027){out.textContent="Bu yıl için doğrulanmış vergi tablosu henüz yüklenmedi.";return;}
 try{
  const legal={...rules,employeeSgkRate:rules.employeeContributions.sgkRate,employeeUnemploymentRate:rules.employeeContributions.unemploymentRate,monthlySgkBaseCap:rules.sgkMonthlyBaseCap.amount,incomeTaxBrackets:rules.incomeTaxBrackets.wage};
  const degree=String(p.disabilityDegree),relief=degree==="0"?0:Number(rules.exemptions.disabilityMonthlyTaxBaseDeduction["degree"+degree]||0);
  const meal=num($("#pfe-meal")?.value),mealDays=Math.min(31,num($("#pfe-meal-days")?.value)),transport=num($("#pfe-transport")?.value),transportDays=Math.min(31,num($("#pfe-transport-days")?.value));
  const month=currentMonth();
  const result=window.MesaiPayrollEngine.calculateMonthlyPayroll({
   rules:legal,employee:{grossMonthlySalary:p.grossMonthlySalary,previousCumulativeTaxBase:p.previousCumulativeTaxBase,disabilityReliefMonthly:relief,otherMonthlyTaxBaseRelief:p.otherMonthlyTaxBaseRelief},
   company:p.company,period:{month,employmentStartMonth:p.employmentStartMonth},
   earnings:{overtimeTiers:[
    {hours:num($("#pfe-ot-50")?.value),multiplier:1.5},
    {hours:num($("#pfe-ot-100")?.value),multiplier:2},
    {hours:num($("#pfe-ot-150")?.value),multiplier:2.5},
    {hours:num($("#pfe-ot-custom-hours")?.value),multiplier:1+num($("#pfe-ot-custom-rate")?.value)/100}
   ],holidayGross:num($("#pfe-holiday")?.value),bonusGross:num($("#pfe-bonus")?.value),otherTaxableGross:num($("#pfe-other-taxable")?.value),mealGross:meal,transportGross:transport},
   exemptions:{mealIncomeTaxExemptBase:Math.min(meal,mealDays*rules.exemptions.dailyMealIncomeTaxBase),transportIncomeTaxExemptBase:Math.min(transport,transportDays*rules.exemptions.dailyTransportIncomeTaxBase),...(p.company.applyMinimumWageExemption?{}:{incomeTaxExemption:0,stampTaxExemptionBase:0})},
   deductions:{otherDeductions:num($("#pfe-other-deductions")?.value)}
  });
  const lines=[["Brüt toplam",result.gross],["SGK işçi payı",result.sgk],["İşsizlik işçi payı",result.unemployment],["Gelir vergisi (istisna öncesi)",result.incomeTaxBeforeExemption],["Asgari ücret gelir vergisi istisnası",-result.incomeTaxExemption],["Ödenecek gelir vergisi",result.incomeTax],["Damga vergisi",result.stampTax],["Diğer kesintiler",result.otherDeductions],["Toplam kesinti",result.totalDeductions]];
  const actualNet=num($("#pfe-actual-net")?.value),comparison=actualNet>0?'<p class="pfe-meta">Gerçek bordro ile fark: <b>'+money(actualNet-result.netPay)+'</b></p>':'';
  out.innerHTML='<div class="pfe-net"><span>Tahmini net ödeme</span><strong>'+money(result.netPay)+'</strong></div><div class="pfe-breakdown">'+lines.map(x=>'<div><span>'+x[0]+'</span><b>'+((x[1]<0?"− ":"")+money(Math.abs(x[1])))+'</b></div>').join("")+'</div><p class="pfe-meta">Yeni kümülatif GV matrahı: <b>'+money(result.currentCumulativeTaxBase)+'</b> · '+month+'/2027</p>'+comparison;
 }catch(e){out.textContent="Hesaplama yapılamadı: "+(e?.message||"Girdi değerlerini kontrol et.");}
}
async function onUser(next){
 user=next||null;profile=null;mountedFor=null;
 if(!user)return;
 loading=true;
 try{await Promise.all([loadRules(),loadProfile()]);}
 catch(e){profile=normalized(null);}
 finally{loading=false;mount();}
}
function start(){
 if(observer)return;
 observer=new MutationObserver(()=>{if(!loading)mount();});
 observer.observe(document.body,{childList:true,subtree:true});
 db.auth.getSession().then(({data})=>onUser(data.session?.user||null)).catch(()=>{});
 db.auth.onAuthStateChange((_event,session)=>{const next=session?.user||null;if(next?.id!==user?.id)onUser(next);else mount();});
}
const style=document.createElement("style");
style.textContent=`#payroll-forecast-card{margin-top:18px}#payroll-forecast-card .pfe-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}#payroll-forecast-card .pfe-head h3{margin:0 0 5px;font-size:19px}#payroll-forecast-card .pfe-head p{margin:0 0 12px;font-size:12px}#payroll-forecast-card .pfe-year{font-size:12px;font-weight:800;background:#eef2f7;color:#334155;border-radius:9px;padding:7px 10px}#payroll-forecast-card .pfe-privacy{padding:10px 12px;background:#f0fdfa;border:1px solid #ccfbf1;border-radius:10px;color:#115e59;font-size:12px;line-height:1.45;margin:10px 0 15px}#payroll-forecast-card .pfe-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}#payroll-forecast-card .pfe-field{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:700;color:var(--ink,#172033);min-width:0}#payroll-forecast-card .pfe-field input,#payroll-forecast-card .pfe-field select{width:100%;min-width:0;box-sizing:border-box;padding:10px;border:1px solid #cbd5e1;border-radius:9px;background:#fff;color:#172033;font:inherit;font-size:14px}#payroll-forecast-card .pfe-overtime-box{grid-column:1/-1;border:1px solid #dbe3ee;border-radius:10px;padding:12px}#payroll-forecast-card .pfe-overtime-box>b{font-size:13px}#payroll-forecast-card .pfe-overtime-box p{font-size:11px;margin:4px 0 10px}#payroll-forecast-card .pfe-overtime-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}#payroll-forecast-card .pfe-company{margin-top:15px;border-top:1px solid var(--line,#e2e8f0);padding-top:12px}#payroll-forecast-card .pfe-company summary{font-weight:800;font-size:13px;cursor:pointer}#payroll-forecast-card .pfe-toggle-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:12px}#payroll-forecast-card .pfe-toggle-grid>div{display:grid;gap:9px;align-content:start}#payroll-forecast-card .pfe-toggle-grid b{font-size:12px}#payroll-forecast-card .pfe-toggle{display:flex;align-items:center;gap:8px;font-size:12px;color:#334155}#payroll-forecast-card .pfe-toggle input{width:17px;height:17px;accent-color:#0f766e}#payroll-forecast-card .pfe-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:16px}#payroll-forecast-card .pfe-result{margin-top:14px;padding:13px;border-radius:12px;background:#f8fafc;color:#172033;font-size:13px}#payroll-forecast-card .pfe-net{display:flex;justify-content:space-between;align-items:center;gap:12px;padding-bottom:11px;border-bottom:1px solid #dbe3ee}#payroll-forecast-card .pfe-net strong{font-size:21px;color:#0f766e}#payroll-forecast-card .pfe-breakdown{margin-top:8px}#payroll-forecast-card .pfe-breakdown>div{display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid #e8edf3}#payroll-forecast-card .pfe-meta{font-size:12px;color:#475569;margin:10px 0 0}#payroll-forecast-card .pfe-foot{font-size:11px;line-height:1.5;margin:12px 0 0}@media(max-width:520px){#payroll-forecast-card .pfe-grid{grid-template-columns:1fr}#payroll-forecast-card .pfe-overtime-grid{grid-template-columns:1fr}#payroll-forecast-card .pfe-toggle-grid{grid-template-columns:1fr}#payroll-forecast-card .pfe-actions button{flex:1 1 100%}}`;
document.head.append(style);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();