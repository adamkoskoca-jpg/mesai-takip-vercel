(()=>{"use strict";
if(document.getElementById("mesai-clean-layout"))return;
const style=document.createElement("style");
style.id="mesai-clean-layout";
style.textContent=`
:root{
 --mt-ink:#18232e;
 --mt-muted:#687582;
 --mt-line:#e3e8ec;
 --mt-soft:#f6f8f9;
 --mt-brand:#0f766e;
 --mt-brand-soft:#ecfdf5;
 --mt-danger:#a53b3b;
}
html,body{max-width:100%;overflow-x:clip;background:#fff;color:var(--mt-ink)}
#root{width:100%;max-width:100%;overflow-x:clip}
#root main[class*="_page_"]{
 width:min(100%,760px);min-width:0;margin:0 auto;
 padding:18px 14px 48px;gap:16px;
 color:var(--mt-ink);font-family:var(--font-family-base,system-ui,sans-serif);
}
#root main[class*="_page_"]>*{min-width:0;max-width:100%}
#root main[class*="_page_"] [class*="_header_"]{align-items:center;gap:12px}
#root main[class*="_page_"] [class*="_header_"] h1{
 font-family:var(--font-family-base,system-ui,sans-serif);font-size:25px;
 line-height:1.2;letter-spacing:-.5px;color:var(--mt-ink);margin:0;
}
#root main[class*="_page_"] [class*="_todayCard_"]{
 background:#f5f8f9;color:var(--mt-ink);border:1px solid var(--mt-line);
 border-radius:14px;padding:16px;box-shadow:none;
}
#root main[class*="_page_"] [class*="_todayCard_"] *:not(button):not(button *){
 color:var(--mt-ink);
}
#root main[class*="_page_"] [class*="_todayCard_"] [class*="_subtle_"]{color:var(--mt-muted)}
#root main[class*="_page_"] [class*="_todayCard_"] [class*="_cardTop_"]{color:var(--mt-muted)}
#root main[class*="_page_"] [class*="_todayFooter_"]{
 border-top:1px solid var(--mt-line);padding-top:12px;flex-wrap:wrap;gap:10px;
}
#root main[class*="_page_"] [class*="_shiftIcon_"]{background:#e8f0f1;color:var(--mt-brand)}
#root main[class*="_page_"] [class*="_tabs_"]{
 display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;
 padding:5px;background:var(--mt-soft);border:1px solid var(--mt-line);
 border-radius:12px;box-shadow:none;
}
#root main[class*="_page_"] [class*="_tabs_"] button{
 min-width:0;min-height:42px;padding:9px 6px;border:1px solid transparent;
 border-radius:8px;background:transparent;color:var(--mt-muted);
 font-size:12px;font-weight:650;box-shadow:none;
}
#root main[class*="_page_"] [class*="_tabs_"] [class*="_activeTab_"]{
 background:#fff;color:var(--mt-brand);border-color:#d7e2e5;box-shadow:0 1px 2px #172b3510;
}
#root main[class*="_page_"] [class*="_summary_"],
#root main[class*="_page_"] [class*="_calendarSection_"],
#root main[class*="_page_"] [class*="_editCard_"]{
 min-width:0;background:#fff;border:1px solid var(--mt-line);
 border-radius:14px;padding:16px;box-shadow:none;
}
#root main[class*="_page_"] [class*="_sectionHeading_"]{
 min-width:0;display:flex;align-items:center;justify-content:space-between;
 gap:10px;padding-bottom:11px;margin-bottom:13px;
 border-bottom:1px solid var(--mt-line);
}
#root main[class*="_page_"] [class*="_sectionHeading_"] h2{
 color:var(--mt-ink);font-family:var(--font-family-base,system-ui,sans-serif);
 font-size:18px;line-height:1.25;font-weight:700;margin:0;
}
#root main[class*="_page_"] [class*="_eyebrow_"]{
 color:var(--mt-muted);font-size:10px;letter-spacing:.7px;
}
#root main[class*="_page_"] [class*="_period_"],
#root main[class*="_page_"] [class*="_selectedPill_"]{
 max-width:100%;white-space:normal;background:var(--mt-soft);
 color:var(--mt-muted);border-radius:8px;padding:7px 9px;
}
#root main[class*="_page_"] [class*="_statsGrid_"]{
 display:grid;grid-template-columns:repeat(2,minmax(0,1fr));
 gap:8px;width:100%;min-width:0;border:0;
}
#root main[class*="_page_"] [class*="_stat_"]{
 display:flex;flex-direction:column;align-items:flex-start;
 min-width:0;width:100%;min-height:82px;padding:12px;
 background:var(--mt-soft);border:1px solid var(--mt-line);
 border-radius:10px;box-shadow:none;text-align:left;overflow:hidden;
}
#root main[class*="_page_"] [class*="_stat_"] span{
 color:var(--mt-muted);font-size:11px;line-height:1.35;margin-bottom:7px;
}
#root main[class*="_page_"] [class*="_stat_"] strong{
 color:var(--mt-ink);font-size:clamp(17px,4.5vw,22px);
 line-height:1.15;letter-spacing:-.4px;overflow-wrap:anywhere;
}
#root main[class*="_page_"] [class*="_total_"]{
 border-top:1px solid var(--mt-line);padding-top:12px;margin-top:12px;
}
#root main[class*="_page_"] [class*="_total_"] strong{color:var(--mt-brand)}
#root main[class*="_page_"] [class*="_calendarSection_"]{padding:16px}
#root main[class*="_page_"] [class*="_weekdays_"],
#root main[class*="_page_"] [class*="_calendarGrid_"]{gap:5px}
#root main[class*="_page_"] [class*="_dayCell_"]{
 min-width:0;border-radius:8px;box-shadow:none;
}
#root main[class*="_page_"] [class*="_monthNav_"] button{
 width:34px;height:34px;border-radius:8px;
}
#root main[class*="_page_"] [class*="_editRow_"],
#root main[class*="_page_"] [class*="_attendance_"]{
 border-bottom:1px solid var(--mt-line);
}
#root main[class*="_page_"] [class*="_fields_"]{gap:10px}
#root main[class*="_page_"] [class*="_fields_"] label{min-width:0;color:var(--mt-muted)}
#root main[class*="_page_"] [class*="_fields_"] input,
#root main[class*="_page_"] [class*="_fields_"] select,
#root main[class*="_page_"] [class*="_fields_"] textarea{
 min-width:0;min-height:42px;background:#fff;color:var(--mt-ink);
 border:1px solid #d5dde2;border-radius:8px;box-sizing:border-box;
}
#root main[class*="_page_"] button,
#income-expense-overlay button,#overtime-page-overlay button,
#leave-page-overlay button,#inline-leave-manager button,
#mesai-center button,#mt-shift-panel button{
 min-height:38px;border-radius:9px;touch-action:manipulation;
}
#root main[class*="_page_"] [class*="_primaryButton_"],
#root main[class*="_page_"] [class*="_attendButton_"],
#income-expense-overlay .ie-primary,#inline-leave-manager .ilm-primary,
#mesai-center .primary,#mt-shift-save,#overtime-page-open,
#income-expense-open,#leave-page-open,#mesai-center-launcher{
 background:var(--mt-brand);color:#fff;border:1px solid var(--mt-brand);
 border-radius:9px;font-weight:700;
}
#root main[class*="_page_"] button:focus-visible,
#income-expense-overlay button:focus-visible,#overtime-page-overlay button:focus-visible,
#leave-page-overlay button:focus-visible,#inline-leave-manager button:focus-visible{
 outline:3px solid #9bbdc3;outline-offset:2px;
}
#income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{
 background:#f7f9fa!important;color:var(--mt-ink)!important;
 font-family:var(--font-family-base,system-ui,sans-serif)!important;
}
#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{
 background:var(--mt-brand)!important;color:#fff!important;box-shadow:none!important;
}
#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,
#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel{
 background:#fff!important;color:var(--mt-ink)!important;
 border:1px solid var(--mt-line)!important;border-radius:12px!important;
 box-shadow:none!important;
}
#income-expense-overlay input,#income-expense-overlay select,
#inline-leave-manager input,#inline-leave-manager select,#inline-leave-manager textarea,
#gross-overtime input,#gross-overtime select,#mesai-center input,#mesai-center select,
#mesai-center textarea,#mt-shift-panel input,#mt-shift-panel select{
 min-height:42px;max-width:100%;background:#fff!important;color:var(--mt-ink)!important;
 border:1px solid #d5dde2!important;border-radius:8px!important;box-sizing:border-box;
}
#income-expense-overlay .ie-row{
 display:flex;align-items:center;justify-content:space-between;gap:10px;
 padding:11px 0;border-bottom:1px solid var(--mt-line);
}
#income-expense-overlay .ie-row:last-child{border-bottom:0}
#income-expense-overlay .ie-row>div:first-child{min-width:0;overflow-wrap:anywhere}
#income-expense-overlay .ie-row .ie-actions{display:flex;flex-wrap:wrap;gap:6px;flex-shrink:0}
#income-expense-overlay .ie-stat,#gross-overtime .got-result,
#inline-leave-manager .ilm-secondary,#mesai-center .secondary{
 background:var(--mt-brand-soft)!important;color:var(--mt-brand)!important;
 border-color:#d7e5e6!important;
}
#income-expense-overlay .ie-income{color:#28704e!important}
#income-expense-overlay .ie-expense{color:var(--mt-danger)!important}
@media(min-width:600px){
 #root main[class*="_page_"] [class*="_statsGrid_"]{grid-template-columns:repeat(2,minmax(0,1fr))}
 #root main[class*="_page_"] [class*="_summary_"],
 #root main[class*="_page_"] [class*="_calendarSection_"],
 #root main[class*="_page_"] [class*="_editCard_"]{padding:18px}
}
@media(max-width:560px){
 #root main[class*="_page_"]{padding:14px 11px 84px;gap:13px}
 #root main[class*="_page_"] [class*="_todayCard_"]{padding:14px}
 #root main[class*="_page_"] [class*="_summary_"],
 #root main[class*="_page_"] [class*="_calendarSection_"],
 #root main[class*="_page_"] [class*="_editCard_"]{padding:13px;border-radius:12px}
 #root main[class*="_page_"] [class*="_sectionHeading_"]{align-items:flex-start;flex-wrap:wrap}
 #root main[class*="_page_"] [class*="_stat_"]{min-height:76px;padding:10px}
 #root main[class*="_page_"] [class*="_stat_"] strong{font-size:clamp(16px,4.4vw,20px)}
 #root main[class*="_page_"] [class*="_fields_"]{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
 #income-expense-overlay main,#overtime-page-overlay .op-body,#leave-page-overlay main{padding:12px!important}
 #income-expense-overlay .ie-grid{grid-template-columns:minmax(0,1fr)!important;gap:10px}
 #income-expense-overlay .ie-row{align-items:flex-start}
 #income-expense-overlay .ie-row .ie-actions{gap:5px}
}
@media(prefers-reduced-motion:reduce){
 #root *,#income-expense-overlay *,#overtime-page-overlay *,#leave-page-overlay *{
  transition:none!important;animation:none!important;scroll-behavior:auto!important;
 }
}

/* Consistent separators and predictable card rhythm */
#root main[class*="_page_"] [class*="_summary_"],
#root main[class*="_page_"] [class*="_calendarSection_"],
#root main[class*="_page_"] [class*="_editCard_"]{
  display:block;
}
#root main[class*="_page_"] [class*="_sectionHeading_"]>div:first-child{
  min-width:0;flex:1;
}
#root main[class*="_page_"] [class*="_sectionHeading_"] h2{
  overflow-wrap:anywhere;
}
#root main[class*="_page_"] [class*="_fields_"] label{
  line-height:1.4;
}
#root main[class*="_page_"] [class*="_fields_"] input:focus,
#root main[class*="_page_"] [class*="_fields_"] select:focus,
#root main[class*="_page_"] [class*="_fields_"] textarea:focus,
#income-expense-overlay input:focus,
#income-expense-overlay select:focus,
#overtime-page-overlay input:focus,
#leave-page-overlay input:focus{
  outline:2px solid #a9c7cc;outline-offset:1px;border-color:#6e9ba4;
}
#root main[class*="_page_"] [class*="_actions_"] button,
#root main[class*="_page_"] [class*="_exportButtons_"] button,
#root main[class*="_page_"] [class*="_exportButtons_"] label{
  min-height:40px;
}
#root main[class*="_page_"] [class*="_footer_"]{
  border-top:1px solid var(--mt-line);margin-top:2px;padding-top:14px;
}
#income-expense-overlay .ie-head,
#overtime-page-overlay .op-head,
#leave-page-overlay .lp-head{
  position:sticky;top:0;z-index:5;
}
#income-expense-overlay .ie-body,
#overtime-page-overlay .op-body,
#leave-page-overlay .lp-body{
  min-width:0;max-width:100%;box-sizing:border-box;
}
#income-expense-overlay table,
#overtime-page-overlay table,
#leave-page-overlay table{
  width:100%;max-width:100%;border-collapse:collapse;
}
#income-expense-overlay th,#income-expense-overlay td,
#overtime-page-overlay th,#overtime-page-overlay td,
#leave-page-overlay th,#leave-page-overlay td{
  padding:9px 8px;border-bottom:1px solid var(--mt-line);
  text-align:left;vertical-align:middle;overflow-wrap:anywhere;
}
#mesai-ai-launcher{
  right:14px!important;bottom:calc(82px + env(safe-area-inset-bottom))!important;
  width:52px!important;height:52px!important;box-shadow:0 4px 16px #172b3528!important;
}
#mesai-ai-panel{
  max-width:470px;max-height:calc(100dvh - 104px);
  border:1px solid var(--mt-line);box-shadow:0 12px 36px #172b3526;
}
#mesai-ai-head{background:var(--mt-brand)!important}
#mesai-ai-shortcuts{gap:6px}
#mesai-ai-shortcuts button{min-height:34px;border-radius:8px}
#mesai-ai-messages{overscroll-behavior:contain}
#mesai-ai-form{gap:7px}
#mesai-ai-input{min-height:42px;box-sizing:border-box}
#mesai-ai-send{min-height:42px}
#mesai-pwa-install{
  right:14px;bottom:calc(14px + env(safe-area-inset-bottom));
  z-index:2147482000;min-height:42px;
}
@media(max-width:560px){
  #root main[class*="_page_"] [class*="_sectionHeading_"]{
    gap:8px;padding-bottom:10px;margin-bottom:11px;
  }
  #root main[class*="_page_"] [class*="_sectionHeading_"] h2{font-size:17px}
  #root main[class*="_page_"] [class*="_tabs_"] button{
    min-height:42px;font-size:11px;line-height:1.2;
  }
  #root main[class*="_page_"] [class*="_calendarGrid_"]{gap:4px}
  #root main[class*="_page_"] [class*="_dayCell_"]{aspect-ratio:1;min-height:34px}
  #root main[class*="_page_"] [class*="_actions_"]>*,
  #root main[class*="_page_"] [class*="_exportButtons_"]>*{
    flex:1 1 auto;
  }
  #income-expense-overlay .ie-head,
  #overtime-page-overlay .op-head,
  #leave-page-overlay .lp-head{
    padding-top:calc(12px + env(safe-area-inset-top));
  }
  #mesai-ai-launcher{
    right:12px!important;bottom:calc(78px + env(safe-area-inset-bottom))!important;
    width:48px!important;height:48px!important;
  }
  #mesai-ai-panel{
    inset:0!important;width:100vw!important;height:100dvh!important;
    max-width:none!important;max-height:100dvh!important;border:0!important;
    border-radius:0!important;box-sizing:border-box;
    padding-top:env(safe-area-inset-top);
  }
  #mesai-ai-form{padding-bottom:calc(10px + env(safe-area-inset-bottom))}
}


/* Unified single-column dashboard: white surfaces and teal accent */
@media(min-width:900px){
 #root main[class*="_page_"]{
  display:flex!important;flex-direction:column!important;
  width:min(100%,760px)!important;min-width:0;margin:0 auto!important;
  padding:24px 14px 56px!important;gap:16px!important;
 }
 #root main[class*="_page_"]>[class*="_summary_"],
 #root main[class*="_page_"]>[class*="_calendarSection_"],
 #root main[class*="_page_"]>[class*="_editCard_"]{
  width:100%;box-sizing:border-box;
 }
}
#root main[class*="_page_"] [class*="_todayCard_"]{
 background:#f5f8f9!important;color:var(--mt-ink)!important;
 border:1px solid var(--mt-line)!important;border-radius:14px!important;
 box-shadow:none!important;
}
#root main[class*="_page_"] [class*="_todayCard_"] *:not(button):not(button *){color:var(--mt-ink)}
#root main[class*="_page_"] [class*="_todayCard_"] [class*="_subtle_"]{color:var(--mt-muted)!important}
#root main[class*="_page_"] [class*="_total_"] strong{color:var(--mt-brand)!important}
`;
document.head.appendChild(style);

/* Front-page spacing and footer balance */
#root main[class*="_page_"]{
  gap:18px!important;
  padding-bottom:26px!important;
}
#root main[class*="_page_"]>[class*="_todayCard_"],
#root main[class*="_page_"]>[class*="_tabs_"],
#root main[class*="_page_"]>[class*="_summary_"],
#root main[class*="_page_"]>[class*="_calendarSection_"],
#root main[class*="_page_"]>[class*="_editCard_"]{
  margin-block:0!important;
}
#root main[class*="_page_"] [class*="_sectionHeading_"]{
  margin-bottom:13px!important;
}
#root main[class*="_page_"] [class*="_footer_"]{
  margin:0!important;
  padding:10px 0 0!important;
  line-height:1.45;
}
@media(max-width:560px){
  #root main[class*="_page_"]{
    gap:16px!important;
    padding:14px 11px 22px!important;
  }
  #root main[class*="_page_"] [class*="_sectionHeading_"]{
    margin-bottom:12px!important;
  }
}


/* Salary period and meal-earned separators */
(function(){
  const css=document.createElement("style");
  css.id="mesai-period-meal-separators";
  css.textContent=`
    #root .mt-salary-period-divider{
      border-top:1px solid #dfe6e9!important;
      margin-top:18px!important;padding-top:17px!important;
    }
    #root .mt-meal-total-divider{
      border-bottom:1px solid #dfe6e9!important;
      margin-bottom:15px!important;padding-bottom:14px!important;
    }
    #root .mt-salary-period-divider,
    #root .mt-meal-total-divider{min-width:0}
    @media(max-width:560px){
      #root .mt-salary-period-divider{margin-top:15px!important;padding-top:14px!important}
      #root .mt-meal-total-divider{margin-bottom:12px!important;padding-bottom:12px!important}
    }`;
  document.head.appendChild(css);
  const norm=s=>(s||"").replace(/\\s+/g," ").trim().toLocaleLowerCase("tr");
  function mark(){
    const nodes=document.querySelectorAll("#root h1,#root h2,#root h3,#root h4,[role='heading'],label,strong,span,div");
    for(const el of nodes){
      if(el.children.length>3) continue;
      const t=norm(el.textContent);
      if(t==="maaş dönemi" || t==="maaş dönemi:"){
        const target=el.closest("section,article")||el.parentElement?.parentElement||el.parentElement;
        if(target && !target.classList.contains("mt-salary-period-divider")) target.classList.add("mt-salary-period-divider");
      }
      if(t==="toplam yemek hakedişi" || t.startsWith("toplam yemek hakedişi ")){
        const target=el.closest("section,article")||el.parentElement;
        if(target && !target.classList.contains("mt-meal-total-divider")) target.classList.add("mt-meal-total-divider");
      }
    }
  }
  mark();
  const observer=new MutationObserver(()=>mark());
  observer.observe(document.getElementById("root")||document.body,{childList:true,subtree:true,characterData:true});
  setTimeout(()=>observer.disconnect(),15000);
})();

})();