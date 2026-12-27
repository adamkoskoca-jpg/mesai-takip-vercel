(()=>{"use strict";
const ids=["leave-management-open","mt-shift-open","overtime-page-open","income-expense-open"];
const groups=[{title:"Kayıt ve planlama",ids:["leave-management-open","mt-shift-open"]},{title:"Mesai ve hesaplama",ids:["overtime-page-open"]},{title:"Finans",ids:["income-expense-open"]}];
let nav=null,panel=null,menuButton=null,observer=null,timer=null;
const style=document.createElement("style");
style.textContent=`
#mesai-more-menu{position:fixed;inset:0;z-index:100060;background:rgba(15,23,42,.42);display:none;align-items:flex-end;justify-content:center;padding:12px}
#mesai-more-menu.open{display:flex}
#mesai-more-sheet{width:min(560px,100%);max-height:min(78dvh,720px);overflow:auto;background:#fff;color:#172033;border:1px solid #e2e8f0;border-radius:20px 20px 16px 16px;padding:16px;box-shadow:0 18px 60px #0f172a30}
#mesai-more-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-bottom:12px;border-bottom:1px solid #e2e8f0}
#mesai-more-head strong{font-size:17px}
#mesai-more-close{border:1px solid #cbd5e1;background:#fff;color:#334155;border-radius:9px;padding:8px 12px;font:600 13px system-ui}
.mesai-more-group{padding-top:14px}
.mesai-more-group h3{font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:#64748b;margin:0 0 8px}
.mesai-more-items{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
#mesai-more-sheet .mesai-more-items>button{display:flex;align-items:center;justify-content:flex-start;text-align:left;min-height:46px;margin:0!important;padding:11px 12px;border:1px solid #e2e8f0;border-radius:11px;background:#f8fafc;color:#172033;font:650 13px system-ui;white-space:normal}
#mesai-more-empty{font-size:13px;color:#64748b;padding:12px 0}
@media(max-width:420px){.mesai-more-items{grid-template-columns:1fr}}
`;
document.head.append(style);
function findNav(){return [...document.querySelectorAll("nav")].find(n=>{const labels=[...n.querySelectorAll("button")].map(b=>b.textContent.trim().toLocaleLowerCase("tr-TR"));return labels.includes("takvim")&&labels.includes("mesailer")&&labels.includes("özet")})||null}
function close(){if(panel){panel.classList.remove("open");panel.setAttribute("aria-hidden","true")}}
function createPanel(){if(panel)return;panel=document.createElement("section");panel.id="mesai-more-menu";panel.setAttribute("aria-hidden","true");const sheet=document.createElement("div");sheet.id="mesai-more-sheet";sheet.setAttribute("role","dialog");sheet.setAttribute("aria-modal","true");sheet.setAttribute("aria-label","Diğer bölümler");const head=document.createElement("div");head.id="mesai-more-head";const title=document.createElement("strong");title.textContent="Menü";const closeButton=document.createElement("button");closeButton.id="mesai-more-close";closeButton.type="button";closeButton.textContent="Kapat";closeButton.addEventListener("click",close);head.append(title,closeButton);const content=document.createElement("div");content.id="mesai-more-content";for(const group of groups){const section=document.createElement("section");section.className="mesai-more-group";const h=document.createElement("h3");h.textContent=group.title;const items=document.createElement("div");items.className="mesai-more-items";items.dataset.group=group.title;section.append(h,items);content.append(section)}sheet.append(head,content);panel.append(sheet);panel.addEventListener("click",e=>{if(e.target===panel)close()});sheet.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&ids.includes(b.id))setTimeout(close,0)});document.body.append(panel)}
function sync(){const found=findNav();if(!found)return;nav=found;createPanel();if(!menuButton){menuButton=document.createElement("button");menuButton.id="mesai-more-open";menuButton.type="button";menuButton.textContent="Menü";const peer=nav.querySelector("button");if(peer)menuButton.className=peer.className;menuButton.addEventListener("click",()=>{panel.classList.add("open");panel.setAttribute("aria-hidden","false")})}if(menuButton.parentElement!==nav)nav.append(menuButton);
for(const group of groups){const target=panel.querySelector('[data-group="'+group.title+'"]');for(const id of group.ids){const button=document.getElementById(id);if(button&&button.parentElement!==target){button.removeAttribute("style");button.className="";target.append(button)}}}
const any=ids.some(id=>document.getElementById(id));let empty=panel.querySelector("#mesai-more-empty");if(!any&&!empty){empty=document.createElement("p");empty.id="mesai-more-empty";empty.textContent="Menü öğeleri yükleniyor…";panel.querySelector("#mesai-more-content").append(empty)}else if(any)empty?.remove();
}
function start(){sync();if(observer)return;observer=new MutationObserver(()=>{if(timer)return;timer=setTimeout(()=>{timer=null;sync()},120)});observer.observe(document.body,{childList:true,subtree:true})}
if(document.body)start();else document.addEventListener("DOMContentLoaded",start,{once:true});
})();