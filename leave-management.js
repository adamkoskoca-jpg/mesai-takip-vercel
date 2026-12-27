(()=>{"use strict";
const URL="https://dtimfuvwzfuidyggnuxu.supabase.co",KEY="sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide";
if(!window.supabase?.createClient)return;
const db=window.supabase.createClient(URL,KEY),E=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n},iso=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"),tr=s=>new Date(s+"T12:00:00").toLocaleDateString("tr-TR");
let user=null,rows=[],editing=null,busy=false,card=null,navButton=null,observerTimer=null,mountedSection=null;
const types=[["annual","Yıllık izin"],["other","Normal izin"],["excuse","Mazeret izni"],["sick","Rapor / sağlık izni"],["unpaid","Ücretsiz izin"]];
const style=E("style");style.textContent=`
#leave-management-card{margin-top:14px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;padding:15px;color:#172033;max-width:100%;box-sizing:border-box}
#leave-management-card h3{font-size:16px;margin:0 0 12px;text-align:left}
#leave-management-card .lm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
#leave-management-card label{display:grid;gap:5px;font-size:12px;font-weight:650;color:#475569;min-width:0}
#leave-management-card input,#leave-management-card select{width:100%;min-width:0;box-sizing:border-box;padding:10px;border:1px solid #cbd5e1;border-radius:9px;background:#fff;color:#172033;font:inherit;font-size:14px}
#leave-management-card .lm-wide{grid-column:1/-1}
#leave-management-card .lm-actions,#leave-management-card .lm-row-actions{display:flex;gap:7px;flex-wrap:wrap}
#leave-management-card button{border:1px solid #cbd5e1;border-radius:9px;padding:8px 12px;background:#fff;color:#172033;font:600 13px system-ui;cursor:pointer}
#leave-management-card #lm-save{background:#0f766e;border-color:#0f766e;color:#fff}
#leave-management-card .lm-actions{margin-top:12px}
#leave-management-card .lm-hint,#leave-management-card .lm-muted{font-size:11px;line-height:1.45;color:#64748b;margin:9px 0 0}
#leave-management-card .lm-row{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 0;border-bottom:1px solid #e2e8f0}
#leave-management-card .lm-row:last-child{border-bottom:0}
#leave-management-card .lm-row strong{display:block;font-size:13px;margin-bottom:3px}
#leave-management-card .lm-row small{display:block;color:#64748b;font-size:11px;line-height:1.4}
#leave-management-card .lm-row-actions{flex-shrink:0}
#leave-management-card .lm-delete{color:#b91c1c}
#leave-management-card #lm-message{margin-bottom:10px;padding:9px 11px;border-radius:8px;font-size:12px}
@media(max-width:480px){#leave-management-card .lm-grid{grid-template-columns:1fr}#leave-management-card .lm-row{align-items:flex-start;flex-direction:column}#leave-management-card .lm-wide{grid-column:auto}}
`;document.head.append(style);
function $(id){return card?.querySelector("#"+id)}
function message(t,bad=false){const n=$("lm-message");if(!n)return;n.hidden=false;n.textContent=t;n.style.background=bad?"#fff1f2":"#ecfdf5";n.style.color=bad?"#be123c":"#065f46"}
function setTypes(value){const sel=$("lm-type");sel.replaceChildren();types.forEach(([v,label])=>{const o=E("option",null,label);o.value=v;sel.append(o)});sel.value=value||"other"}
function reset(){editing=null;$("lm-form-title").textContent="Yeni izin kaydı";$("lm-save").textContent="İzin kaydet";$("lm-cancel").hidden=true;setTypes("other");const today=iso(new Date());$("lm-start").value=today;$("lm-end").value=today;$("lm-note").value=""}
function render(){const list=$("lm-list");if(!list)return;list.replaceChildren();if(!rows.length){list.textContent="Henüz izin kaydı bulunmuyor.";return}
rows.forEach(x=>{const label=types.find(t=>t[0]===x.leave_type)?.[1]||"İzin",row=E("div","lm-row"),left=E("div"),actions=E("div","lm-row-actions");left.append(E("strong",null,label),E("small",null,tr(x.start_date)+(x.end_date!==x.start_date?" – "+tr(x.end_date):"")),E("small",null,x.note||"Not eklenmemiş"));const edit=E("button",null,"Düzenle"),del=E("button","lm-delete","Sil");
edit.onclick=()=>{editing=x;$("lm-form-title").textContent="İzin kaydını düzenle";$("lm-save").textContent="Değişiklikleri kaydet";$("lm-cancel").hidden=false;setTypes(x.leave_type);$("lm-start").value=x.start_date;$("lm-end").value=x.end_date;$("lm-note").value=x.note||"";card.scrollIntoView({behavior:"smooth",block:"start"})};
del.onclick=async()=>{if(!confirm(label+" kaydını silmek istediğinize emin misiniz?"))return;del.disabled=true;try{const r=await db.from("planned_leaves").delete().eq("id",x.id).eq("user_id",user.id);if(r.error)throw r.error;await load();message("İzin kaydı silindi.");window.dispatchEvent(new Event("mesai:leaves-updated"))}catch(e){message(e.message||"Silme işlemi başarısız.",true)}finally{del.disabled=false}};
actions.append(edit,del);row.append(left,actions);list.append(row)})}
async function load(){if(!user||busy)return;busy=true;try{const r=await db.from("planned_leaves").select("id,start_date,end_date,leave_type,note").eq("user_id",user.id).order("start_date",{ascending:false});if(r.error)throw r.error;rows=r.data||[];render()}catch(e){if($("lm-list"))$("lm-list").textContent=e.message||"İzinler yüklenemedi."}finally{busy=false}}
async function save(){const start=$("lm-start").value,end=$("lm-end").value,type=$("lm-type").value,note=$("lm-note").value.trim();if(!start||!end||end<start){message("Başlangıç ve bitiş tarihlerini kontrol edin.",true);return}const label=types.find(t=>t[0]===type)?.[1]||"İzin",summary=(editing?"İzin kaydı güncellenecek:":"Yeni izin kaydı oluşturulacak:")+"\nTür: "+label+"\nTarih: "+tr(start)+(end!==start?" – "+tr(end):"")+"\nNot: "+(note||"Yok");if(!confirm(summary+"\n\nOnaylıyor musunuz?"))return;$("lm-save").disabled=true;try{const payload={user_id:user.id,start_date:start,end_date:end,leave_type:type,note:note||null};const r=editing?await db.from("planned_leaves").update(payload).eq("id",editing.id).eq("user_id",user.id):await db.from("planned_leaves").insert(payload);if(r.error)throw r.error;reset();await load();message("İzin kaydı kaydedildi.");window.dispatchEvent(new Event("mesai:leaves-updated"))}catch(e){message(e.message||"İzin kaydedilemedi.",true)}finally{$("lm-save").disabled=false}}
function createCard(){if(card)return;card=E("section");card.id="leave-management-card";card.innerHTML='<h3>İzinlerim</h3><div id="lm-message" hidden></div><h4 id="lm-form-title" style="font-size:13px;margin:0 0 9px">Yeni izin kaydı</h4><div class="lm-grid"><label>İzin türü<select id="lm-type"></select></label><label>Başlangıç tarihi<input id="lm-start" type="date"></label><label>Bitiş tarihi<input id="lm-end" type="date"></label><label class="lm-wide">Açıklama / Not<input id="lm-note" maxlength="300" placeholder="İsteğe bağlı açıklama"></label></div><div class="lm-actions"><button id="lm-save" type="button">İzin kaydet</button><button id="lm-cancel" type="button" hidden>Vazgeç</button></div><p class="lm-hint">Kayıt ekleme, düzenleme ve silme işlemleri onayınızla yapılır. Kayıtlar yalnızca kendi hesabınıza işlenir.</p><h4 style="font-size:13px;margin:17px 0 4px">Kayıtlı izinler</h4><div id="lm-list">Kayıtlar yükleniyor…</div>';
setTypes("other");const today=iso(new Date());$("lm-start").value=today;$("lm-end").value=today;$("lm-save").onclick=save;$("lm-cancel").onclick=reset}
function findMesaiSection(){const h=[...document.querySelectorAll("h2")].find(x=>x.textContent.trim()==="Mesai girişi");return h?.closest("section")||h?.parentElement?.parentElement||null}
function mount(){if(!user)return;const section=findMesaiSection();if(!card)createCard();if(section&&card!==section.nextElementSibling)section.insertAdjacentElement("afterend",card);if(section&&mountedSection!==section){mountedSection=section;load()}else if(!section&&mountedSection){mountedSection=null}}
function ensureNavButton(){const nav=[...document.querySelectorAll("nav")].find(n=>{const labels=[...n.querySelectorAll("button")].map(b=>b.textContent.trim().toLocaleLowerCase("tr-TR"));return labels.includes("takvim")&&labels.includes("mesailer")&&labels.includes("özet")});if(!nav)return;if(!navButton){navButton=E("button",null,"İzinlerim");navButton.id="leave-management-open";navButton.type="button";const peer=nav.querySelector("button");if(peer)navButton.className=peer.className;navButton.addEventListener("click",()=>{const mesai=[...document.querySelectorAll("nav button")].find(b=>b.textContent.trim()==="Mesailer");mesai?.click();setTimeout(()=>{mount();card?.scrollIntoView({behavior:"smooth",block:"start"})},180)})}if(!navButton.isConnected&&!document.getElementById("leave-management-open"))nav.append(navButton)}
function auth(session){user=session?.user||null;if(!user){rows=[];editing=null;mountedSection=null;card?.remove();navButton?.remove();return}ensureNavButton();mount()}
db.auth.getSession().then(x=>auth(x.data.session)).catch(()=>{});db.auth.onAuthStateChange((_e,s)=>setTimeout(()=>auth(s),0));
const mo=new MutationObserver(()=>{if(observerTimer)return;observerTimer=setTimeout(()=>{observerTimer=null;if(user){ensureNavButton();mount()}},180)});mo.observe(document.body,{childList:true,subtree:true});
window.addEventListener("mesai:leaves-updated",load);window.addEventListener("mesai:shifts-updated",load);
})();