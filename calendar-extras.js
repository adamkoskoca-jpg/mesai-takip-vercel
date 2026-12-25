(() => {
"use strict";
if(window.__mesaiLeaveBoard||!window.supabase?.createClient)return;
window.__mesaiLeaveBoard=true;
const db=window.supabase.createClient("https://dtimfuvwzfuidyggnuxu.supabase.co","sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide");
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const today=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)};
const date=s=>s?new Date(s+"T12:00:00").toLocaleDateString("tr-TR",{day:"numeric",month:"long",year:"numeric"}):"—";
let user=null,news=[],panel=null,tab=null,busy=false;
const style=document.createElement("style");
style.textContent=".mce-extra{margin:18px 0;padding:16px;background:#fff;color:#172b43;border:1px solid #dce5ef;border-radius:14px}.mce-extra h2{font-size:18px;margin:0 0 10px}.mce-extra .hint{font-size:13px;color:#64748b;line-height:1.5;margin-bottom:12px}.mce-extra .grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.mce-extra label{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:700;color:#475569}.mce-extra input,.mce-extra select{width:100%;min-height:42px;padding:9px;border:1px solid #cbd5e1;border-radius:8px;background:#fff;color:#172b43;font:inherit}.mce-extra button{border:0;border-radius:8px;padding:9px 13px;background:#1769e0;color:white;font-weight:700;margin:10px 6px 0 0}.mce-extra .item{padding:12px 0;border-top:1px solid #e8edf3}.mce-extra .tag{display:inline-block;background:#eaf2ff;color:#1e40af;border-radius:99px;padding:4px 8px;font-size:11px;font-weight:700}.mce-extra .muted,.mce-extra .empty{font-size:12px;color:#64748b;margin-top:5px}.mce-extra .msg{font-size:13px;color:#1769a0;margin-top:8px}.mce-extra p{white-space:pre-wrap;line-height:1.5;margin:7px 0}@media(max-width:560px){.mce-extra .grid{grid-template-columns:1fr}.mce-extra{padding:13px}}";
document.head.append(style);
function findNav(){return [...document.querySelectorAll("nav")].find(n=>[...n.querySelectorAll("button")].some(b=>["Takvim","Mesailer","Özet"].includes(b.textContent.trim())))}
function currentTab(n){return [...n.querySelectorAll("button")].find(b=>b.className.includes("activeTab"))?.textContent.trim()||"Takvim"}
function render(force=false){const n=findNav();if(!n){panel?.remove();panel=null;tab=null;return}const t=currentTab(n),root=n.parentElement;if(!force&&panel?.isConnected&&tab===t)return;panel?.remove();tab=t;if(t==="Özet"){panel=null;return;}panel=document.createElement("section");panel.className="mce-extra";
panel.innerHTML='<h2>Duyuru panosu</h2><div class="hint">Yönetici tarafından yayınlanan güncel duyurular.</div><div id="mce-news">'+(news.length?news.map(x=>'<article class="item"><strong>'+esc(x.title)+'</strong><p>'+esc(x.body)+'</p><div class="muted">Yayın tarihi: '+date(String(x.created_at||"").slice(0,10))+'</div></article>').join(""):'<div class="empty">Şu anda yayınlanmış duyuru bulunmuyor.</div>')+'</div>';
root.insertBefore(panel,root.querySelector("footer")||null);
}
async function load(){if(busy)return;busy=true;try{const {data:{session}}=await db.auth.getSession();user=session?.user||null;if(!user){news=[];return}const now=new Date().toISOString();const {data,error}=await db.from("admin_announcements").select("id,title,body,created_at,expires_at").eq("is_active",true).lte("starts_at",now).or("target_user_id.is.null,target_user_id.eq."+user.id).order("created_at",{ascending:false}).limit(50);if(error)throw error;news=(data||[]).filter(x=>!x.expires_at||x.expires_at>now)}catch(e){console.warn("İzin/duyuru yüklenemedi",e.message)}finally{busy=false}}
let timer;const observer=new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(()=>render(),80)});observer.observe(document.body,{childList:true,subtree:true});
document.addEventListener("click",e=>{if(e.target.closest("nav button"))setTimeout(async()=>{await load();render(true)},180)});
db.auth.onAuthStateChange(()=>setTimeout(async()=>{await load();render(true)},0));
load().then(()=>render(true));
})();