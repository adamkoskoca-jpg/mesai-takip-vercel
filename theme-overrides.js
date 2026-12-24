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
}`;document.head.appendChild(s)})();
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

;(()=>{"use strict";if(document.getElementById("mt-system-color-refresh-v1"))return;const s=document.createElement("style");s.id="mt-system-color-refresh-v1";s.textContent=`
:root{
 --mt-bg:#f2f5f8;--mt-paper:#ffffff;--mt-ink:#1d2b3a;--mt-muted:#617386;
 --mt-line:#d6e0e8;--mt-blue:#315f91;--mt-blue-soft:#edf4fb;
 --mt-teal:#087f78;--mt-teal-soft:#eaf7f5;--mt-amber:#a66a17;--mt-amber-soft:#fff6e8;
 --mt-violet:#6855a2;--mt-violet-soft:#f3f0fb;--mt-red:#b54747;--mt-red-soft:#fff0ef;
 --mt-green:#28764f;--mt-green-soft:#edf8f1
}
html,body,#root{background:var(--mt-bg)!important;color:var(--mt-ink)!important}
#root main[class*="_page_"]{background:transparent!important;color:var(--mt-ink)!important}
#root main[class*="_page_"] [class*="_todayCard_"]{background:linear-gradient(120deg,#e8f4f4 0%,#f0f6fb 100%)!important;border:1px solid #b9d5d7!important;border-left:5px solid var(--mt-teal)!important;color:var(--mt-ink)!important;box-shadow:0 3px 12px #26465c0d!important}
#root main[class*="_page_"] [class*="_todayCard_"] *:not(button):not(button *){color:var(--mt-ink)!important}
#root main[class*="_page_"] [class*="_summary_"]{background:linear-gradient(145deg,#fff 0%,#f3f7fc 100%)!important;border:1px solid #c9d9e8!important;border-left:5px solid var(--mt-blue)!important;box-shadow:0 3px 12px #26465c0b!important}
#root main[class*="_page_"] [class*="_calendarSection_"]{background:linear-gradient(145deg,#fff 0%,#f0f8f7 100%)!important;border:1px solid #c6e0dc!important;border-left:5px solid var(--mt-teal)!important;box-shadow:0 3px 12px #26465c0b!important}
#root main[class*="_page_"] [class*="_editCard_"]{background:linear-gradient(145deg,#fff 0%,#fff8ed 100%)!important;border:1px solid #ead9bd!important;border-left:5px solid var(--mt-amber)!important;box-shadow:0 3px 12px #59401b0b!important}
#root main[class*="_page_"] [class*="_sectionHeading_"] h2{color:var(--mt-ink)!important}
#root main[class*="_page_"] [class*="_summary_"] [class*="_sectionHeading_"] h2{color:var(--mt-blue)!important}
#root main[class*="_page_"] [class*="_calendarSection_"] [class*="_sectionHeading_"] h2{color:var(--mt-teal)!important}
#root main[class*="_page_"] [class*="_editCard_"] [class*="_sectionHeading_"] h2{color:var(--mt-amber)!important}
#root main[class*="_page_"] [class*="_stat_"]{border:1px solid #d5e0e9!important;background:var(--mt-blue-soft)!important;border-radius:12px!important}
#root main[class*="_page_"] [class*="_stat_"]:nth-child(4n+2){background:var(--mt-teal-soft)!important;border-color:#c8e3df!important}
#root main[class*="_page_"] [class*="_stat_"]:nth-child(4n+3){background:var(--mt-amber-soft)!important;border-color:#eddfc6!important}
#root main[class*="_page_"] [class*="_stat_"]:nth-child(4n+4){background:var(--mt-violet-soft)!important;border-color:#ddd5ef!important}
#root main[class*="_page_"] [class*="_stat_"] span{color:#52677b!important}
#root main[class*="_page_"] [class*="_stat_"] strong{color:#20374c!important}
#root main[class*="_page_"] [class*="_total_"]{background:#eaf5f3!important;border-radius:10px!important;padding:13px 12px!important;border-top:5px solid #91bdb7!important;border-bottom:5px solid #91bdb7!important}
#root main[class*="_page_"] [class*="_total_"] strong{color:#08766e!important}
#root main[class*="_page_"] [class*="_fields_"] input,
#root main[class*="_page_"] [class*="_fields_"] select,
#root main[class*="_page_"] [class*="_fields_"] textarea,
#root [class*="_authForm_"] input,
#income-expense-overlay input,#income-expense-overlay select,#income-expense-overlay textarea,
#overtime-page-overlay input,#overtime-page-overlay select,#overtime-page-overlay textarea,
#leave-page-overlay input,#leave-page-overlay select,#leave-page-overlay textarea,
#inline-leave-manager input,#inline-leave-manager select,#inline-leave-manager textarea,
#gross-overtime input,#gross-overtime select,
#mt-shift-panel input,#mt-shift-panel select,
#mesai-center input,#mesai-center select,#mesai-center textarea{
background:#f1f6fa!important;color:#1e3347!important;border:1px solid #b9cbd9!important;border-radius:9px!important;box-shadow:inset 0 1px 2px #29465b08!important
}
#root input:focus,#root select:focus,#root textarea:focus,
#income-expense-overlay input:focus,#income-expense-overlay select:focus,#income-expense-overlay textarea:focus,
#overtime-page-overlay input:focus,#overtime-page-overlay select:focus,
#leave-page-overlay input:focus,#leave-page-overlay select:focus,
#inline-leave-manager input:focus,#inline-leave-manager select:focus,
#mesai-center input:focus,#mesai-center select:focus{
outline:0!important;border-color:#258b87!important;box-shadow:0 0 0 3px #16847b20!important;background:#fff!important
}
#root main[class*="_page_"] [class*="_tabs_"]{background:#e8eef4!important;border:1px solid #cfdae4!important}
#root main[class*="_page_"] [class*="_tabs_"] button{color:#53677a!important}
#root main[class*="_page_"] [class*="_tabs_"] [class*="_activeTab_"]{background:#fff!important;color:#176b70!important;border:1px solid #b9d8d6!important;box-shadow:0 2px 5px #24475b12!important}
#root main[class*="_page_"] [class*="_shiftChoices_"] button{background:#edf3f8!important;border:1px solid #cbd8e3!important;color:#38536c!important}
#root main[class*="_page_"] [class*="_shiftChoices_"] [class*="_choiceActive_"]{background:#dcefeb!important;color:#086c65!important;border:1px solid #7ebbb2!important}
#root main[class*="_page_"] [class*="_dayCell_"]{border:1px solid #d5e0e8!important}
#root main[class*="_page_"] [class*="_dayCell_"][class*="_day_"]{background:#e4effc!important;color:#285b91!important;border-color:#b9cde5!important}
#root main[class*="_page_"] [class*="_dayCell_"][class*="_night_"]{background:#ece9f8!important;color:#5c4c91!important;border-color:#d1c8e9!important}
#root main[class*="_page_"] [class*="_dayCell_"][class*="_off_"]{background:#edf1f4!important;color:#657586!important;border-color:#d9e0e5!important}
#root main[class*="_page_"] [class*="_dayCell_"][class*="_selected_"]{outline:3px solid #16847b!important;outline-offset:1px}
#root main[class*="_page_"] [class*="_attendance_"]{background:#f0f7f4!important;border-radius:8px;padding:12px 10px!important;border-bottom:5px solid #b5d8c8!important}
#root main[class*="_page_"] [class*="_editRow_"]{background:#f5f8fb!important;padding:12px 10px!important;border-radius:8px;border-bottom:5px solid #c4d4e1!important}
#root main[class*="_page_"] button[class*="_primaryButton_"],
#root main[class*="_page_"] button[class*="_attendButton_"],
#income-expense-overlay .ie-primary,#inline-leave-manager .ilm-primary,
#mesai-center .primary,#mt-shift-save,#overtime-page-open,#income-expense-open,#leave-page-open,#mesai-center-launcher{
background:linear-gradient(135deg,#087f78,#126b82)!important;color:#fff!important;border:1px solid #08736f!important;box-shadow:0 2px 5px #0b69631c!important
}
#root main[class*="_page_"] button[class*="_dangerButton_"],
#income-expense-overlay .ie-danger,#inline-leave-manager .ilm-danger{background:#fff0ef!important;color:#a33d3d!important;border:1px solid #edc7c4!important}
#income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{background:#edf2f6!important;color:var(--mt-ink)!important}
#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{background:linear-gradient(110deg,#214d70,#087b78)!important;color:#fff!important}
#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel{background:#fff!important;border:1px solid #d1dce5!important;box-shadow:0 4px 14px #243e5510!important}
#income-expense-overlay .ie-stat,#gross-overtime .got-result{background:#eaf4fb!important;color:#28577c!important;border:1px solid #c8dce9!important}
#income-expense-overlay .ie-income{color:#28764f!important}
#income-expense-overlay .ie-expense{color:#b54747!important}
#mesai-ai-head{background:linear-gradient(110deg,#214d70,#087b78)!important}
#mesai-ai-shortcuts{background:#edf4f7!important;border-bottom:5px solid #bdd2da!important}
#mesai-ai-form{background:#f2f6f9!important;border-top:5px solid #bdd2da!important}
#mesai-ai-input{background:#fff!important;border:1px solid #b9cbd9!important;border-radius:9px!important}
#root [class*="_authCard_"]{background:linear-gradient(145deg,#fff,#f0f6fa)!important;border:1px solid #cbd9e4!important;box-shadow:0 12px 34px #20384d16!important}
#root [class*="_authForm_"] input{background:#f1f6fa!important}
@media(max-width:560px){
#root main[class*="_page_"] [class*="_summary_"],#root main[class*="_page_"] [class*="_calendarSection_"],#root main[class*="_page_"] [class*="_editCard_"]{border-radius:12px!important}
#root main[class*="_page_"] [class*="_stat_"]{min-height:78px}
}
`;document.head.appendChild(s)})();
