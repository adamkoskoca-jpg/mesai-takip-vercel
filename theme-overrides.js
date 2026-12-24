(()=>{"use strict";if(document.getElementById("mesai-clean-layout"))return;const style=document.createElement("style");style.id="mesai-clean-layout";style.textContent="\n:root{--mt-ink:#18232e;--mt-muted:#687582;--mt-line:#e3e8ec;--mt-soft:#f6f8f9;--mt-brand:#0f766e;--mt-brand-soft:#ecfdf5;--mt-danger:#a53b3b}\nhtml,body,#root{max-width:100%;overflow-x:clip;background:#fff;color:var(--mt-ink)}\n#root main[class*=\"_page_\"]{display:flex;flex-direction:column;gap:16px;width:min(100%,760px);min-width:0;margin:0 auto;padding:20px 14px 28px;color:var(--mt-ink);font-family:system-ui,sans-serif}\n#root main[class*=\"_page_\"]>*{min-width:0;max-width:100%;margin-block:0}\n#root main[class*=\"_page_\"] [class*=\"_header_\"]{align-items:center;gap:12px}\n#root main[class*=\"_page_\"] [class*=\"_header_\"] h1{font-size:25px;line-height:1.2;letter-spacing:-.5px;color:var(--mt-ink);margin:0}\n#root main[class*=\"_page_\"] [class*=\"_todayCard_\"]{background:#f5f8f9!important;color:var(--mt-ink)!important;border:1px solid var(--mt-line)!important;border-radius:14px;padding:16px;box-shadow:none}\n#root main[class*=\"_page_\"] [class*=\"_todayCard_\"] *:not(button):not(button *){color:var(--mt-ink)}\n#root main[class*=\"_page_\"] [class*=\"_todayCard_\"] [class*=\"_subtle_\"]{color:var(--mt-muted)!important}\n#root main[class*=\"_page_\"] [class*=\"_todayFooter_\"]{border-top:1px solid var(--mt-line);padding-top:12px;flex-wrap:wrap;gap:10px}\n#root main[class*=\"_page_\"] [class*=\"_shiftIcon_\"]{background:#e8f0f1;color:var(--mt-brand)}\n#root main[class*=\"_page_\"] [class*=\"_tabs_\"]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;padding:5px;background:var(--mt-soft);border:1px solid var(--mt-line);border-radius:12px;box-shadow:none}\n#root main[class*=\"_page_\"] [class*=\"_tabs_\"] button{min-width:0;min-height:42px;padding:9px 6px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--mt-muted);font-size:12px;font-weight:650;box-shadow:none}\n#root main[class*=\"_page_\"] [class*=\"_tabs_\"] [class*=\"_activeTab_\"]{background:#fff;color:var(--mt-brand);border-color:#d7e2e5;box-shadow:0 1px 2px #172b3510}\n#root main[class*=\"_page_\"] [class*=\"_summary_\"],#root main[class*=\"_page_\"] [class*=\"_calendarSection_\"],#root main[class*=\"_page_\"] [class*=\"_editCard_\"]{display:block;min-width:0;width:100%;box-sizing:border-box;background:#fff;border:1px solid var(--mt-line);border-radius:14px;padding:16px;box-shadow:none}\n#root main[class*=\"_page_\"] [class*=\"_sectionHeading_\"]{display:flex;align-items:center;justify-content:space-between;gap:10px;padding-bottom:12px;margin-bottom:13px;border-bottom:1px solid var(--mt-line)}\n#root main[class*=\"_page_\"] [class*=\"_sectionHeading_\"]>div:first-child{min-width:0;flex:1}\n#root main[class*=\"_page_\"] [class*=\"_sectionHeading_\"] h2{font-size:18px;line-height:1.25;font-weight:700;color:var(--mt-ink);margin:0;overflow-wrap:anywhere}\n#root main[class*=\"_page_\"] [class*=\"_eyebrow_\"]{color:var(--mt-muted);font-size:10px;letter-spacing:.7px}\n#root main[class*=\"_page_\"] [class*=\"_period_\"],#root main[class*=\"_page_\"] [class*=\"_selectedPill_\"]{max-width:100%;white-space:normal;background:var(--mt-soft);color:var(--mt-muted);border-radius:8px;padding:7px 9px}\n#root main[class*=\"_page_\"] [class*=\"_statsGrid_\"]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:100%;min-width:0;border:0}\n#root main[class*=\"_page_\"] [class*=\"_stat_\"]{display:flex;flex-direction:column;align-items:flex-start;min-width:0;width:100%;min-height:82px;padding:12px;background:var(--mt-soft);border:1px solid var(--mt-line);border-radius:10px;box-shadow:none;text-align:left;overflow:hidden}\n#root main[class*=\"_page_\"] [class*=\"_stat_\"] span{color:var(--mt-muted);font-size:11px;line-height:1.35;margin-bottom:7px}\n#root main[class*=\"_page_\"] [class*=\"_stat_\"] strong{color:var(--mt-ink);font-size:clamp(17px,4.5vw,22px);line-height:1.15;letter-spacing:-.4px;overflow-wrap:anywhere}\n#root main[class*=\"_page_\"] [class*=\"_total_\"]{border-top:1px solid var(--mt-line);padding-top:12px;margin-top:12px}\n#root main[class*=\"_page_\"] [class*=\"_total_\"] strong{color:var(--mt-brand)!important}\n#root main[class*=\"_page_\"] [class*=\"_calendarSection_\"]{padding:16px}\n#root main[class*=\"_page_\"] [class*=\"_weekdays_\"],#root main[class*=\"_page_\"] [class*=\"_calendarGrid_\"]{gap:5px}\n#root main[class*=\"_page_\"] [class*=\"_dayCell_\"]{min-width:0;border-radius:8px;box-shadow:none}\n#root main[class*=\"_page_\"] [class*=\"_monthNav_\"] button{width:34px;height:34px;border-radius:8px}\n#root main[class*=\"_page_\"] [class*=\"_editRow_\"],#root main[class*=\"_page_\"] [class*=\"_attendance_\"]{border-bottom:1px solid var(--mt-line)}\n#root main[class*=\"_page_\"] [class*=\"_fields_\"]{gap:10px}\n#root main[class*=\"_page_\"] [class*=\"_fields_\"] label{min-width:0;color:var(--mt-muted);line-height:1.4}\n#root main[class*=\"_page_\"] [class*=\"_fields_\"] input,#root main[class*=\"_page_\"] [class*=\"_fields_\"] select,#root main[class*=\"_page_\"] [class*=\"_fields_\"] textarea{min-width:0;min-height:42px;max-width:100%;background:#fff;color:var(--mt-ink);border:1px solid #d5dde2;border-radius:8px;box-sizing:border-box}\n#root main[class*=\"_page_\"] button,#income-expense-overlay button,#overtime-page-overlay button,#leave-page-overlay button,#inline-leave-manager button,#mesai-center button,#mt-shift-panel button{min-height:38px;border-radius:9px;touch-action:manipulation}\n#root main[class*=\"_page_\"] [class*=\"_primaryButton_\"],#root main[class*=\"_page_\"] [class*=\"_attendButton_\"],#income-expense-overlay .ie-primary,#inline-leave-manager .ilm-primary,#mesai-center .primary,#mt-shift-save,#overtime-page-open,#income-expense-open,#leave-page-open,#mesai-center-launcher{background:var(--mt-brand);color:#fff;border:1px solid var(--mt-brand);border-radius:9px;font-weight:700}\n#root main[class*=\"_page_\"] button:focus-visible,#income-expense-overlay button:focus-visible,#overtime-page-overlay button:focus-visible,#leave-page-overlay button:focus-visible,#inline-leave-manager button:focus-visible{outline:3px solid #9bbdc3;outline-offset:2px}\n#income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{background:#f7f9fa!important;color:var(--mt-ink)!important;font-family:system-ui,sans-serif!important}\n#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{background:var(--mt-brand)!important;color:#fff!important;box-shadow:none!important;position:sticky;top:0;z-index:5}\n#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel{background:#fff!important;color:var(--mt-ink)!important;border:1px solid var(--mt-line)!important;border-radius:12px!important;box-shadow:none!important}\n#income-expense-overlay input,#income-expense-overlay select,#inline-leave-manager input,#inline-leave-manager select,#inline-leave-manager textarea,#gross-overtime input,#gross-overtime select,#mesai-center input,#mesai-center select,#mesai-center textarea,#mt-shift-panel input,#mt-shift-panel select{min-height:42px;max-width:100%;background:#fff!important;color:var(--mt-ink)!important;border:1px solid #d5dde2!important;border-radius:8px!important;box-sizing:border-box}\n#income-expense-overlay .ie-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 0;border-bottom:1px solid var(--mt-line)}\n#income-expense-overlay .ie-row:last-child{border-bottom:0}\n#income-expense-overlay .ie-row>div:first-child{min-width:0;overflow-wrap:anywhere}\n#income-expense-overlay .ie-row .ie-actions{display:flex;flex-wrap:wrap;gap:6px;flex-shrink:0}\n#income-expense-overlay .ie-stat,#gross-overtime .got-result,#inline-leave-manager .ilm-secondary,#mesai-center .secondary{background:var(--mt-brand-soft)!important;color:var(--mt-brand)!important;border-color:#d7e5e6!important}\n#income-expense-overlay .ie-income{color:#28704e!important}\n#income-expense-overlay .ie-expense{color:var(--mt-danger)!important}\n#root main[class*=\"_page_\"] [class*=\"_footer_\"]{border-top:1px solid var(--mt-line);margin:0!important;padding:10px 0 0!important;line-height:1.45}\n#income-expense-overlay .ie-body,#overtime-page-overlay .op-body,#leave-page-overlay .lp-body{min-width:0;max-width:100%;box-sizing:border-box}\n#income-expense-overlay table,#overtime-page-overlay table,#leave-page-overlay table{width:100%;max-width:100%;border-collapse:collapse}\n#income-expense-overlay th,#income-expense-overlay td,#overtime-page-overlay th,#overtime-page-overlay td,#leave-page-overlay th,#leave-page-overlay td{padding:9px 8px;border-bottom:1px solid var(--mt-line);text-align:left;vertical-align:middle;overflow-wrap:anywhere}\n#mesai-ai-launcher{right:14px!important;bottom:calc(82px + env(safe-area-inset-bottom))!important;width:52px!important;height:52px!important;box-shadow:0 4px 16px #172b3528!important}\n#mesai-ai-panel{max-width:470px;max-height:calc(100dvh - 104px);border:1px solid var(--mt-line);box-shadow:0 12px 36px #172b3526}\n#mesai-ai-head{background:var(--mt-brand)!important}\n#mesai-ai-shortcuts{gap:6px}\n#mesai-ai-shortcuts button{min-height:34px;border-radius:8px}\n#mesai-ai-messages{overscroll-behavior:contain}\n#mesai-ai-form{gap:7px}\n#mesai-ai-input{min-height:42px;box-sizing:border-box}\n#mesai-ai-send{min-height:42px}\n#mesai-pwa-install{right:14px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147482000;min-height:42px}\n@media(min-width:900px){#root main[class*=\"_page_\"]{width:min(100%,760px);padding:24px 14px 36px}}\n@media(max-width:560px){\n#root main[class*=\"_page_\"]{gap:13px;padding:14px 11px 22px}\n#root main[class*=\"_page_\"] [class*=\"_todayCard_\"]{padding:14px}\n#root main[class*=\"_page_\"] [class*=\"_summary_\"],#root main[class*=\"_page_\"] [class*=\"_calendarSection_\"],#root main[class*=\"_page_\"] [class*=\"_editCard_\"]{padding:13px;border-radius:12px}\n#root main[class*=\"_page_\"] [class*=\"_sectionHeading_\"]{align-items:flex-start;flex-wrap:wrap;gap:8px;padding-bottom:10px;margin-bottom:12px}\n#root main[class*=\"_page_\"] [class*=\"_sectionHeading_\"] h2{font-size:17px}\n#root main[class*=\"_page_\"] [class*=\"_stat_\"]{min-height:76px;padding:10px}\n#root main[class*=\"_page_\"] [class*=\"_stat_\"] strong{font-size:clamp(16px,4.4vw,20px)}\n#root main[class*=\"_page_\"] [class*=\"_fields_\"]{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}\n#root main[class*=\"_page_\"] [class*=\"_tabs_\"] button{min-height:42px;font-size:11px;line-height:1.2}\n#root main[class*=\"_page_\"] [class*=\"_calendarGrid_\"]{gap:4px}\n#root main[class*=\"_page_\"] [class*=\"_dayCell_\"]{aspect-ratio:1;min-height:34px}\n#income-expense-overlay main,#overtime-page-overlay .op-body,#leave-page-overlay main{padding:12px!important}\n#income-expense-overlay .ie-grid{grid-template-columns:minmax(0,1fr)!important;gap:10px}\n#income-expense-overlay .ie-row{align-items:flex-start}\n#income-expense-overlay .ie-row .ie-actions{gap:5px}\n#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{padding-top:calc(12px + env(safe-area-inset-top))}\n#mesai-ai-launcher{right:12px!important;bottom:calc(78px + env(safe-area-inset-bottom))!important;width:48px!important;height:48px!important}\n#mesai-ai-panel{inset:0!important;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:100dvh!important;border:0!important;border-radius:0!important;box-sizing:border-box;padding-top:env(safe-area-inset-top)}\n#mesai-ai-form{padding-bottom:calc(10px + env(safe-area-inset-bottom))}\n}\n@media(prefers-reduced-motion:reduce){#root *,#income-expense-overlay *,#overtime-page-overlay *,#leave-page-overlay *{transition:none!important;animation:none!important;scroll-behavior:auto!important}}\n#root .mt-salary-period-divider{border-top:1px solid #dfe6e9!important;margin-top:16px!important;padding-top:14px!important}\n@media(max-width:560px){#root .mt-salary-period-divider{margin-top:13px!important;padding-top:12px!important}}\n";document.head.appendChild(style);const norm=s=>(s||"").replace(/\\s+/g," ").trim().toLocaleLowerCase("tr");function mark(){const root=document.getElementById("root");if(!root)return;for(const el of root.querySelectorAll("h1,h2,h3,h4,[role='heading'],label,strong,span,div")){if(el.children.length>3)continue;const t=norm(el.textContent);if(t==="maaş dönemi"||t==="maaş dönemi:"){const target=el.closest('[class*="_sectionHeading_"]')||el.parentElement;if(target)target.classList.add("mt-salary-period-divider")}}}mark();const observer=new MutationObserver(mark);observer.observe(document.getElementById("root")||document.body,{childList:true,subtree:true,characterData:true});setTimeout(()=>observer.disconnect(),30000)})();
;(()=>{if(document.getElementById("mt-divider-spacing-v2"))return;const s=document.createElement("style");s.id="mt-divider-spacing-v2";s.textContent=`
#root .mt-salary-period-divider{border-top:3px solid #9aaeb3!important;margin-top:24px!important;padding-top:19px!important;margin-bottom:18px!important}
#root .mt-meal-total-divider{border-bottom:3px solid #9aaeb3!important;margin-top:15px!important;margin-bottom:23px!important;padding-top:10px!important;padding-bottom:18px!important}
#root main[class*="_page_"]{gap:20px!important}
#root main[class*="_page_"] [class*="_summary_"],#root main[class*="_page_"] [class*="_calendarSection_"],#root main[class*="_page_"] [class*="_editCard_"]{padding:19px!important}
#root main[class*="_page_"] [class*="_sectionHeading_"]{padding-bottom:16px!important;margin-bottom:17px!important}
#root main[class*="_page_"] [class*="_statsGrid_"]{row-gap:12px!important;column-gap:10px!important}
#root main[class*="_page_"] [class*="_total_"]{margin-top:18px!important;padding-top:17px!important}
@media(max-width:560px){
#root main[class*="_page_"]{gap:17px!important}
#root .mt-salary-period-divider{margin-top:20px!important;padding-top:16px!important;margin-bottom:15px!important}
#root .mt-meal-total-divider{margin-top:12px!important;margin-bottom:19px!important;padding-top:8px!important;padding-bottom:15px!important}
#root main[class*="_page_"] [class*="_summary_"],#root main[class*="_page_"] [class*="_calendarSection_"],#root main[class*="_page_"] [class*="_editCard_"]{padding:15px!important}
#root main[class*="_page_"] [class*="_sectionHeading_"]{padding-bottom:13px!important;margin-bottom:14px!important}
#root main[class*="_page_"] [class*="_statsGrid_"]{row-gap:10px!important;column-gap:8px!important}
#root main[class*="_page_"] [class*="_total_"]{margin-top:15px!important;padding-top:14px!important}
}
/* Giriş ekranı da aynı mavi-beyaz kart dilinde */
#root main[class*="_authPage_"]{min-height:100vh!important;background:#f3f7fd!important;padding:22px 14px!important}
#root main[class*="_authPage_"] [class*="_authCard_"]{background:#fff!important;border:1px solid #d5e4f6!important;border-radius:18px!important;box-shadow:0 8px 28px rgba(31,83,145,.09)!important;color:#172b45!important;padding:26px 22px!important}
#root main[class*="_authPage_"] [class*="_authCard_"] h1{color:#174b80!important}
#root main[class*="_authPage_"] [class*="_authSub_"],#root main[class*="_authPage_"] [class*="_note_"]{color:#60758f!important}
#root main[class*="_authPage_"] [class*="_tabs_"]{background:#edf4fd!important;border:1px solid #d7e5f6!important;border-radius:12px!important}
#root main[class*="_authPage_"] input{border:1px solid #cbdcf0!important;border-radius:10px!important}
#root main[class*="_authPage_"] button{border-radius:10px!important}
@media(max-width:600px){#root main[class*="_authPage_"] [class*="_authCard_"]{padding:22px 16px!important;border-radius:15px!important}}
`;
document.head.appendChild(s)})();
;(()=>{"use strict";if(document.getElementById("mt-meal-total-layout-v3"))return;const s=document.createElement("style");s.id="mt-meal-total-layout-v3";s.textContent=`
#root .mt-meal-total-divider{display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:flex-start!important;gap:7px!important;width:100%!important;box-sizing:border-box!important;border-top:0!important;border-bottom:3px solid #9aaeb3!important;margin:14px 0 20px!important;padding:0 0 16px!important;text-align:left!important}
#root .mt-meal-total-divider>*{display:block!important;width:100%!important;max-width:100%!important;text-align:left!important}
#root .mt-meal-total-divider strong,#root .mt-meal-total-divider [class*="value"],#root .mt-meal-total-divider [class*="amount"]{font-size:clamp(21px,5vw,27px)!important;line-height:1.2!important;font-weight:750!important;color:#0f766e!important;white-space:normal!important;overflow-wrap:anywhere!important}
#root .mt-meal-total-divider:after{content:none!important}
@media(max-width:560px){#root .mt-meal-total-divider{gap:6px!important;margin:12px 0 17px!important;padding-bottom:14px!important}}
`;document.head.appendChild(s);const norm=x=>(x||"").replace(/\\s+/g," ").trim().toLocaleLowerCase("tr");function mark(){const root=document.getElementById("root");if(!root)return;for(const el of root.querySelectorAll("h1,h2,h3,h4,[role=heading],label,strong,span,div,p")){if(el.children.length>2)continue;if(norm(el.textContent).replace(/:$/,"")!=="toplam yemek hakedişi")continue;let node=el;for(let i=0;i<5&&node&&node!==root;i++,node=node.parentElement){if(node.className&&String(node.className).includes("_total_")){node.classList.add("mt-meal-total-divider");break}}}}mark();new MutationObserver(mark).observe(document.getElementById("root")||document.body,{childList:true,subtree:true,characterData:true});})();
;(()=>{"use strict";if(document.getElementById("mt-layout-polish-v4"))return;const s=document.createElement("style");s.id="mt-layout-polish-v4";s.textContent=`
/* Dashboard spacing and clear section hierarchy */
#root main[class*="_page_"]{gap:20px!important;padding:22px 15px 34px!important}
#root main[class*="_page_"] [class*="_summary_"],#root main[class*="_page_"] [class*="_calendarSection_"],#root main[class*="_page_"] [class*="_editCard_"]{border:1px solid #d7e0e4!important;border-radius:15px!important;box-shadow:0 2px 8px rgba(24,45,55,.035)!important;padding:18px!important}
#root main[class*="_page_"] [class*="_sectionHeading_"]{border-bottom:2px solid #c5d1d6!important;padding-bottom:13px!important;margin-bottom:15px!important}
#root main[class*="_page_"] [class*="_statsGrid_"]{gap:10px!important}
#root main[class*="_page_"] [class*="_stat_"]{border:1px solid #dce4e8!important;background:#f7f9fa!important;border-radius:11px!important}
#root main[class*="_page_"] [class*="_editRow_"],#root main[class*="_page_"] [class*="_attendance_"]{border-bottom:1px solid #cbd6db!important;padding-bottom:10px!important;margin-bottom:10px!important}
#root main[class*="_page_"] [class*="_total_"]{display:flex!important;flex-direction:column!important;align-items:stretch!important;justify-content:flex-start!important;gap:8px!important;width:100%!important;box-sizing:border-box!important;margin-top:17px!important;padding:15px 2px 16px!important;border-top:2px solid #aabac1!important;border-bottom:3px solid #8299a2!important;text-align:left!important}
#root main[class*="_page_"] [class*="_total_"]>div{display:flex!important;align-items:center!important;justify-content:flex-start!important;gap:8px!important;width:100%!important;font-size:13px!important;font-weight:700!important;color:#455661!important}
#root main[class*="_page_"] [class*="_total_"]>strong{display:block!important;width:100%!important;text-align:left!important;font-size:clamp(23px,5vw,29px)!important;line-height:1.2!important;font-weight:800!important;letter-spacing:-.45px!important;color:#0f766e!important;font-variant-numeric:tabular-nums!important;overflow-wrap:anywhere!important}
#root main[class*="_page_"] [class*="_total_"] svg{width:18px!important;height:18px!important;flex:0 0 auto!important;color:#0f766e!important}
#root main[class*="_page_"] [class*="_todayFooter_"]{border-top:2px solid rgba(255,255,255,.24)!important}
#root main[class*="_page_"] [class*="_calendarSection_"] [class*="_sectionHeading_"]{border-bottom:2px solid #c5d1d6!important}
#income-expense-overlay .ie-row,#income-expense-overlay th,#income-expense-overlay td,#overtime-page-overlay th,#overtime-page-overlay td,#leave-page-overlay th,#leave-page-overlay td{border-bottom:1px solid #cbd6db!important}
#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,#leave-page-overlay .lp-card{border-color:#d5dfe3!important;box-shadow:0 2px 8px rgba(24,45,55,.035)!important}
@media(max-width:560px){
#root main[class*="_page_"]{gap:17px!important;padding:14px 11px 24px!important}
#root main[class*="_page_"] [class*="_summary_"],#root main[class*="_page_"] [class*="_calendarSection_"],#root main[class*="_page_"] [class*="_editCard_"]{padding:14px!important}
#root main[class*="_page_"] [class*="_sectionHeading_"]{padding-bottom:11px!important;margin-bottom:13px!important}
#root main[class*="_page_"] [class*="_total_"]{gap:7px!important;margin-top:14px!important;padding:13px 1px 14px!important}
#root main[class*="_page_"] [class*="_total_"]>div{font-size:12px!important}
#root main[class*="_page_"] [class*="_total_"]>strong{font-size:clamp(22px,6vw,26px)!important}
}
`;document.head.appendChild(s)})();
;(()=>{"use strict";if(document.getElementById("mt-meal-inline-v5"))return;const s=document.createElement("style");s.id="mt-meal-inline-v5";s.textContent=`
#root main[class*="_page_"] [class*="_total_"]{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;width:100%!important;box-sizing:border-box!important;margin-top:16px!important;padding:14px 2px!important;border-top:2px solid #aabac1!important;border-bottom:3px solid #8299a2!important;text-align:left!important}
#root main[class*="_page_"] [class*="_total_"]>div{display:flex!important;flex:1 1 auto!important;align-items:center!important;justify-content:flex-start!important;gap:7px!important;min-width:0!important;width:auto!important;font-size:13px!important;font-weight:700!important;color:#455661!important}
#root main[class*="_page_"] [class*="_total_"]>strong{display:block!important;flex:0 0 auto!important;width:auto!important;max-width:58%!important;margin-left:auto!important;text-align:right!important;font-size:clamp(21px,4.8vw,27px)!important;line-height:1.2!important;font-weight:800!important;letter-spacing:-.4px!important;color:#0f766e!important;font-variant-numeric:tabular-nums!important;white-space:nowrap!important}
#root main[class*="_page_"] [class*="_total_"] svg{width:18px!important;height:18px!important;flex:0 0 auto!important;color:#0f766e!important}
@media(max-width:360px){#root main[class*="_page_"] [class*="_total_"]{gap:7px!important}#root main[class*="_page_"] [class*="_total_"]>div{font-size:11px!important;gap:5px!important}#root main[class*="_page_"] [class*="_total_"]>strong{font-size:19px!important;max-width:52%!important}}
`;document.head.appendChild(s)})();
;(()=>{"use strict";if(document.getElementById("mt-meal-inline-v6"))return;const s=document.createElement("style");s.id="mt-meal-inline-v6";s.textContent=`
#root main[class*="_page_"] [class*="_total_"]{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;grid-template-rows:auto!important;align-items:center!important;justify-content:stretch!important;column-gap:12px!important;row-gap:0!important;text-align:left!important}
#root main[class*="_page_"] [class*="_total_"]>div{grid-column:1!important;grid-row:1!important;min-width:0!important;width:auto!important;display:flex!important;align-items:center!important;justify-content:flex-start!important}
#root main[class*="_page_"] [class*="_total_"]>strong{grid-column:2!important;grid-row:1!important;justify-self:end!important;align-self:center!important;width:auto!important;max-width:100%!important;margin:0!important;text-align:right!important;white-space:nowrap!important;font-size:clamp(20px,4.8vw,27px)!important}
`;document.head.appendChild(s)})();

;(()=>{"use strict";if(document.getElementById("mt-all-dividers-5px"))return;const s=document.createElement("style");s.id="mt-all-dividers-5px";s.textContent=`
/* Tüm içerik ayraçları belirgin 5px */
#root main[class*="_page_"] [class*="_sectionHeading_"],
#root main[class*="_page_"] [class*="_total_"],
#root main[class*="_page_"] [class*="_editRow_"],
#root main[class*="_page_"] [class*="_attendance_"],
#root main[class*="_page_"] [class*="_footer_"],
#root .mt-salary-period-divider,
#root .mt-meal-total-divider,
#income-expense-overlay .ie-row,
#income-expense-overlay th,#income-expense-overlay td,
#overtime-page-overlay th,#overtime-page-overlay td,
#leave-page-overlay th,#leave-page-overlay td{
border-bottom:5px solid #8299a2!important
}
#root main[class*="_page_"] [class*="_sectionHeading_"],
#root main[class*="_page_"] [class*="_total_"],
#root .mt-salary-period-divider{border-top:5px solid #8299a2!important}
#root main[class*="_page_"] [class*="_editRow_"],
#root main[class*="_page_"] [class*="_attendance_"]{padding-bottom:12px!important}
#root main[class*="_page_"] [class*="_sectionHeading_"]{padding-bottom:14px!important}
`;document.head.appendChild(s)})();

;(()=>{"use strict";if(document.getElementById("mt-global-divider-audit-5px"))return;const s=document.createElement("style");s.id="mt-global-divider-audit-5px";s.textContent=`
/* Uygulamadaki gerçek bölüm ve satır ayraçları: tamamı 5px */
#root [class*="_sectionHeading_"]{border-bottom:5px solid #8299a2!important;padding-bottom:13px!important}
#root [class*="_total_"]{border-top:5px solid #8299a2!important;border-bottom:5px solid #8299a2!important}
#root [class*="_todayFooter_"]{border-top:5px solid #8299a2!important}
#root [class*="_editRow_"]:not(:last-child),
#root [class*="_attendance_"]:not(:last-child){border-bottom:5px solid #8299a2!important}
#income-expense-overlay .ie-row:not(:last-child),
#income-expense-overlay th,#income-expense-overlay td,
#overtime-page-overlay th,#overtime-page-overlay td,
#leave-page-overlay th,#leave-page-overlay td,
#inline-leave-manager .ilm-row:not(:last-child),
.mce-extra .item:not(:last-child),
#mesai-center .leave-row,#mesai-center .notice{
border-bottom:5px solid #8299a2!important
}
#income-expense-overlay .ie-row{border-top:0!important}
#mesai-ai-shortcuts{border-bottom:5px solid #8299a2!important}
#mesai-ai-form{border-top:5px solid #8299a2!important}
#root .mt-salary-period-divider{border-top:5px solid #8299a2!important}
#root .mt-meal-total-divider{border-bottom:5px solid #8299a2!important}
`;document.head.appendChild(s)})();


/* MOBİL DÜZEN — canlı sürümde dar ekran taşmalarını önle. */
;(()=>{"use strict";if(document.getElementById("mt-live-mobile-layout"))return;const s=document.createElement("style");s.id="mt-live-mobile-layout";s.textContent=`
html,body,#root{max-width:100%;overflow-x:clip!important}
#root [class*="_page_"]{
 width:100%!important;max-width:1000px!important;min-width:0!important;
 box-sizing:border-box!important;margin-left:auto!important;margin-right:auto!important;
}
#root [class*="_page_"]>*{min-width:0;max-width:100%}
#root [class*="_summary_"],#root [class*="_calendarSection_"],#root [class*="_editCard_"]{
 min-width:0!important;box-sizing:border-box!important;
}
#root [class*="_sectionHeading_"]{min-width:0!important;flex-wrap:wrap!important}
#root [class*="_statsGrid_"]{grid-template-columns:repeat(2,minmax(0,1fr))!important}
#root [class*="_stat_"]{min-width:0!important;overflow:hidden!important}
#root [class*="_stat_"]>span,#root [class*="_stat_"]>strong{
 max-width:100%!important;overflow-wrap:anywhere!important;
}
#root [class*="_total_"]{min-width:0!important}
#root [class*="_total_"]>div{min-width:0!important;overflow-wrap:anywhere!important}
#root [class*="_total_"]>strong{max-width:58%!important;overflow-wrap:anywhere!important}
@media(max-width:600px){
 #root [class*="_page_"]{padding:18px 13px 38px!important;gap:14px!important}
 #root [class*="_header_"]{gap:8px!important;align-items:center!important}
 #root [class*="_header_"] h1{font-size:25px!important;letter-spacing:-.55px!important}
 #root [class*="_avatar_"]{width:36px!important;height:36px!important;flex:0 0 36px!important}
 #root [class*="_todayCard_"]{padding:16px!important;border-radius:16px!important}
 #root [class*="_todayShift_"]{font-size:30px!important}
 #root [class*="_summary_"],#root [class*="_calendarSection_"],#root [class*="_editCard_"]{
  padding:14px!important;border-radius:15px!important;
 }
 #root [class*="_sectionHeading_"]{align-items:flex-start!important;gap:8px!important}
 #root [class*="_sectionHeading_"] h2{font-size:19px!important}
 #root [class*="_stat_"]{padding:11px!important;min-height:72px!important}
 #root [class*="_stat_"]>span{font-size:11px!important;line-height:1.25!important}
 #root [class*="_stat_"]>strong{font-size:18px!important;letter-spacing:-.35px!important}
 #root [class*="_total_"]{gap:8px!important;padding-top:10px!important}
 #root [class*="_total_"]>div{font-size:10px!important;gap:5px!important}
 #root [class*="_total_"]>strong{font-size:clamp(14px,4vw,18px)!important}
 #root [class*="_calendarGrid_"],#root [class*="_weekdays_"]{gap:3px!important}
 #root [class*="_dayCell_"]{border-radius:7px!important;font-size:11px!important}
 #root [class*="_dayCell_"] i{font-size:8px!important}
 #root [class*="_fields_"]{min-width:0!important}
 #root [class*="_fields_"] input,#root [class*="_fields_"] select,#root [class*="_fields_"] textarea{
  width:100%;min-width:0;box-sizing:border-box!important;
 }
}
@media(max-width:380px){
 #root [class*="_page_"]{padding-left:10px!important;padding-right:10px!important}
 #root [class*="_summary_"],#root [class*="_calendarSection_"],#root [class*="_editCard_"]{padding:11px!important}
 #root [class*="_stat_"]{padding:9px!important;min-height:68px!important}
 #root [class*="_stat_"]>span{font-size:10px!important}
 #root [class*="_stat_"]>strong{font-size:16px!important}
 #root [class*="_total_"]>strong{font-size:14px!important}
}
`;document.head.appendChild(s)})();
/* Dönem başlıkları ve yemek toplamı — mevcut canlı bileşenlere hedefli hizalama. */
;(()=>{"use strict";
 if(document.getElementById("mt-live-period-alignment"))return;
 const style=document.createElement("style");
 style.id="mt-live-period-alignment";
 style.textContent = "\n #root .mt-payroll-period-heading,\n #root .mt-meal-period-heading{\n  display:flex!important;flex-direction:column!important;align-items:stretch!important;\n  justify-content:flex-start!important;gap:8px!important;width:100%!important;\n  min-width:0!important;box-sizing:border-box!important;text-align:left!important;\n }\n #root .mt-payroll-period-heading>div:first-child,\n #root .mt-meal-period-heading>div:first-child{\n  display:flex!important;flex-direction:column!important;align-items:flex-start!important;\n  justify-content:flex-start!important;width:100%!important;min-width:0!important;\n  text-align:left!important;gap:3px!important;\n }\n #root .mt-payroll-period-heading [class*=\"eyebrow\"],\n #root .mt-payroll-period-heading h2,\n #root .mt-meal-period-heading [class*=\"eyebrow\"],\n #root .mt-meal-period-heading h2{\n  display:block!important;width:100%!important;max-width:100%!important;\n  margin:0!important;text-align:left!important;align-self:flex-start!important;\n  transform:none!important;\n }\n #root .mt-payroll-period-heading [class*=\"period\"],\n #root .mt-meal-period-heading [class*=\"period\"]{\n  display:flex!important;align-items:center!important;justify-content:flex-start!important;\n  flex-wrap:nowrap!important;gap:8px!important;width:100%!important;min-width:0!important;\n  margin:6px 0 0!important;box-sizing:border-box!important;\n }\n #root .mt-payroll-period-heading [class*=\"period\"] input,\n #root .mt-meal-period-heading [class*=\"period\"] input{\n  flex:1 1 0!important;width:0!important;min-width:0!important;max-width:none!important;\n  box-sizing:border-box!important;\n }\n #root .mt-meal-period-heading{padding-bottom:0!important;border-bottom:0!important;box-shadow:none!important}\n #root .mt-meal-period-heading::after,\n #root .mt-meal-period-heading+.mt-meal-period-separator{content:none!important;display:none!important}\n #root .mt-meal-total-divider{\n  display:flex!important;flex-direction:row!important;align-items:center!important;\n  justify-content:space-between!important;gap:12px!important;min-width:0!important;\n  border-bottom:5px solid #8299a2!important;padding:10px 0 14px!important;\n  margin:12px 0 18px!important;box-sizing:border-box!important;\n }\n #root .mt-meal-total-divider>div{\n  display:flex!important;flex:1 1 auto!important;align-items:center!important;\n  min-width:0!important;gap:8px!important;margin:0!important;\n }\n #root .mt-meal-total-divider>strong{\n  display:block!important;flex:0 0 auto!important;max-width:none!important;\n  margin:0!important;text-align:right!important;white-space:nowrap!important;\n  font-variant-numeric:tabular-nums!important;\n }\n @media(max-width:600px){\n  #root .mt-payroll-period-heading,#root .mt-meal-period-heading{gap:7px!important}\n  #root .mt-payroll-period-heading [class*=\"period\"],\n  #root .mt-meal-period-heading [class*=\"period\"]{gap:5px!important}\n  #root .mt-payroll-period-heading [class*=\"period\"] input,\n  #root .mt-meal-period-heading [class*=\"period\"] input{font-size:12px!important;padding:8px 5px!important}\n  #root .mt-meal-total-divider{gap:8px!important;padding:9px 0 12px!important}\n  #root .mt-meal-total-divider>div{font-size:13px!important}\n  #root .mt-meal-total-divider>strong{font-size:clamp(15px,4vw,19px)!important}\n }\n @media(max-width:380px){\n  #root .mt-payroll-period-heading [class*=\"period\"] input,\n  #root .mt-meal-period-heading [class*=\"period\"] input{font-size:11px!important;padding:7px 3px!important}\n  #root .mt-meal-total-divider>div{font-size:12px!important;gap:5px!important}\n  #root .mt-meal-total-divider>strong{font-size:14px!important}\n }\n ";
 const mark=()=>{
  document.querySelectorAll('#root [class*="sectionHeading"]').forEach(el=>{
   const label=el.querySelector('[class*="eyebrow"]');
   if(!label)return;
   const value=(label.textContent||"").trim();
   if(value==="MAAŞ DÖNEMİ"){
    el.classList.add("mt-payroll-period-heading");
    const title=el.querySelector("h2");
    if(title && title.textContent.trim()==="Aylık özet tarih aralığı")title.textContent="Aylık özet";
   }
   if(value==="YEMEK PARASI TARİH ARALIĞI"){
    el.classList.add("mt-meal-period-heading");
    const next=el.nextElementSibling;
    if(next&&(next.tagName==="HR"||next.getAttribute("role")==="separator"||/divider|separator/i.test(next.className||"")))next.classList.add("mt-meal-period-separator");
   }
  });
  document.querySelectorAll('#root [class*="_total_"]').forEach(el=>{
   if((el.textContent||"").includes("Toplam yemek hakedişi"))el.classList.add("mt-meal-total-divider");
  });
 };
 mark();
 let queued=false;
 const observer=new MutationObserver(()=>{
  if(queued)return;queued=true;
  requestAnimationFrame(()=>{queued=false;mark()});
 });
 if(document.body)observer.observe(document.body,{childList:true,subtree:true,characterData:true});
 document.head.appendChild(style);
})();


/* NEON THEME — visual layer only; application logic and data remain unchanged. */
;(()=>{"use strict";if(document.getElementById("mt-neon-theme-v1"))return;const s=document.createElement("style");s.id="mt-neon-theme-v1";s.textContent=`
:root{color-scheme:dark;--mt-ink:#e8f4ff;--mt-muted:#9aadc2;--mt-line:#26364b;--mt-soft:#111d30;--mt-brand:#00e5ff;--mt-brand-soft:#102b3a;--mt-danger:#ff668a}
html,body,#root{background:#080d19!important;color:#e8f4ff!important}
#root main[class*="_page_"]{background:transparent!important;color:#e8f4ff!important}
#root main[class*="_page_"] [class*="_header_"] h1{color:#f2f8ff!important;text-shadow:0 0 18px #00e5ff35}
#root main[class*="_page_"] [class*="_todayCard_"]{background:linear-gradient(135deg,#14243b,#101a2c)!important;color:#f1f8ff!important;border:1px solid #00d9ff75!important;border-radius:18px!important;box-shadow:0 0 22px #00d9ff16,inset 0 0 24px #00d9ff08!important}
#root main[class*="_page_"] [class*="_todayCard_"] *:not(button):not(button *){color:#e8f4ff!important}
#root main[class*="_page_"] [class*="_todayCard_"] [class*="_subtle_"]{color:#9aadc2!important}
#root main[class*="_page_"] [class*="_shiftIcon_"]{background:#15384a!important;color:#00e5ff!important}
#root main[class*="_page_"] [class*="_tabs_"]{background:#0d1728!important;border:1px solid #263c55!important;border-radius:14px!important}
#root main[class*="_page_"] [class*="_tabs_"] button{background:transparent!important;color:#9aadc2!important;border-color:transparent!important}
#root main[class*="_page_"] [class*="_tabs_"] [class*="_activeTab_"]{background:#142b40!important;color:#00e5ff!important;border:1px solid #00d9ff8c!important;box-shadow:0 0 14px #00d9ff20!important}
#root main[class*="_page_"] [class*="_summary_"],#root main[class*="_page_"] [class*="_calendarSection_"],#root main[class*="_page_"] [class*="_editCard_"]{background:#0e1728!important;color:#e8f4ff!important;border:1px solid #263b54!important;border-radius:16px!important;box-shadow:0 8px 24px #0005,0 0 16px #00d9ff0b!important}
#root main[class*="_page_"] [class*="_sectionHeading_"]{border-color:#00cce755!important}
#root main[class*="_page_"] [class*="_sectionHeading_"] h2{color:#eff8ff!important}
#root main[class*="_page_"] [class*="_eyebrow_"],#root main[class*="_page_"] [class*="_stat_"] span{color:#9aadc2!important}
#root main[class*="_page_"] [class*="_period_"],#root main[class*="_page_"] [class*="_selectedPill_"]{background:#132238!important;color:#b9d2e8!important;border:1px solid #29425e!important}
#root main[class*="_page_"] [class*="_stat_"]{background:linear-gradient(145deg,#14243a,#101b2d)!important;border:1px solid #29415c!important;border-radius:12px!important;box-shadow:inset 0 0 16px #00d9ff08!important}
#root main[class*="_page_"] [class*="_stat_"] strong{color:#f1f8ff!important}
#root main[class*="_page_"] [class*="_total_"]{border-color:#00d9ff!important}
#root main[class*="_page_"] [class*="_total_"]>div{color:#c1d4e8!important}
#root main[class*="_page_"] [class*="_total_"]>strong{color:#00e5ff!important;text-shadow:0 0 12px #00e5ff38!important}
#root main[class*="_page_"] [class*="_dayCell_"]{background:#111e31!important;color:#dcecff!important;border:1px solid #263b54!important}
#root main[class*="_page_"] [class*="_fields_"] label{color:#a9bdd1!important}
#root main[class*="_page_"] [class*="_fields_"] input,#root main[class*="_page_"] [class*="_fields_"] select,#root main[class*="_page_"] [class*="_fields_"] textarea{background:#0a1424!important;color:#edf7ff!important;border:1px solid #35506c!important}
#root main[class*="_page_"] button,#income-expense-overlay button,#overtime-page-overlay button,#leave-page-overlay button,#inline-leave-manager button,#mesai-center button,#mt-shift-panel button{color:#dcecff}
#root main[class*="_page_"] [class*="_primaryButton_"],#root main[class*="_page_"] [class*="_attendButton_"],#income-expense-overlay .ie-primary,#inline-leave-manager .ilm-primary,#mesai-center .primary,#mt-shift-save,#overtime-page-open,#income-expense-open,#leave-page-open,#mesai-center-launcher{background:linear-gradient(110deg,#00c9e8,#00a8ff)!important;color:#06111e!important;border:1px solid #00e5ff!important;box-shadow:0 0 16px #00d9ff30!important}
#income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{background:#080d19!important;color:#e8f4ff!important}
#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{background:#101f34!important;color:#f2f8ff!important;border-bottom:1px solid #00d9ff75!important;box-shadow:0 4px 18px #0005!important}
#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel{background:#0e1728!important;color:#e8f4ff!important;border:1px solid #29415c!important;box-shadow:0 6px 20px #0004!important}
#income-expense-overlay input,#income-expense-overlay select,#inline-leave-manager input,#inline-leave-manager select,#inline-leave-manager textarea,#gross-overtime input,#gross-overtime select,#mesai-center input,#mesai-center select,#mesai-center textarea,#mt-shift-panel input,#mt-shift-panel select{background:#0a1424!important;color:#edf7ff!important;border:1px solid #35506c!important}
#income-expense-overlay th,#income-expense-overlay td,#overtime-page-overlay th,#overtime-page-overlay td,#leave-page-overlay th,#leave-page-overlay td,#income-expense-overlay .ie-row{border-color:#29415c!important;color:#dcecff}
#income-expense-overlay .ie-stat,#gross-overtime .got-result,#inline-leave-manager .ilm-secondary,#mesai-center .secondary{background:#112d3b!important;color:#00e5ff!important;border-color:#176078!important}
#income-expense-overlay .ie-income{color:#54e6a4!important}
#income-expense-overlay .ie-expense{color:#ff7895!important}
#root main[class*="_page_"] [class*="_sectionHeading_"],#root main[class*="_page_"] [class*="_total_"],#root .mt-salary-period-divider,#root .mt-meal-total-divider{border-color:#00cfe8!important}
#root main[class*="_page_"] [class*="_editRow_"],#root main[class*="_page_"] [class*="_attendance_"],#root main[class*="_page_"] [class*="_footer_"]{border-color:#29415c!important}
#mesai-ai-panel{background:#0e1728!important;color:#e8f4ff!important;border:1px solid #29415c!important}
#mesai-ai-head{background:#10243b!important}
#mesai-ai-input{background:#0a1424!important;color:#edf7ff!important;border:1px solid #35506c!important}
#mesai-ai-launcher{box-shadow:0 0 20px #00d9ff55!important}
#root button:focus-visible,#income-expense-overlay button:focus-visible,#overtime-page-overlay button:focus-visible,#leave-page-overlay button:focus-visible{outline:2px solid #00e5ff!important;outline-offset:3px}
@media(max-width:600px){#root main[class*="_page_"] [class*="_summary_"],#root main[class*="_page_"] [class*="_calendarSection_"],#root main[class*="_page_"] [class*="_editCard_"]{background:#0e1728!important}}
#root [class*="_authPage_"]{background:#080d19!important;color:#e8f4ff!important}
#root [class*="_authCard_"]{background:linear-gradient(145deg,#101c30,#0d1728)!important;color:#e8f4ff!important;border:1px solid #00d9ff75!important;box-shadow:0 0 28px #00d9ff18,0 16px 40px #0008!important}
#root [class*="_authCard_"] h1,#root [class*="_authCard_"] p{color:#e8f4ff!important}
#root [class*="_authCard_"] [class*="_eyebrow_"]{color:#00e5ff!important}
#root [class*="_authCard_"] [class*="_tabs_"]{background:#0a1424!important;border:1px solid #29415c!important}
#root [class*="_authCard_"] [class*="_tabs_"] button{color:#9aadc2!important}
#root [class*="_authCard_"] [class*="_tabs_"] button[aria-selected="true"],#root [class*="_authCard_"] [class*="_tabs_"] button[class*="_active_"]{background:#143349!important;color:#00e5ff!important}
#root [class*="_authCard_"] input{background:#0a1424!important;color:#edf7ff!important;border:1px solid #35506c!important}
#root [class*="_authCard_"] button[type="submit"]{background:linear-gradient(110deg,#00c9e8,#00a8ff)!important;color:#06111e!important;border:1px solid #00e5ff!important;box-shadow:0 0 16px #00d9ff30!important}
#root [class*="_authCard_"] a{color:#00e5ff!important}
`;document.head.appendChild(s)})();

;(()=>{if(document.getElementById("mt-neon-layout-redesign-v2"))return;const s=document.createElement("style");s.id="mt-neon-layout-redesign-v2";s.textContent="\n:root{color-scheme:dark;--n-bg:#070b16;--n-panel:#101a2d;--n-line:#294665;--n-cyan:#00e5ff;--n-text:#eaf6ff;--n-muted:#91a9c6}\nhtml,body,#root{min-height:100%;background:radial-gradient(ellipse at 50% -15%,#18395f 0,#0a1223 45%,#070b16 82%)!important;color:var(--n-text)!important}\n#root main[class*=\"_page_\"]{width:min(100% - 24px,1040px)!important;max-width:1040px!important;margin:18px auto 40px!important;padding:22px!important;gap:18px!important;background:linear-gradient(145deg,#0c1527ed,#080e1bea)!important;border:1px solid #1c3454!important;border-radius:26px!important;box-shadow:0 24px 80px #0008,inset 0 1px #ffffff0b!important;color:var(--n-text)!important}\n#root main[class*=\"_page_\"] [class*=\"_header_\"]{padding:4px 4px 18px!important;border-bottom:1px solid #1b3655!important}\n#root main[class*=\"_page_\"] [class*=\"_header_\"] h1{font-size:clamp(25px,4vw,34px)!important;font-weight:850!important;letter-spacing:-1px!important;color:#f4fbff!important;text-shadow:0 0 22px #00d9ff55}\n#root main[class*=\"_page_\"] [class*=\"_todayCard_\"]{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;align-items:center!important;gap:16px!important;padding:23px!important;background:linear-gradient(112deg,#123052,#10213a 58%,#102c48)!important;border:1px solid #23618a!important;border-radius:20px!important;box-shadow:inset 0 1px #ffffff12,0 10px 30px #0005!important;overflow:hidden!important}\n#root main[class*=\"_page_\"] [class*=\"_todayCard_\"] *:not(button):not(button *){color:var(--n-text)!important}\n#root main[class*=\"_page_\"] [class*=\"_todayFooter_\"]{grid-column:1/-1;border-top:1px solid #ffffff20!important;padding-top:13px!important}\n#root main[class*=\"_page_\"] [class*=\"_shiftIcon_\"]{background:#00e5ff18!important;color:var(--n-cyan)!important;border:1px solid #00e5ff66!important}\n#root main[class*=\"_page_\"] [class*=\"_tabs_\"]{display:flex!important;flex-wrap:wrap!important;gap:8px!important;padding:7px!important;background:#0b1425!important;border:1px solid #1b3453!important;border-radius:15px!important}\n#root main[class*=\"_page_\"] [class*=\"_tabs_\"] button{flex:1 1 130px!important;min-height:46px!important;padding:10px 14px!important;background:transparent!important;color:#9eb4d0!important;border:1px solid transparent!important;border-radius:10px!important;font-size:13px!important;font-weight:750!important}\n#root main[class*=\"_page_\"] [class*=\"_tabs_\"] [class*=\"_activeTab_\"]{background:linear-gradient(120deg,#063b55,#102e60)!important;color:#eaffff!important;border-color:#00cfee88!important;box-shadow:inset 0 0 18px #00d9ff22,0 0 16px #00d9ff22!important}\n#root main[class*=\"_page_\"] [class*=\"_summary_\"],#root main[class*=\"_page_\"] [class*=\"_calendarSection_\"],#root main[class*=\"_page_\"] [class*=\"_editCard_\"]{min-width:0!important;width:100%!important;box-sizing:border-box!important;padding:21px!important;background:linear-gradient(150deg,#111e33,#0c1628)!important;border:1px solid #203a5d!important;border-radius:19px!important;box-shadow:0 12px 28px #0005,inset 0 1px #ffffff0b!important;color:var(--n-text)!important}\n#root main[class*=\"_page_\"] [class*=\"_sectionHeading_\"]{padding-bottom:15px!important;margin-bottom:17px!important;border-bottom:1px solid #284363!important}\n#root main[class*=\"_page_\"] [class*=\"_sectionHeading_\"] h2{font-size:clamp(17px,2.4vw,21px)!important;font-weight:800!important;color:#effaff!important}\n#root main[class*=\"_page_\"] [class*=\"_eyebrow_\"]{color:#78a4c9!important;letter-spacing:1.2px!important;font-weight:750!important}\n#root main[class*=\"_page_\"] [class*=\"_period_\"],#root main[class*=\"_page_\"] [class*=\"_selectedPill_\"]{background:#071324!important;color:#bcecff!important;border:1px solid #244b70!important;border-radius:10px!important}\n#root main[class*=\"_page_\"] [class*=\"_statsGrid_\"]{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:11px!important;border:0!important}\n#root main[class*=\"_page_\"] [class*=\"_stat_\"]{display:flex!important;flex-direction:column!important;justify-content:space-between!important;align-items:flex-start!important;min-width:0!important;min-height:112px!important;padding:15px!important;background:linear-gradient(145deg,#172945,#101c30)!important;border:1px solid #29486b!important;border-radius:14px!important;box-shadow:inset 0 1px #ffffff0b!important;overflow:hidden!important;text-align:left!important}\n#root main[class*=\"_page_\"] [class*=\"_stat_\"] span{color:#8eabc9!important;font-size:11px!important;font-weight:700!important}\n#root main[class*=\"_page_\"] [class*=\"_stat_\"] strong{color:#f0fbff!important;font-size:clamp(19px,2.5vw,27px)!important;font-weight:850!important;text-shadow:0 0 14px #00d9ff44;overflow-wrap:anywhere!important}\n#root main[class*=\"_page_\"] [class*=\"_total_\"]{border-top:1px solid #29486b!important;padding-top:16px!important;margin-top:16px!important}\n#root main[class*=\"_page_\"] [class*=\"_total_\"] strong{color:var(--n-cyan)!important;text-shadow:0 0 15px #00e5ff55}\n#root main[class*=\"_page_\"] [class*=\"_dayCell_\"]{min-width:0!important;border:1px solid #203b5c!important;border-radius:10px!important;background:#101e33!important;color:#d8eaff!important;box-shadow:inset 0 1px #ffffff0b!important}\n#root main[class*=\"_page_\"] [class*=\"_monthNav_\"] button{background:#132743!important;border:1px solid #2b4d70!important;color:#b9eaff!important;border-radius:10px!important}\n#root main[class*=\"_page_\"] [class*=\"_editRow_\"],#root main[class*=\"_page_\"] [class*=\"_attendance_\"]{border-bottom:1px solid #243b59!important}\n#root main[class*=\"_page_\"] [class*=\"_fields_\"] label{color:#9db7d2!important}\n#root main[class*=\"_page_\"] input,#root main[class*=\"_page_\"] select,#root main[class*=\"_page_\"] textarea{background:#091426!important;color:#eaf6ff!important;border:1px solid #2a486b!important;border-radius:10px!important;min-height:43px!important}\n#root main[class*=\"_page_\"] [class*=\"_primaryButton_\"],#root main[class*=\"_page_\"] [class*=\"_attendButton_\"]{background:linear-gradient(110deg,#007eaa,#235ee8)!important;color:#fff!important;border:1px solid #20cfff!important;box-shadow:0 0 18px #00cfff35!important;font-weight:800!important}\n#income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{background:#080e1b!important;color:var(--n-text)!important}\n#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{background:linear-gradient(100deg,#073d59,#123b77)!important;color:#fff!important;border-bottom:1px solid #00d9ff66!important}\n#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel{background:#101d32!important;color:var(--n-text)!important;border:1px solid #274362!important;border-radius:15px!important}\n#income-expense-overlay input,#income-expense-overlay select,#inline-leave-manager input,#inline-leave-manager select,#inline-leave-manager textarea,#gross-overtime input,#gross-overtime select{background:#091426!important;color:#eaf6ff!important;border:1px solid #2a486b!important}\n#mesai-ai-launcher{background:linear-gradient(145deg,#007eaa,#2459e8)!important;border:1px solid #37dcff!important;box-shadow:0 0 24px #00d9ff66!important}\n#mesai-ai-panel{background:#0d192b!important;color:#eaf6ff!important;border:1px solid #2b5278!important}\n#mesai-ai-head{background:linear-gradient(100deg,#073d59,#123b77)!important}\n@media(max-width:700px){\n#root main[class*=\"_page_\"]{width:calc(100% - 14px)!important;margin:7px auto 24px!important;padding:13px!important;gap:13px!important;border-radius:19px!important}\n#root main[class*=\"_page_\"] [class*=\"_todayCard_\"]{grid-template-columns:minmax(0,1fr)!important;padding:17px!important;border-radius:15px!important}\n#root main[class*=\"_page_\"] [class*=\"_todayFooter_\"]{grid-column:1}\n#root main[class*=\"_page_\"] [class*=\"_tabs_\"]{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:5px!important;padding:5px!important}\n#root main[class*=\"_page_\"] [class*=\"_tabs_\"] button{min-width:0!important;flex:auto!important;padding:9px 4px!important;font-size:11px!important;min-height:44px!important}\n#root main[class*=\"_page_\"] [class*=\"_summary_\"],#root main[class*=\"_page_\"] [class*=\"_calendarSection_\"],#root main[class*=\"_page_\"] [class*=\"_editCard_\"]{padding:14px!important;border-radius:15px!important}\n#root main[class*=\"_page_\"] [class*=\"_statsGrid_\"]{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}\n#root main[class*=\"_page_\"] [class*=\"_stat_\"]{min-height:91px!important;padding:12px!important;border-radius:12px!important}\n#root main[class*=\"_page_\"] [class*=\"_stat_\"] strong{font-size:clamp(18px,5vw,23px)!important}\n#root main[class*=\"_page_\"] [class*=\"_sectionHeading_\"]{gap:8px!important;flex-wrap:wrap!important}\n#root main[class*=\"_page_\"] [class*=\"_calendarGrid_\"]{gap:4px!important}\n#root main[class*=\"_page_\"] [class*=\"_dayCell_\"]{border-radius:7px!important;min-height:34px!important}\n}\n";document.head.appendChild(s)})();


/* MODERN MAVİ — 0da3838 test tasarımının canlı sürüme güvenli aktarımı */
(()=>{const s=document.createElement("style");s.id="mt-modern-blue-theme";s.textContent=String.raw`
:root{--background:#f5f9ff;--foreground:#172b45;--surface:#edf4fc;--surface-foreground:#243b56;--sidebar:#0b4f94;--sidebar-foreground:#fff;--card:#fff;--card-foreground:#172b45;--popup:#fff;--popup-foreground:#172b45;--primary:#1769c2;--primary-foreground:#fff;--secondary:#e8f1fc;--secondary-foreground:#204a78;--accent:#dcecff;--accent-foreground:#1559a5;--muted:#edf3fa;--muted-foreground:#647891;--success:#18865a;--error:#c43d4b;--warning:#bd7a13;--info:#1769c2;--border:#dce7f3;--font-family-base:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--font-family-display:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--font-family-heading:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif;--shadow:0 2px 8px rgba(23,72,125,.055);--shadow-md:0 8px 24px rgba(23,72,125,.09);--shadow-lg:0 16px 38px rgba(23,72,125,.13);--shadow-focus:0 0 0 3px rgba(23,105,194,.18);--radius:12px;--radius-md:16px;--radius-lg:20px}
html,body{min-height:100%;background:#f5f9ff!important;color:#172b45!important}
body{font-family:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",sans-serif!important}
#root{min-height:100vh;background:linear-gradient(180deg,#f7faff 0%,#f1f6fd 100%)}
#root [class*="_page_"]{width:min(100%,1000px)!important;max-width:1000px!important;padding:26px 22px 54px!important;gap:18px!important}
#root [class*="_header_"]{padding:2px 2px 8px}
#root [class*="_header_"] h1{font-family:var(--font-family-base)!important;font-size:clamp(25px,3vw,32px)!important;font-weight:750!important;letter-spacing:-.8px!important;color:#153b65!important}
#root [class*="_eyebrow_"]{color:#63809f!important;letter-spacing:1.2px!important;font-weight:750!important}
#root [class*="_avatar_"]{background:#e1efff!important;color:#1769c2!important;border:1px solid #c7def8}
#root [class*="_todayCard_"]{background:linear-gradient(125deg,#0b4f94 0%,#176fc7 58%,#328fe0 100%)!important;color:#fff!important;border:1px solid #1769c2!important;border-radius:20px!important;padding:22px!important;box-shadow:0 12px 28px rgba(20,91,160,.2)!important}
#root [class*="_todayCard_"] [class*="_cardTop_"]{color:#dcecff!important}
#root [class*="_todayCard_"] [class*="_todayShift_"]{font-family:var(--font-family-base)!important;font-weight:750!important;letter-spacing:-1px}
#root [class*="_todayCard_"] [class*="_attendButton_"]{background:#fff!important;color:#14599e!important;border-radius:10px!important;box-shadow:0 2px 8px #073d7333}
#root [class*="_summary_"],#root [class*="_calendarSection_"],#root [class*="_editCard_"]{background:#fff!important;border:1px solid #e0eaf5!important;border-radius:17px!important;box-shadow:0 3px 14px rgba(23,72,125,.055)!important;padding:19px!important}
#root [class*="_sectionHeading_"]{margin-bottom:17px!important}
#root [class*="_sectionHeading_"] h2{font-family:var(--font-family-base)!important;font-size:20px!important;font-weight:720!important;letter-spacing:-.35px;color:#1a385a!important}
#root [class*="_tabs_"]{background:#eaf2fc!important;border:1px solid #deebf9!important;border-radius:13px!important;padding:5px!important;gap:5px!important}
#root [class*="_tabs_"] button{color:#55708e!important;font-weight:650!important}
#root [class*="_tabs_"] [class*="_activeTab_"]{background:#fff!important;color:#145fae!important;box-shadow:0 2px 7px rgba(27,83,142,.12)!important}
#root [class*="_statsGrid_"]{gap:10px!important}
#root [class*="_stat_"]{background:#f1f6fd!important;border:1px solid #e5eef9!important;border-radius:12px!important;padding:14px!important}
#root [class*="_stat_"] span{color:#637c99!important;font-size:11px!important;font-weight:600}
#root [class*="_stat_"] strong{color:#173e68!important;font-family:var(--font-family-base)!important;font-size:21px!important;font-weight:750!important;letter-spacing:-.5px!important}
#root [class*="_total_"]{border-top:1px solid #e4edf7!important}
#root [class*="_total_"] strong{color:#1769c2!important;font-family:var(--font-family-base)!important;font-weight:750!important}
#root [class*="_monthNav_"] button{background:#f4f8fd!important;border:1px solid #dce8f5!important;color:#245784!important;border-radius:9px!important}
#root [class*="_dayCell_"]{border-radius:10px!important;border-color:#e7eef7!important}
#root [class*="_dayCell_"][class*="_day_"]{background:#e5f1ff!important;color:#15589e!important}
#root [class*="_dayCell_"][class*="_night_"]{background:#e8eefa!important;color:#344f7c!important}
#root [class*="_dayCell_"][class*="_selected_"]{outline:2px solid #1769c2!important;outline-offset:1px}
#root [class*="_editRow_"]{border-bottom-color:#e8eff7!important}
#root [class*="_fields_"] input,#root [class*="_fields_"] select,#root [class*="_fields_"] textarea{background:#fbfdff!important;border:1px solid #d7e4f2!important;border-radius:10px!important;color:#193653!important}
#root [class*="_fields_"] input:focus,#root [class*="_fields_"] select:focus,#root [class*="_fields_"] textarea:focus{border-color:#69a5e2!important;box-shadow:0 0 0 3px rgba(23,105,194,.12)!important;outline:0!important}
#root [class*="_primaryButton_"],#root [class*="_choiceActive_"]{background:#1769c2!important;color:#fff!important;border-color:#1769c2!important;border-radius:10px!important}
#root [class*="_dangerButton_"],#root [class*="_exportButtons_"] button,#root [class*="_uploadButton_"]{background:#f5f9ff!important;color:#355a80!important;border:1px solid #dce8f5!important;border-radius:10px!important}
#root [class*="_authPage_"]{background:linear-gradient(145deg,#eaf3ff,#f8fbff)!important}
#root [class*="_authCard_"]{border:1px solid #dfebf8!important;border-radius:20px!important;box-shadow:0 14px 36px rgba(23,72,125,.1)!important}
#root input[type="checkbox"],#root input[type="radio"]{accent-color:#1769c2}
#root button{transition:background-color .16s ease,border-color .16s ease,box-shadow .16s ease,transform .16s ease}
#root button:focus-visible{outline:3px solid #8dbce9!important;outline-offset:2px}
@media(min-width:900px){#root [class*="_page_"]{padding:32px 30px 64px!important;gap:20px!important}#root [class*="_statsGrid_"]{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
@media(max-width:600px){#root [class*="_page_"]{padding:17px 12px 42px!important;gap:13px!important}#root [class*="_todayCard_"]{padding:17px!important;border-radius:16px!important}#root [class*="_summary_"],#root [class*="_calendarSection_"],#root [class*="_editCard_"]{padding:14px!important;border-radius:14px!important}#root [class*="_sectionHeading_"] h2{font-size:18px!important}#root [class*="_stat_"]{padding:11px!important}#root [class*="_stat_"] strong{font-size:18px!important}}
`;document.head.appendChild(s)})();


/* MODERN MAVİ — yardımcı panellerde tema bütünlüğü */
(()=>{const s=document.createElement("style");s.id="mt-modern-blue-panels";s.textContent=String.raw`
#mesai-ai-launcher{background:#1769c2!important;box-shadow:0 6px 22px rgba(23,105,194,.28)!important}
#mesai-ai-launcher:hover{background:#1259a7!important}
#mesai-ai-launcher:focus-visible{outline-color:#8dbce9!important}
#mesai-ai-panel{border-color:#dce7f3!important;box-shadow:0 16px 44px rgba(23,72,125,.2)!important}
#mesai-ai-head{background:linear-gradient(110deg,#0b4f94,#176fc7)!important}
#mesai-ai-shortcuts{background:#f7faff!important;border-bottom-color:#e1ebf7!important}
#mesai-ai-shortcuts button{border-color:#cbdcf0!important;background:#edf5ff!important;color:#185b9e!important}
#mesai-ai-messages{background:#f3f8ff!important}
.mesai-ai-msg.user{background:#dcecff!important;color:#164d82!important}
.mesai-ai-msg.bot{border-color:#e0eaf5!important}
#mesai-ai-input:focus{border-color:#1769c2!important;box-shadow:0 0 0 3px rgba(23,105,194,.13)!important}
#mesai-ai-send{background:#1769c2!important}
#mesai-ai-send:hover:not(:disabled){background:#1259a7!important}
#income-expense-overlay{background:#f5f9ff!important;color:#172b45!important}
#income-expense-overlay .ie-head{background:linear-gradient(110deg,#0b4f94,#176fc7)!important;box-shadow:0 3px 14px rgba(23,72,125,.16)!important}
#income-expense-overlay .ie-card{border-color:#e0eaf5!important;border-radius:16px!important;box-shadow:0 3px 14px rgba(23,72,125,.045)!important}
#income-expense-overlay label{color:#526b87!important}
#income-expense-overlay input,#income-expense-overlay select{border-color:#d5e3f2!important;background:#fbfdff!important;color:#193653!important;border-radius:10px!important}
#income-expense-overlay input:focus,#income-expense-overlay select:focus{outline:0!important;border-color:#69a5e2!important;box-shadow:0 0 0 3px rgba(23,105,194,.12)!important}
#income-expense-overlay .ie-primary{background:#1769c2!important;border-radius:10px!important}
#income-expense-overlay .ie-primary:hover{background:#1259a7!important}
#income-expense-overlay .ie-secondary{background:#edf4fc!important;color:#245784!important;border-color:#dce8f5!important}
#income-expense-overlay .ie-table th{background:#eaf2fc!important;color:#355b83!important;border-bottom-color:#bfd5ed!important}
#income-expense-overlay .ie-table td{border-bottom-color:#e4edf7!important;color:#243b56!important}
#income-expense-overlay .ie-table tr{border-color:#dce7f3!important}
#income-expense-overlay .ie-table .ie-kind{background:#e8f3ff!important;color:#15589e!important}
#income-expense-overlay .ie-table .ie-kind.expense{background:#fff0f0!important;color:#a53b3b!important}
#income-expense-overlay .ie-message{background:#eaf3ff!important;color:#1b5795!important}
@media(max-width:600px){#income-expense-overlay .ie-card{border-radius:13px!important}#income-expense-overlay .ie-table tr{border-color:#dce7f3!important}}
`;document.head.appendChild(s)})();


/* YEMEK HAKEDİŞİ — yalnızca toplam tutarın hemen altında ayraç */
(()=>{const s=document.createElement("style");s.id="mt-meal-total-bottom-divider";s.textContent=String.raw`
#root [class*="_total_14irx_1"]{border-bottom:1px solid #dce7f3!important;padding-bottom:12px!important}
`;document.head.appendChild(s)})();



/* FINAL BLUE-WHITE OVERRIDE — valid JS, last stylesheet in cascade */
(()=>{if(document.getElementById("mt-final-blue-white"))return;const s=document.createElement("style");s.id="mt-final-blue-white";s.textContent="\n:root{color-scheme:light!important;--mt-ink:#17324f!important;--mt-muted:#607995!important;--mt-line:#dce7f3!important;--mt-soft:#f1f6fd!important;--mt-brand:#1769c2!important;--mt-brand-soft:#e8f2ff!important;--background:#f5f9ff!important;--foreground:#172b45!important;--primary:#1769c2!important;--primary-foreground:#fff!important;--card:#fff!important;--card-foreground:#172b45!important;--border:#dce7f3!important}\nhtml,body,#root{background:#f5f9ff!important;color:#172b45!important;min-height:100%;color-scheme:light!important}\n#root [class*=\"_page_\"]{background:transparent!important;color:#172b45!important;width:min(100%,1000px)!important;max-width:1000px!important;margin-left:auto!important;margin-right:auto!important;padding:24px 18px 48px!important;gap:18px!important}\n#root [class*=\"_page_\"] [class*=\"_header_\"] h1{color:#153b65!important}\n#root [class*=\"_todayCard_\"]{background:linear-gradient(125deg,#0b4f94,#176fc7 60%,#328fe0)!important;color:#fff!important;border:1px solid #1769c2!important;border-radius:18px!important;box-shadow:0 8px 24px rgba(20,91,160,.16)!important}\n#root [class*=\"_todayCard_\"] *:not(button){color:#fff!important}\n#root [class*=\"_todayCard_\"] button{background:#fff!important;color:#14599e!important;border:1px solid #fff!important}\n#root [class*=\"_summary_\"],#root [class*=\"_calendarSection_\"],#root [class*=\"_editCard_\"],#root [class*=\"_authCard_\"]{background:#fff!important;color:#17324f!important;border:1px solid #e0eaf5!important;border-radius:16px!important;box-shadow:0 3px 14px rgba(23,72,125,.055)!important}\n#root [class*=\"_summary_\"] *,#root [class*=\"_calendarSection_\"] *,#root [class*=\"_editCard_\"] *,#root [class*=\"_authCard_\"] *{text-shadow:none!important}\n#root [class*=\"_sectionHeading_\"] h2{color:#1a385a!important}\n#root [class*=\"_eyebrow_\"]{color:#63809f!important}\n#root [class*=\"_tabs_\"]{background:#eaf2fc!important;border:1px solid #deebf9!important;border-radius:12px!important}\n#root [class*=\"_tabs_\"] button{background:transparent!important;color:#55708e!important;border-color:transparent!important}\n#root [class*=\"_tabs_\"] [class*=\"_activeTab_\"]{background:#fff!important;color:#145fae!important;border-color:#d8e7f7!important;box-shadow:0 2px 7px rgba(27,83,142,.12)!important}\n#root [class*=\"_stat_\"]{background:#f1f6fd!important;color:#173e68!important;border:1px solid #e5eef9!important;box-shadow:none!important}\n#root [class*=\"_stat_\"] span{color:#637c99!important}\n#root [class*=\"_stat_\"] strong{color:#173e68!important}\n#root [class*=\"_total_14irx_1\"]{background:transparent!important;color:#17324f!important;border-top:1px solid #e4edf7!important;border-bottom:1px solid #dce7f3!important;padding-bottom:12px!important}\n#root [class*=\"_total_14irx_1\"] strong{color:#1769c2!important}\n#root [class*=\"_dayCell_\"]{background:#fff!important;color:#294663!important;border:1px solid #e3ecf6!important;box-shadow:none!important}\n#root [class*=\"_dayCell_\"][class*=\"_day_\"]{background:#e5f1ff!important;color:#15589e!important}\n#root [class*=\"_dayCell_\"][class*=\"_night_\"]{background:#e8eefa!important;color:#344f7c!important}\n#root [class*=\"_dayCell_\"][class*=\"_selected_\"]{outline:2px solid #1769c2!important}\n#root [class*=\"_monthNav_\"] button{background:#f4f8fd!important;border:1px solid #dce8f5!important;color:#245784!important}\n#root input:not([type=checkbox]):not([type=radio]),#root select,#root textarea{background:#fbfdff!important;color:#193653!important;border:1px solid #d7e4f2!important}\n#root button[class*=\"_primaryButton_\"],#root button[class*=\"_attendButton_\"],#root [class*=\"_choiceActive_\"]{background:#1769c2!important;color:#fff!important;border-color:#1769c2!important}\n#root [class*=\"_authPage_\"]{background:linear-gradient(145deg,#eaf3ff,#f8fbff)!important;color:#17324f!important}\n#root [class*=\"_authCard_\"]{background:#fff!important;color:#17324f!important;border:1px solid #dfebf8!important;box-shadow:0 14px 36px rgba(23,72,125,.1)!important}\n#root [class*=\"_authCard_\"] h1,#root [class*=\"_authCard_\"] p{color:#17324f!important}\n#root [class*=\"_authCard_\"] a{color:#1769c2!important}\n#root input[type=checkbox],#root input[type=radio]{accent-color:#1769c2!important}\n#income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{background:#f5f9ff!important;color:#172b45!important}\n#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{background:linear-gradient(110deg,#0b4f94,#176fc7)!important;color:#fff!important}\n#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel{background:#fff!important;color:#17324f!important;border:1px solid #e0eaf5!important}\n#income-expense-overlay label,#inline-leave-manager label{color:#526b87!important}\n#income-expense-overlay input,#income-expense-overlay select,#inline-leave-manager input,#inline-leave-manager select,#inline-leave-manager textarea,#gross-overtime input,#gross-overtime select,#mesai-center input,#mesai-center select,#mesai-center textarea,#mt-shift-panel input,#mt-shift-panel select{background:#fbfdff!important;color:#193653!important;border:1px solid #d5e3f2!important}\n#income-expense-overlay .ie-primary,#mesai-center .primary,#mt-shift-save{background:#1769c2!important;color:#fff!important;border-color:#1769c2!important}\n#income-expense-overlay .ie-secondary,#mesai-center .secondary{background:#edf4fc!important;color:#245784!important;border-color:#dce8f5!important}\n#income-expense-overlay .ie-table th{background:#eaf2fc!important;color:#355b83!important}\n#income-expense-overlay .ie-table td{background:#fff!important;color:#243b56!important}\n#income-expense-overlay .ie-table .ie-kind{background:#e8f3ff!important;color:#15589e!important}\n#income-expense-overlay .ie-table .ie-kind.expense{background:#fff0f0!important;color:#a53b3b!important}\n#mesai-ai-launcher{background:#1769c2!important;border-color:#1769c2!important}\n#mesai-ai-panel{background:#fff!important;color:#17324f!important;border-color:#dce7f3!important}\n#mesai-ai-head{background:linear-gradient(110deg,#0b4f94,#176fc7)!important;color:#fff!important}\n#mesai-ai-shortcuts{background:#f7faff!important}\n#mesai-ai-shortcuts button{background:#edf5ff!important;color:#185b9e!important;border-color:#cbdcf0!important}\n#mesai-ai-messages{background:#f3f8ff!important}\n.mesai-ai-msg.user{background:#dcecff!important;color:#164d82!important}\n.mesai-ai-msg.bot{background:#fff!important;color:#17324f!important;border-color:#e0eaf5!important}\n#mesai-ai-input{background:#fff!important;color:#193653!important;border-color:#d5e3f2!important}\n#mesai-ai-send{background:#1769c2!important;color:#fff!important}\n@media(max-width:600px){#root [class*=\"_page_\"]{padding:16px 12px 38px!important;gap:13px!important}#root [class*=\"_summary_\"],#root [class*=\"_calendarSection_\"],#root [class*=\"_editCard_\"]{padding:14px!important}#root [class*=\"_todayCard_\"]{padding:16px!important;border-radius:16px!important}}\n";document.head.appendChild(s)})();


/* KUTU DÜZENİ — ana bölümler ve satırlar ayrı kartlar */
(()=>{if(document.getElementById("mt-box-layout-only"))return;const s=document.createElement("style");s.id="mt-box-layout-only";s.textContent=`
#root [class*="_summary_"],#root [class*="_calendarSection_"],#root [class*="_editCard_"]{background:#fff!important;border:1px solid #d6e4f3!important;border-radius:16px!important;padding:17px!important;box-shadow:0 3px 12px rgba(23,72,125,.07)!important}
#root [class*="_statsGrid_"]{gap:11px!important}
#root [class*="_stat_"]{background:#f4f8fe!important;border:1px solid #dce8f6!important;border-radius:12px!important;padding:13px!important;box-shadow:0 2px 6px rgba(23,72,125,.04)!important}
#root [class*="_editRow_"],#root [class*="_attendance_"]{background:#fff!important;border:1px solid #dce7f3!important;border-radius:12px!important;padding:12px!important;margin:0 0 9px!important;box-shadow:0 2px 7px rgba(23,72,125,.045)!important}
#root [class*="_dayCell_"]{border:1px solid #dce7f3!important;border-radius:9px!important;box-shadow:0 1px 3px rgba(23,72,125,.04)!important}
#income-expense-overlay .ie-card,#overtime-page-overlay .op-card,#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel{border:1px solid #d6e4f3!important;border-radius:14px!important;box-shadow:0 3px 12px rgba(23,72,125,.07)!important}
@media(max-width:600px){#root [class*="_summary_"],#root [class*="_calendarSection_"],#root [class*="_editCard_"]{padding:13px!important;border-radius:14px!important}#root [class*="_editRow_"],#root [class*="_attendance_"]{padding:10px!important}}
`;document.head.appendChild(s)})();


/* MODERN MAVİ-BEYAZ KART TEMASI — yalnızca görsel katman */
(()=>{if(document.getElementById("mt-modern-blue-white-cards"))return;const s=document.createElement("style");s.id="mt-modern-blue-white-cards";s.textContent=`
:root{--mt-ink:#172b45!important;--mt-muted:#61748b!important;--mt-line:#d8e5f5!important;--mt-soft:#f3f7fd!important;--mt-brand:#1769c2!important;--mt-brand-soft:#eaf3ff!important;--mt-danger:#b42332!important}
html,body,#root{background:#f4f8fe!important;color:#172b45!important}
#root main[class*="_page_"]{width:min(100%,1000px)!important;max-width:1000px!important;gap:17px!important;padding:22px 16px 34px!important;color:#172b45!important}
#root main[class*="_page_"] [class*="_header_"] h1{color:#173b67!important;font-weight:800!important;letter-spacing:-.55px!important}
#root main[class*="_page_"] [class*="_todayCard_"]{background:#fff!important;border:1px solid #d5e4f6!important;border-radius:16px!important;box-shadow:0 3px 12px rgba(31,83,145,.07)!important;color:#172b45!important}
#root main[class*="_page_"] [class*="_todayCard_"] *:not(button):not(button *){color:#172b45!important}
#root main[class*="_page_"] [class*="_summary_"],#root main[class*="_page_"] [class*="_calendarSection_"],#root main[class*="_page_"] [class*="_editCard_"]{background:#fff!important;border:1px solid #d5e4f6!important;border-radius:16px!important;padding:18px!important;box-shadow:0 3px 12px rgba(31,83,145,.065)!important}
#root main[class*="_page_"] [class*="_sectionHeading_"]{border-bottom:1px solid #e0eaf7!important}
#root main[class*="_page_"] [class*="_sectionHeading_"] h2{color:#1a4779!important}
#root main[class*="_page_"] [class*="_statsGrid_"]{gap:10px!important}
#root main[class*="_page_"] [class*="_stat_"]{background:#f5f9ff!important;border:1px solid #dce8f7!important;border-radius:12px!important;box-shadow:none!important}
#root main[class*="_page_"] [class*="_stat_"] span{color:#60758f!important}
#root main[class*="_page_"] [class*="_stat_"] strong{color:#173b67!important}
#root main[class*="_page_"] [class*="_total_"]{border-top:1px solid #dbe7f6!important}
#root main[class*="_page_"] [class*="_total_"] strong{color:#1769c2!important}
#root main[class*="_page_"] [class*="_tabs_"]{background:#eaf2fc!important;border:1px solid #d7e5f6!important;border-radius:13px!important}
#root main[class*="_page_"] [class*="_tabs_"] button{color:#4d6684!important}
#root main[class*="_page_"] [class*="_tabs_"] [class*="_activeTab_"]{background:#fff!important;color:#1769c2!important;border-color:#bcd4f2!important;box-shadow:0 2px 5px rgba(31,83,145,.08)!important}
#root main[class*="_page_"] [class*="_editRow_"],#root main[class*="_page_"] [class*="_attendance_"]{background:#fff!important;border:1px solid #dce8f6!important;border-radius:12px!important;padding:12px!important;margin:0 0 9px!important}
#root main[class*="_page_"] [class*="_dayCell_"]{border:1px solid #dce8f6!important;border-radius:9px!important;box-shadow:none!important}
#root main[class*="_page_"] [class*="_monthNav_"] button{background:#edf4fd!important;color:#1769c2!important;border:1px solid #d6e5f7!important}
#root main[class*="_page_"] [class*="_fields_"] label{color:#536b87!important}
#root main[class*="_page_"] input,#root main[class*="_page_"] select,#root main[class*="_page_"] textarea{border-color:#cbdcf0!important;color:#172b45!important;background:#fff!important}
#root main[class*="_page_"] button:focus-visible,#income-expense-overlay button:focus-visible,#overtime-page-overlay button:focus-visible,#leave-page-overlay button:focus-visible{outline:3px solid #9fc5f2!important;outline-offset:2px!important}
#root main[class*="_page_"] [class*="_primaryButton_"],#root main[class*="_page_"] [class*="_attendButton_"],#income-expense-overlay .ie-primary,#inline-leave-manager .ilm-primary,#mesai-center .primary,#mt-shift-save,#overtime-page-open,#income-expense-open,#leave-page-open,#mesai-center-launcher{background:#1769c2!important;border-color:#1769c2!important;color:#fff!important}
#income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{background:#f4f8fe!important;color:#172b45!important}
#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{background:#174b80!important;color:#fff!important}
#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel{background:#fff!important;border:1px solid #d5e4f6!important;border-radius:14px!important;box-shadow:0 3px 12px rgba(31,83,145,.065)!important;color:#172b45!important}
#income-expense-overlay .ie-stat,#gross-overtime .got-result,#inline-leave-manager .ilm-secondary,#mesai-center .secondary{background:#edf5ff!important;color:#174b80!important;border-color:#d5e5f8!important}
#income-expense-overlay .ie-row{border-bottom:1px solid #e0eaf6!important}
#income-expense-overlay table,#overtime-page-overlay table,#leave-page-overlay table{border-collapse:separate!important;border-spacing:0!important;overflow:hidden!important;border:1px solid #dce8f6!important;border-radius:10px!important;background:#fff!important}
#income-expense-overlay th,#income-expense-overlay td,#overtime-page-overlay th,#overtime-page-overlay td,#leave-page-overlay th,#leave-page-overlay td{border-bottom:1px solid #e2ebf7!important}
#mesai-ai-head{background:#174b80!important}
#root .mt-salary-period-divider{border-top:2px solid #b9d1ed!important}
#root .mt-meal-total-divider{border-bottom:2px solid #b9d1ed!important}
@media(min-width:900px){#root main[class*="_page_"]{width:min(100%,1000px)!important;padding:26px 18px 40px!important}}
@media(max-width:600px){
#root main[class*="_page_"]{width:100%!important;gap:13px!important;padding:13px 10px 22px!important}
#root main[class*="_page_"] [class*="_summary_"],#root main[class*="_page_"] [class*="_calendarSection_"],#root main[class*="_page_"] [class*="_editCard_"]{padding:13px!important;border-radius:13px!important}
#root main[class*="_page_"] [class*="_stat_"]{padding:10px!important}
#root main[class*="_page_"] [class*="_editRow_"],#root main[class*="_page_"] [class*="_attendance_"]{padding:10px!important}
#income-expense-overlay .ie-grid{grid-template-columns:minmax(0,1fr)!important}
}
`;document.head.appendChild(s)})();



/* MAAŞ + YEMEK ÖZETİ: SAĞLAM BAŞLIK EŞLEŞTİRMELİ KART GRUPLARI */
(()=>{"use strict";
const id="mt-payroll-meal-card-groups";
document.getElementById(id)?.remove();
const style=document.createElement("style");
style.id=id;
style.textContent=`
#root .mt-payroll-card-heading,#root .mt-meal-card-heading{
 background:#fff!important;border:1px solid #cbdcf0!important;border-bottom:0!important;
 border-radius:16px 16px 0 0!important;box-shadow:0 3px 12px rgba(31,83,145,.065)!important;
 box-sizing:border-box!important;padding:17px 18px 12px!important;margin:0!important
}
#root .mt-payroll-card-grid,#root .mt-meal-card-grid{
 background:#fff!important;border:1px solid #cbdcf0!important;border-top:0!important;
 box-sizing:border-box!important;padding:10px 18px 16px!important;margin:0!important
}
#root .mt-payroll-card-grid{
 border-bottom:1px solid #cbdcf0!important;border-radius:0 0 16px 16px!important;
 box-shadow:0 3px 12px rgba(31,83,145,.065)!important;margin-bottom:14px!important
}
#root .mt-meal-card-grid{border-bottom:0!important;border-radius:0!important;box-shadow:none!important}
#root .mt-payroll-card-grid [class*="_stat_"],#root .mt-meal-card-grid [class*="_stat_"]{
 min-height:94px!important;height:auto!important;box-sizing:border-box!important;display:flex!important;
 flex-direction:column!important;justify-content:space-between!important;align-items:flex-start!important;
 gap:9px!important;padding:14px!important;background:#f3f8ff!important;border:1px solid #cbdcf0!important;
 border-radius:12px!important;box-shadow:0 2px 7px rgba(31,83,145,.045)!important
}
#root .mt-payroll-card-grid [class*="_stat_"] span,#root .mt-meal-card-grid [class*="_stat_"] span{
 color:#5d7592!important;font-size:12px!important;font-weight:650!important;line-height:1.35!important
}
#root .mt-payroll-card-grid [class*="_stat_"] strong,#root .mt-meal-card-grid [class*="_stat_"] strong{
 color:#174b80!important;font-size:clamp(19px,4.8vw,24px)!important;line-height:1.2!important;font-weight:800!important
}
#root .mt-meal-card-total{
 background:#fff!important;border:1px solid #cbdcf0!important;border-top:0!important;
 border-radius:0 0 16px 16px!important;box-shadow:0 3px 12px rgba(31,83,145,.065)!important;
 box-sizing:border-box!important;padding:12px 18px 17px!important;margin:0 0 14px!important
}
#root .mt-meal-card-total strong{color:#1769c2!important;font-size:clamp(20px,5vw,25px)!important;font-weight:850!important}
#root .mt-meal-card-total>div{display:flex!important;align-items:center!important;gap:9px!important;min-width:0}
#root .mt-meal-card-total>div span{font-weight:700!important;color:#234d79!important}
@media(max-width:600px){
 #root .mt-payroll-card-heading,#root .mt-meal-card-heading{padding:14px 13px 10px!important;border-radius:14px 14px 0 0!important}
 #root .mt-payroll-card-grid,#root .mt-meal-card-grid{padding:9px 13px 13px!important}
 #root .mt-payroll-card-grid [class*="_stat_"],#root .mt-meal-card-grid [class*="_stat_"]{min-height:86px!important;padding:11px!important}
 #root .mt-meal-card-total{padding:10px 13px 14px!important;border-radius:0 0 14px 14px!important}
}
`;
(document.head||document.documentElement).appendChild(style);
const norm=e=>(e?.textContent||"").trim().toLocaleLowerCase("tr-TR").replace(/\s+/g," ");
function mark(){
 const root=document.getElementById("root");if(!root)return;
 for(const h2 of root.querySelectorAll("h2")){
  if(norm(h2)!=="aylık özet tarih aralığı")continue;
  const heading=h2.closest("._sectionHeading_14irx_1")||h2.parentElement?.parentElement;
  const grid=heading?.nextElementSibling;
  if(!heading||!grid||!grid.className?.toString().includes("_statsGrid_"))continue;
  heading.classList.add("mt-payroll-card-heading");
  grid.classList.add("mt-payroll-card-grid");
 }
 for(const el of root.querySelectorAll("span")){
  if(norm(el)!=="yemek parası tarih aralığı")continue;
  const heading=el.closest("._sectionHeading_14irx_1")||el.parentElement?.parentElement;
  const grid=heading?.nextElementSibling;
  if(!heading||!grid||!grid.className?.toString().includes("_statsGrid_"))continue;
  heading.classList.add("mt-meal-card-heading");
  grid.classList.add("mt-meal-card-grid");
  const total=grid.nextElementSibling;
  if(total&&total.className?.toString().includes("_total_"))total.classList.add("mt-meal-card-total");
 }
}
mark();
const root=document.getElementById("root");
if(root){
 const observer=new MutationObserver(mark);
 observer.observe(root,{childList:true,subtree:true,characterData:true});
 setTimeout(()=>observer.disconnect(),300000);
}
})();


/* Modern Mavi-Beyaz Tema — 24.12.2026 */
(()=>{
 const s=document.createElement("style");
 s.id="mesai-modern-blue-white-v1";
 s.textContent=`
 :root,.dark{
  color-scheme:light!important;
  --background:#f5f9ff!important;--foreground:#172b4d!important;
  --surface:#edf4ff!important;--surface-foreground:#172b4d!important;
  --sidebar:#174ea6!important;--sidebar-foreground:#fff!important;
  --card:#fff!important;--card-foreground:#172b4d!important;
  --popup:#fff!important;--popup-foreground:#172b4d!important;
  --primary:#2563eb!important;--primary-foreground:#fff!important;
  --secondary:#eaf2ff!important;--secondary-foreground:#1e40af!important;
  --accent:#dbeafe!important;--accent-foreground:#1e40af!important;
  --muted:#eff4fb!important;--muted-foreground:#64748b!important;
  --border:#d8e4f3!important;--info:#2563eb!important;
  --chart-color-1:#2563eb!important;--chart-color-2:#0f766e!important;
  --shadow:0 1px 3px rgba(23,43,77,.05)!important;
  --shadow-md:0 5px 16px rgba(23,43,77,.07)!important;
 }
 html,body{background:#f5f9ff!important;color:#172b4d!important}
 #root{background:#f5f9ff!important;color:#172b4d!important}
 #root ._page_14irx_1{background:#f5f9ff!important;color:#172b4d!important}
 #root ._todayCard_14irx_1{background:linear-gradient(135deg,#174ea6,#2563eb)!important;color:#fff!important;box-shadow:none!important;border:1px solid #174ea6!important}
 #root ._summary_14irx_1,#root ._calendarSection_14irx_1,#root ._editCard_14irx_1,
 #root ._authCard_14irx_3{
  background:#fff!important;color:#172b4d!important;border:1px solid #d8e4f3!important;
  border-radius:16px!important;box-shadow:0 2px 8px rgba(23,43,77,.045)!important;
 }
 #root ._total_14irx_1{
  display:flex!important;align-items:center!important;justify-content:space-between!important;
  flex-wrap:wrap!important;gap:10px!important;width:100%!important;box-sizing:border-box!important;
  margin-top:12px!important;padding:13px 14px 15px!important;
  border:1px solid #c9dcfb!important;border-bottom:3px solid #2563eb!important;
  border-radius:12px!important;background:#eff6ff!important;
 }
 #root ._total_14irx_1>div{display:flex!important;align-items:center!important;gap:8px!important;
  color:#1e40af!important;font-size:12px!important;font-weight:700!important}
 #root ._total_14irx_1>strong{color:#174ea6!important;font-size:clamp(16px,4vw,20px)!important;
  line-height:1.25!important;white-space:nowrap!important;font-variant-numeric:tabular-nums!important}
 #root ._sectionHeading_14irx_1 h2,#root ._header_14irx_1 h1,#root ._authCard_14irx_3 h1{color:#17365f!important}
 #root ._eyebrow_14irx_1,#root ._stat_14irx_1 span{color:#64748b!important}
 #root ._stat_14irx_1{background:#f0f6ff!important;border:1px solid #e1ebf8!important}
 #root ._stat_14irx_1 strong{color:#17365f!important}
 #root ._tabs_14irx_1{background:#eaf2ff!important;border:1px solid #d8e4f3!important}
 #root ._tabs_14irx_1 button{color:#526783!important}
 #root ._tabs_14irx_1 ._activeTab_14irx_1{background:#fff!important;color:#1d4ed8!important;box-shadow:0 1px 4px rgba(23,43,77,.10)!important}
 #root ._dayCell_14irx_1{background:#f0f6ff!important;border-color:#e1ebf8!important;color:#27476f!important}
 #root ._dayCell_14irx_1._day_14irx_1{background:#dbeafe!important;color:#1e40af!important}
 #root ._dayCell_14irx_1._night_14irx_1{background:#e0e7ff!important;color:#3730a3!important}
 #root ._dayCell_14irx_1._selected_14irx_1{outline:2px solid #2563eb!important}
 #root ._primaryButton_14irx_1,#root ._choiceActive_14irx_1{
  background:#2563eb!important;color:#fff!important;border-color:#2563eb!important
 }
 #root ._fields_14irx_1 input,#root ._fields_14irx_1 select,#root ._fields_14irx_1 textarea,
 #root ._authForm_14irx_7 input{background:#fff!important;color:#172b4d!important;border-color:#cbdaf0!important}
 #root button:focus-visible,#root input:focus-visible,#root select:focus-visible{
  outline:2px solid #60a5fa!important;outline-offset:2px!important
 }
 #income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{
  background:#f5f9ff!important;color:#172b4d!important
 }
 #income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{
  background:#174ea6!important;color:#fff!important;box-shadow:none!important
 }
 #income-expense-overlay .ie-card,#overtime-page-overlay .op-card,#leave-page-overlay .lp-card{
  background:#fff!important;border:1px solid #d8e4f3!important;border-radius:15px!important;box-shadow:none!important
 }
 #income-expense-overlay .ie-table-wrap{max-width:100%!important;overflow-x:auto!important}
 #income-expense-overlay .ie-table{border-collapse:separate!important;border-spacing:0!important}
 #income-expense-overlay .ie-table th{background:#eaf2ff!important;color:#24456f!important;border-bottom:2px solid #b8cdef!important}
 #income-expense-overlay .ie-table td{border-bottom:1px solid #e3ebf6!important;color:#243b5b!important}
 #income-expense-overlay .ie-primary,#overtime-page-open,#income-expense-open,#leave-page-open,
 #mesai-center-launcher,#mt-shift-save{background:#2563eb!important;color:#fff!important;border-color:#2563eb!important}
 @media(max-width:380px){
  #root ._page_14irx_1{padding:14px 10px 30px!important;gap:12px!important}
  #root ._summary_14irx_1,#root ._calendarSection_14irx_1,#root ._editCard_14irx_1{padding:12px!important}
  #root ._total_14irx_1{padding:11px!important}
  #root ._total_14irx_1>strong{font-size:16px!important}
 }
 @media(min-width:600px){
  #root ._summary_14irx_1,#root ._calendarSection_14irx_1,#root ._editCard_14irx_1{padding:20px!important}
 }
 `;
 document.head.append(s);
})();


/* Keep the existing AI assistant in the same blue-white design system. */
(()=>{
 const s=document.createElement("style");
 s.id="mesai-ai-blue-white-v1";
 s.textContent=`
 #mesai-ai-panel{background:#fff!important;color:#172b4d!important;border:1px solid #d8e4f3!important;box-shadow:0 12px 34px rgba(23,43,77,.16)!important}
 #mesai-ai-head{background:#174ea6!important;color:#fff!important}
 #mesai-ai-launcher,#mesai-ai-send{background:#2563eb!important;color:#fff!important;border-color:#2563eb!important}
 #mesai-ai-shortcuts button{background:#eff6ff!important;color:#1e40af!important;border:1px solid #d8e4f3!important}
 #mesai-ai-messages{background:#f5f9ff!important}
 #mesai-ai-input{background:#fff!important;color:#172b4d!important;border:1px solid #cbdaf0!important}
 #mesai-ai-note{color:#64748b!important}
 @media(max-width:430px){#mesai-ai-panel{max-width:calc(100vw - 20px)!important;right:10px!important;left:10px!important}}
 `;
 document.head.append(s);
})();


/* Final production pass: one consistent blue/white card system. */
(()=> {
 if(document.getElementById("mesai-blue-white-final-v2"))return;
 const s=document.createElement("style");
 s.id="mesai-blue-white-final-v2";
 s.textContent=`
  :root{color-scheme:light!important}
  html,body,#root{background:#f5f9ff!important;color:#172b4d!important}
  #root main[class*="_page_"]{background:#f5f9ff!important;color:#172b4d!important}
  #root main[class*="_page_"] [class*="_todayCard_"]{
   background:linear-gradient(135deg,#174ea6,#2563eb)!important;
   color:#fff!important;border:1px solid #174ea6!important;border-radius:16px!important
  }
  #root main[class*="_page_"] [class*="_summary_"],
  #root main[class*="_page_"] [class*="_calendarSection_"],
  #root main[class*="_page_"] [class*="_editCard_"]{
   background:#fff!important;color:#172b4d!important;border:1px solid #d8e4f3!important;
   border-radius:16px!important;box-shadow:0 2px 8px rgba(23,43,77,.05)!important
  }
  #root main[class*="_page_"] [class*="_sectionHeading_"]{
   border-bottom:1px solid #d8e4f3!important
  }
  #root main[class*="_page_"] [class*="_stat_"]{
   background:#f0f6ff!important;border:1px solid #d8e4f3!important;border-radius:12px!important
  }
  #root main[class*="_page_"] [class*="_stat_"] strong{color:#174ea6!important}
  #root main[class*="_page_"] button[class*="_primaryButton_"],
  #root main[class*="_page_"] button[class*="_attendButton_"]{
   background:#2563eb!important;color:#fff!important;border-color:#2563eb!important
  }
  #root .mt-payroll-card-heading,#root .mt-meal-card-heading{
   background:#fff!important;border-color:#cbdcf0!important
  }
  #root .mt-payroll-card-grid,#root .mt-meal-card-grid{
   background:#fff!important;border-color:#cbdcf0!important
  }
  #root .mt-meal-card-total,#root .mt-meal-total-divider{
   display:flex!important;flex-direction:row!important;align-items:center!important;
   justify-content:space-between!important;flex-wrap:wrap!important;gap:10px!important;
   width:100%!important;box-sizing:border-box!important;
   background:#fff!important;border:1px solid #cbdcf0!important;
   border-top:1px solid #cbdcf0!important;border-bottom:3px solid #2563eb!important;
   border-radius:0 0 16px 16px!important;
   margin:0 0 15px!important;padding:13px 18px 15px!important;text-align:left!important
  }
  #root .mt-meal-card-total>* ,#root .mt-meal-total-divider>*{
   display:block!important;width:auto!important;max-width:100%!important;text-align:left!important
  }
  #root .mt-meal-card-total>div,#root .mt-meal-total-divider>div{
   display:flex!important;align-items:center!important;gap:8px!important;min-width:0
  }
  #root .mt-meal-card-total strong,#root .mt-meal-total-divider strong{
   color:#174ea6!important;font-size:clamp(20px,5vw,25px)!important;
   font-weight:850!important;line-height:1.2!important;white-space:nowrap!important;
   font-variant-numeric:tabular-nums!important
  }
  #income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{
   background:#f5f9ff!important;color:#172b4d!important
  }
  #income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{
   background:#174ea6!important;color:#fff!important
  }
  #income-expense-overlay .ie-card,#overtime-page-overlay .op-card,#leave-page-overlay .lp-card{
   background:#fff!important;border:1px solid #d8e4f3!important;border-radius:15px!important
  }
  #income-expense-overlay .ie-table th{background:#eaf2ff!important;color:#24456f!important}
  #income-expense-overlay .ie-table td{border-color:#e3ebf6!important;color:#243b5b!important}
  @media(max-width:600px){
   #root .mt-meal-card-total,#root .mt-meal-total-divider{padding:11px 13px 13px!important;gap:8px!important}
   #root .mt-meal-card-total strong,#root .mt-meal-total-divider strong{font-size:20px!important}
  }
 `;
 (document.head||document.documentElement).appendChild(s);
})();


/* Calm, unified palette override — replaces the mixed/neon accents. */
(()=> {
 if(document.getElementById("mesai-calm-theme-v1"))return;
 const s=document.createElement("style");s.id="mesai-calm-theme-v1";
 s.textContent=`
  :root{
   color-scheme:light!important;
   --background:#f4f6f9!important;--foreground:#263548!important;
   --card:#ffffff!important;--card-foreground:#263548!important;
   --primary:#456b91!important;--primary-foreground:#ffffff!important;
   --secondary:#e9eff5!important;--secondary-foreground:#38536f!important;
   --accent:#e7eef5!important;--accent-foreground:#38536f!important;
   --muted:#f0f3f6!important;--muted-foreground:#687789!important;
   --border:#dce3ea!important;--ring:#8ba6c1!important
  }
  html,body,#root,#root main[class*="_page_"]{
   background:#f4f6f9!important;color:#263548!important
  }
  #root main[class*="_page_"] [class*="_todayCard_"]{
   background:#456b91!important;color:#fff!important;border:1px solid #456b91!important;
   box-shadow:0 2px 7px rgba(38,53,72,.08)!important
  }
  #root main[class*="_page_"] [class*="_summary_"],
  #root main[class*="_page_"] [class*="_calendarSection_"],
  #root main[class*="_page_"] [class*="_editCard_"],
  #root .mt-payroll-card-heading,#root .mt-payroll-card-grid,
  #root .mt-meal-card-heading,#root .mt-meal-card-grid,
  #root .mt-meal-card-total{
   background:#fff!important;color:#263548!important;border-color:#dce3ea!important;
   box-shadow:0 1px 4px rgba(38,53,72,.045)!important
  }
  #root main[class*="_page_"] [class*="_stat_"],
  #root .mt-payroll-card-grid [class*="_stat_"],
  #root .mt-meal-card-grid [class*="_stat_"]{
   background:#f3f6f9!important;border:1px solid #e1e7ed!important;
   box-shadow:none!important;color:#34465a!important
  }
  #root main[class*="_page_"] [class*="_stat_"] strong,
  #root .mt-payroll-card-grid [class*="_stat_"] strong,
  #root .mt-meal-card-grid [class*="_stat_"] strong{
   color:#344f6b!important
  }
  #root ._total_14irx_1,#root .mt-meal-card-total,#root .mt-meal-total-divider{
   background:#f1f5f8!important;border:1px solid #dce3ea!important;
   border-bottom:2px solid #7892ad!important;border-radius:0 0 12px 12px!important;
   box-shadow:none!important
  }
  #root ._total_14irx_1>div,#root .mt-meal-card-total>div span,
  #root .mt-meal-total-divider>div span{color:#53677d!important}
  #root ._total_14irx_1>strong,#root .mt-meal-card-total strong,
  #root .mt-meal-total-divider strong{color:#385b7e!important}
  #root ._tabs_14irx_1{background:#edf1f5!important;border-color:#dce3ea!important}
  #root ._tabs_14irx_1 button{color:#657589!important}
  #root ._tabs_14irx_1 ._activeTab_14irx_1{
   background:#fff!important;color:#385b7e!important;box-shadow:0 1px 3px #26354812!important
  }
  #root ._dayCell_14irx_1{background:#f3f6f9!important;border-color:#e1e7ed!important;color:#46586b!important}
  #root ._dayCell_14irx_1._day_14irx_1{background:#e6eef5!important;color:#385b7e!important}
  #root ._dayCell_14irx_1._night_14irx_1{background:#e9eaf0!important;color:#555e78!important}
  #root ._dayCell_14irx_1._selected_14irx_1{outline:2px solid #7892ad!important}
  #root button[class*="_primaryButton_"],#root ._primaryButton_14irx_1,
  #root #income-expense-open,#root #overtime-page-open,#root #leave-page-open,
  #root #mesai-center-launcher,#root #mt-shift-save,
  #income-expense-overlay .ie-primary{
   background:#456b91!important;color:#fff!important;border-color:#456b91!important;
   box-shadow:none!important
  }
  #root button[class*="_primaryButton_"]:hover,#income-expense-overlay .ie-primary:hover{
   background:#385b7e!important
  }
  #root input,#root select,#root textarea,
  #income-expense-overlay input,#income-expense-overlay select{
   background:#fff!important;color:#263548!important;border-color:#cfd8e1!important
  }
  #income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{
   background:#f4f6f9!important;color:#263548!important
  }
  #income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{
   background:#456b91!important;color:#fff!important;box-shadow:none!important
  }
  #income-expense-overlay .ie-card,#overtime-page-overlay .op-card,#leave-page-overlay .lp-card{
   background:#fff!important;border-color:#dce3ea!important;box-shadow:0 1px 4px #2635480b!important
  }
  #income-expense-overlay .ie-stat{background:#f3f6f9!important;border-color:#e1e7ed!important}
  #income-expense-overlay .ie-table th{background:#edf1f5!important;color:#53677d!important;border-color:#dce3ea!important}
  #income-expense-overlay .ie-table td{color:#34465a!important;border-color:#e6ebf0!important}
  #mesai-ai-panel{background:#fff!important;color:#263548!important;border-color:#dce3ea!important}
  #mesai-ai-head{background:#456b91!important;color:#fff!important}
  #mesai-ai-launcher,#mesai-ai-send{background:#456b91!important;color:#fff!important;border-color:#456b91!important}
  #mesai-ai-shortcuts button{background:#edf1f5!important;color:#38536f!important;border-color:#dce3ea!important}
  #mesai-ai-messages{background:#f4f6f9!important}
  #mesai-ai-input{background:#fff!important;color:#263548!important;border-color:#cfd8e1!important}
  @media(prefers-reduced-motion:no-preference){
   #root *{transition-duration:.15s!important}
  }
 `;
 (document.head||document.documentElement).appendChild(s);
})();
