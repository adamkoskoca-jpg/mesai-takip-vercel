(()=> {
"use strict";
if(!window.supabase?.createClient)return;
const db=window.supabase.createClient("https://dtimfuvwzfuidyggnuxu.supabase.co","sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide");
const E=(t,c,x)=>{const n=document.createElement(t);if(c)n.className=c;if(x!==undefined)n.textContent=x;return n};
const money=n=>Number(n||0).toLocaleString("tr-TR",{minimumFractionDigits:2,maximumFractionDigits:2})+" TL";
const iso=d=>{const x=new Date(d);return x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")};
const norm=s=>String(s||"").replace(/\s+/g," ").trim().toLocaleLowerCase("tr-TR");
let user=null,entries=[],editing=null,settings={},overlay=null;
const css=E("style");css.textContent=`
#income-expense-overlay{position:fixed;inset:0;z-index:100052;background:#f4f7fb;color:#152238;display:none;flex-direction:column;overflow:auto;font:14px system-ui,-apple-system,Segoe UI,sans-serif}
#income-expense-overlay.open{display:flex}#income-expense-overlay *{box-sizing:border-box}
#income-expense-overlay .ie-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:14px max(16px,calc((100vw - 900px)/2));background:#163f67;color:#fff;box-shadow:0 3px 12px #0002}
#income-expense-overlay .ie-head strong{font-size:17px;flex:1}#income-expense-overlay button{cursor:pointer;font:inherit}
#income-expense-overlay .ie-head button{border:1px solid #ffffff66;border-radius:9px;background:#ffffff18;color:#fff;padding:9px 13px;font-weight:700}
#income-expense-overlay main{width:min(900px,100%);margin:0 auto;padding:16px}
#income-expense-overlay .ie-card{background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:15px;margin-bottom:13px;min-width:0}
#income-expense-overlay .ie-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#income-expense-overlay label{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:700;color:#475569}
#income-expense-overlay input,#income-expense-overlay select{width:100%;min-width:0;border:1px solid #cbd5e1;border-radius:9px;padding:10px;background:#fff;color:#172033;font:inherit}
#income-expense-overlay .ie-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:9px}
#income-expense-overlay .ie-stat{background:#f8fafc;border:1px solid #e2e8f0;border-radius:11px;padding:12px;min-width:0}
#income-expense-overlay .ie-stat small{display:block;color:#64748b;font-size:11px}
#income-expense-overlay .ie-stat b{display:block;font-size:18px;margin-top:5px;overflow-wrap:anywhere}
#income-expense-overlay .ie-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
#income-expense-overlay .ie-primary{background:#155e75;color:#fff;border:0;border-radius:9px;padding:10px 14px;font-weight:750}
#income-expense-overlay .ie-secondary{background:#eef3f8;color:#17324d;border:1px solid #d6e0ea;border-radius:9px;padding:9px 12px}
#income-expense-overlay .ie-danger{background:#fff1f2;color:#be123c;border:1px solid #fecdd3;border-radius:8px;padding:7px 9px}
#income-expense-overlay .ie-row{display:grid;grid-template-columns:1fr auto;gap:8px;padding:11px 0;border-top:1px solid #e8edf3;align-items:center}
#income-expense-overlay .ie-muted{color:#64748b;font-size:12px}
#income-expense-overlay .ie-message{padding:10px;border-radius:9px;background:#eff6ff;color:#1e40af;margin:8px 0}
#income-expense-overlay .ie-expense{color:#be123c}#income-expense-overlay .ie-income{color:#047857}
@media(max-width:540px){#income-expense-overlay .ie-summary{grid-template-columns:1fr}#income-expense-overlay .ie-grid{grid-template-columns:1fr}}

#income-expense-overlay .ie-table-wrap{width:100%;max-width:100%;overflow-x:auto;overscroll-behavior-x:contain}
#income-expense-overlay .ie-table{width:100%;min-width:680px;border-collapse:separate;border-spacing:0;font-size:13px}
#income-expense-overlay .ie-table th{padding:11px 9px;background:#f2f6f7;color:#455661;text-align:left;font-size:11px;white-space:nowrap;border-bottom:2px solid #aabac1}
#income-expense-overlay .ie-table td{padding:11px 9px;border-bottom:1px solid #d8e1e5;vertical-align:middle;color:#24343e}
#income-expense-overlay .ie-table tbody tr:last-child td{border-bottom:0}
#income-expense-overlay .ie-table .ie-amount-cell{font-weight:800;white-space:nowrap;text-align:right;font-variant-numeric:tabular-nums}
#income-expense-overlay .ie-table .ie-actions-cell{text-align:right;white-space:nowrap}
#income-expense-overlay .ie-table .ie-empty{text-align:center;padding:24px;color:#687782}
#income-expense-overlay .ie-table .ie-kind{display:inline-block;border-radius:20px;padding:4px 8px;font-size:11px;font-weight:750;background:#eaf5ef;color:#28704e}
#income-expense-overlay .ie-table .ie-kind.expense{background:#fff0f0;color:#a53b3b}
#income-expense-overlay .ie-table .ie-description{max-width:220px;overflow-wrap:anywhere;color:#687782}
#income-expense-overlay .ie-table .ie-actions{display:flex;justify-content:flex-end;gap:6px;margin:0}
@media(max-width:600px){
 #income-expense-overlay .ie-summary{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 #income-expense-overlay .ie-stat{padding:9px 7px}
 #income-expense-overlay .ie-stat small{font-size:10px}
 #income-expense-overlay .ie-stat b{font-size:14px}
 #income-expense-overlay .ie-table{min-width:0;width:100%;border-collapse:separate;border-spacing:0 8px}
 #income-expense-overlay .ie-table thead{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
 #income-expense-overlay .ie-table tbody{display:block;width:100%}
 #income-expense-overlay .ie-table tr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0 10px;padding:10px 11px;background:#fff;border:1px solid #d8e1e5;border-radius:11px}
 #income-expense-overlay .ie-table td{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;padding:7px 2px;border:0;font-size:12px;overflow-wrap:anywhere}
 #income-expense-overlay .ie-table td:before{content:attr(data-label);font-size:10px;font-weight:700;color:#71808a}
 #income-expense-overlay .ie-table td.ie-amount-cell{align-items:flex-start;text-align:left}
 #income-expense-overlay .ie-table td.ie-actions-cell{grid-column:1/-1;align-items:flex-end;border-top:1px solid #e4eaed;margin-top:5px;padding-top:9px}
 #income-expense-overlay .ie-table td.ie-actions-cell:before{display:none}
 #income-expense-overlay .ie-table .ie-description{max-width:none}
}

`;document.head.append(css);
overlay=E("section");overlay.id="income-expense-overlay";overlay.innerHTML='<header class="ie-head"><button type="button" id="ie-back">‹ Geri</button><strong>Gelir – Gider Tablosu</strong><span></span></header><main><div id="ie-message" class="ie-message" hidden></div><div hidden aria-hidden="true"><input id="ie-start" type="date"><input id="ie-end" type="date"></div><section class="ie-card"><div class="ie-summary"><div class="ie-stat"><small>Toplam gelir</small><b id="ie-income" class="ie-income">0,00 TL</b></div><div class="ie-stat"><small>Toplam gider</small><b id="ie-expenses" class="ie-expense">0,00 TL</b></div><div class="ie-stat"><small>Kalan bakiye</small><b id="ie-balance">0,00 TL</b></div></div></section><section class="ie-card"><h3 id="ie-form-title" style="margin:0 0 12px">Yeni kayıt ekle</h3><div class="ie-grid"><label>İşlem türü<select id="ie-type"><option value="income">Gelir</option><option value="expense">Gider</option></select></label><label>Tarih<input id="ie-date" type="date"></label><label>Kategori<select id="ie-category"></select></label><label>Tutar (TL)<input id="ie-amount" type="number" min="0.01" step="0.01" placeholder="0,00"></label><label style="grid-column:1/-1">Açıklama<input id="ie-description" maxlength="160" placeholder="Örn. Maaş, fatura, market"></label></div><div class="ie-actions"><button id="ie-save" class="ie-primary" type="button">Kaydet</button><button id="ie-cancel" class="ie-secondary" type="button" hidden>Vazgeç</button></div></section><section class="ie-card"><h3 style="margin:0 0 8px">Gelir ve gider kayıtları</h3><div class="ie-table-wrap"><div id="ie-list" class="ie-muted">Kayıtlar yükleniyor…</div></div></section></main>';
document.body.append(overlay);
const $=id=>overlay.querySelector("#"+id);
const categories={income:["Maaş","Fazla mesai","Yemek ücreti","Ek gelir","Diğer"],expense:["Fatura","Market","Ulaşım","Kira","Sağlık","Eğitim","Alışveriş","Diğer"]};
function setCategories(selected){const type=$("ie-type").value,sel=$("ie-category");sel.replaceChildren();categories[type].forEach(v=>{const o=E("option",null,v);o.value=v;sel.append(o)});if(selected)sel.value=selected}
function msg(s,bad=false){$("ie-message").hidden=false;$("ie-message").textContent=s;$("ie-message").style.background=bad?"#fff1f2":"#eff6ff";$("ie-message").style.color=bad?"#be123c":"#1e40af"}
function defaultPeriod(){const startDay=Math.max(1,Math.min(28,Number(settings.payroll_start_day)||10)),now=new Date(),anchor=new Date(now.getFullYear(),now.getMonth(),startDay,12);const start=now>=anchor?anchor:new Date(now.getFullYear(),now.getMonth()-1,startDay,12);const end=new Date(start.getFullYear(),start.getMonth()+1,startDay-1,12);$("ie-start").value=iso(start);$("ie-end").value=iso(end)}
function periodValid(){return $("ie-start").value&&$("ie-end").value&&$("ie-end").value>=$("ie-start").value}
async function load(){if(!periodValid()){msg("Dönem tarihlerini kontrol et.",true);return}const {data,error}=await db.from("income_expense_entries").select("*").eq("user_id",user.id).gte("entry_date",$("ie-start").value).lte("entry_date",$("ie-end").value).order("entry_date",{ascending:false}).order("created_at",{ascending:false});if(error)throw error;entries=data||[];render()}
function render(){
 let inc=0,exp=0;
 entries.forEach(x=>{if(x.entry_type==="income")inc+=Number(x.amount);else exp+=Number(x.amount)});
 $("ie-income").textContent=money(inc);$("ie-expenses").textContent=money(exp);$("ie-balance").textContent=money(inc-exp);
 const list=$("ie-list");list.replaceChildren();
 const table=E("table","ie-table"),thead=E("thead"),headRow=E("tr"),tbody=E("tbody");
 ["Tarih","Tür","Kategori","Açıklama","Tutar","İşlem"].forEach(label=>headRow.append(E("th",null,label)));
 thead.append(headRow);table.append(thead,tbody);
 if(!entries.length){const row=E("tr"),cell=E("td","ie-empty","Bu maaş döneminde henüz kayıt yok.");cell.colSpan=6;row.append(cell);tbody.append(row)}
 entries.forEach(x=>{
  const row=E("tr");
  const date=E("td",null,new Date(x.entry_date+"T12:00:00").toLocaleDateString("tr-TR"));date.dataset.label="Tarih";
  const kind=E("td");kind.dataset.label="Tür";kind.append(E("span","ie-kind"+(x.entry_type==="expense"?" expense":""),x.entry_type==="income"?"Gelir":"Gider"));
  const category=E("td",null,x.category);category.dataset.label="Kategori";
  const description=E("td","ie-description",x.description||"—");description.dataset.label="Açıklama";
  const amount=E("td","ie-amount-cell "+(x.entry_type==="income"?"ie-income":"ie-expense"),(x.entry_type==="income"?"+ ":"− ")+money(x.amount));amount.dataset.label="Tutar";
  const actions=E("td","ie-actions-cell"),actionWrap=E("div","ie-actions");actions.dataset.label="İşlem";
  const edit=E("button","ie-secondary","Düzenle"),del=E("button","ie-danger","Sil");
  edit.type="button";del.type="button";edit.onclick=()=>editEntry(x);
  del.onclick=async()=>{if(!confirm("Bu kaydı silmek istiyor musun?"))return;const r=await db.from("income_expense_entries").delete().eq("id",x.id).eq("user_id",user.id);if(r.error){msg(r.error.message,true);return}await load();msg("Kayıt silindi.")};
  actionWrap.append(edit,del);actions.append(actionWrap);row.append(date,kind,category,description,amount,actions);tbody.append(row);
 });
 list.append(table);
}
function resetForm(){editing=null;$("ie-form-title").textContent="Yeni kayıt ekle";$("ie-save").textContent="Kaydet";$("ie-cancel").hidden=true;$("ie-type").value="income";setCategories();$("ie-date").value=iso(new Date());$("ie-amount").value="";$("ie-description").value=""}
function editEntry(x){editing=x;$("ie-form-title").textContent="Kaydı düzenle";$("ie-save").textContent="Değişiklikleri kaydet";$("ie-cancel").hidden=false;$("ie-type").value=x.entry_type;setCategories(x.category);$("ie-date").value=x.entry_date;$("ie-amount").value=x.amount;$("ie-description").value=x.description||"";overlay.querySelector("main").scrollTo({top:0,behavior:"smooth"})}
async function save(){const amount=Number(String($("ie-amount").value).replace(",",".")),date=$("ie-date").value;if(!date||!amount||amount<=0){msg("Tarih ve sıfırdan büyük tutar gir.",true);return}if(!periodValid()||date<$("ie-start").value||date>$("ie-end").value){msg("İşlem tarihi seçilen maaş döneminin içinde olmalı.",true);return}const payload={user_id:user.id,entry_type:$("ie-type").value,entry_date:date,category:$("ie-category").value,description:$("ie-description").value.trim()||null,amount,period_start:$("ie-start").value,period_end:$("ie-end").value,updated_at:new Date().toISOString()};$("ie-save").disabled=true;try{const r=editing?await db.from("income_expense_entries").update(payload).eq("id",editing.id).eq("user_id",user.id):await db.from("income_expense_entries").insert(payload);if(r.error)throw r.error;resetForm();await load();msg("Kayıt başarıyla kaydedildi.")}catch(e){msg(e.message||"Kayıt kaydedilemedi.",true)}finally{$("ie-save").disabled=false}}
async function open(){if(!user)return;overlay.classList.add("open");$("ie-message").hidden=true;try{const r=await db.from("user_settings").select("payroll_start_day").eq("user_id",user.id).maybeSingle();if(r.error)throw r.error;settings=r.data||{};defaultPeriod();resetForm();await load()}catch(e){msg(e.message||"Gelir-gider tablosu açılamadı.",true)}}
$("ie-back").onclick=()=>overlay.classList.remove("open");$("ie-type").onchange=()=>setCategories();$("ie-save").onclick=save;$("ie-cancel").onclick=resetForm;$("ie-start").onchange=()=>load().catch(e=>msg(e.message,true));$("ie-end").onchange=()=>load().catch(e=>msg(e.message,true));
function ensureButton(){const nav=[...document.querySelectorAll("nav")].find(n=>{const labels=[...n.querySelectorAll("button")].map(b=>norm(b.textContent));return labels.includes("takvim")&&labels.includes("mesailer")&&labels.includes("özet")});if(!nav)return;let b=nav.querySelector("#income-expense-open");if(!b){b=E("button",null,"Gelir – Gider");b.id="income-expense-open";b.type="button";const peers=[...nav.querySelectorAll("button")];if(peers.length){b.className=peers[peers.length-1].className;b.style.marginLeft="6px"}b.addEventListener("click",open);nav.append(b)}else if(!b.isConnected)nav.append(b)}
async function auth(s){user=s?.user||null;if(!user){overlay.classList.remove("open");$("ie-message").hidden=true;document.getElementById("income-expense-open")?.remove();return}ensureButton()}
db.auth.getSession().then(x=>auth(x.data.session)).catch(()=>{});db.auth.onAuthStateChange((_e,s)=>setTimeout(()=>auth(s),0));let timer=null;const mo=new MutationObserver(()=>{if(timer)return;timer=setTimeout(()=>{timer=null;if(user)ensureButton()},150)});mo.observe(document.body,{childList:true,subtree:true});
})();