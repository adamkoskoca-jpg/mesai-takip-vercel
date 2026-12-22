(()=>{"use strict";
if(document.getElementById("mesai-unified-theme"))return;
const s=document.createElement("style");s.id="mesai-unified-theme";
s.textContent=`
:root{
 --mt-brand:#183b5b;--mt-brand-strong:#12314e;--mt-brand-soft:#e8eff6;
 --mt-bg:#f4f6f8;--mt-card:#fff;--mt-border:#d8e0e8;--mt-text:#1d2937;--mt-muted:#667587;
 --mt-primary:#245783;--mt-primary-hover:#19466e;--mt-radius:14px;
}
body{background:var(--background,var(--mt-bg));color:var(--foreground,var(--mt-text))}
#root button:not([class*="dayCell"]):not([class*="choice"]):not([role="switch"]),
#income-expense-overlay button,#overtime-page-overlay button,#leave-page-overlay button,
#inline-leave-manager button,#mesai-center button,#mt-shift-panel button{
 font-family:var(--font-family-base,system-ui,-apple-system,Segoe UI,sans-serif);
 border-radius:10px;transition:background-color .16s ease,border-color .16s ease,box-shadow .16s ease,transform .16s ease;
}
#root button:focus-visible,#income-expense-overlay button:focus-visible,#overtime-page-overlay button:focus-visible,
#leave-page-overlay button:focus-visible,#inline-leave-manager button:focus-visible,#mesai-center button:focus-visible,
#mt-shift-panel button:focus-visible{outline:3px solid #8fb5d5;outline-offset:2px}
#income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{
 background:var(--mt-bg)!important;color:var(--mt-text)!important;
 font-family:var(--font-family-base,system-ui,-apple-system,Segoe UI,sans-serif)!important;
}
#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{
 background:var(--mt-brand)!important;color:#fff!important;box-shadow:0 3px 14px #102b451a!important;
}
#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,
#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel{
 background:var(--mt-card)!important;color:var(--mt-text)!important;
 border:1px solid var(--mt-border)!important;border-radius:var(--mt-radius)!important;
 box-shadow:0 3px 14px #102b450d!important;
}
#income-expense-overlay .ie-stat,#gross-overtime .got-result,#inline-leave-manager .ilm-calendar,
#mesai-center .status,#mesai-center .day,#mesai-center .secondary,
#income-expense-overlay .ie-secondary,#inline-leave-manager .ilm-secondary{
 background:var(--mt-brand-soft)!important;color:var(--mt-brand)!important;border-color:#d4e0eb!important;
}
#income-expense-overlay label,#inline-leave-manager label,#mesai-center label,#gross-overtime label{color:var(--mt-text)!important}
#income-expense-overlay input,#income-expense-overlay select,#inline-leave-manager input,
#inline-leave-manager select,#inline-leave-manager textarea,#gross-overtime input,#gross-overtime select,
#mesai-center input,#mesai-center select,#mesai-center textarea,#mt-shift-panel input,#mt-shift-panel select{
 background:#fff!important;color:#1d2937!important;border:1px solid #cbd5df!important;border-radius:9px!important;
}
#income-expense-overlay input:focus,#income-expense-overlay select:focus,#inline-leave-manager input:focus,
#inline-leave-manager select:focus,#inline-leave-manager textarea:focus,#gross-overtime input:focus,
#gross-overtime select:focus,#mesai-center input:focus,#mesai-center select:focus,#mesai-center textarea:focus,
#mt-shift-panel input:focus,#mt-shift-panel select:focus{outline:0!important;border-color:#6c94b8!important;box-shadow:0 0 0 3px #24578320!important}
#income-expense-overlay .ie-primary,#overtime-page-overlay #gross-overtime button,
#inline-leave-manager .ilm-primary,#mesai-center .primary,#mt-shift-save,
#overtime-page-open,#income-expense-open,#leave-page-open,#mesai-center-launcher{
 background:var(--mt-primary)!important;color:#fff!important;border:1px solid var(--mt-primary)!important;
 border-radius:10px!important;font-weight:700!important;box-shadow:0 2px 5px #173d5b18!important;
}
#income-expense-overlay .ie-primary:hover,#inline-leave-manager .ilm-primary:hover,
#mesai-center .primary:hover,#mt-shift-save:hover,#overtime-page-open:hover,
#income-expense-open:hover,#leave-page-open:hover,#mesai-center-launcher:hover{
 background:var(--mt-primary-hover)!important;transform:translateY(-1px)
}
#income-expense-overlay .ie-secondary,#inline-leave-manager .ilm-secondary,#mesai-center .secondary,
#mt-shift-close,#overtime-page-back,#income-expense-overlay .ie-head button,#overtime-page-overlay .op-head button,
#leave-page-overlay .lp-head button{
 background:#fff!important;color:var(--mt-brand)!important;border:1px solid var(--mt-border)!important;
}
#income-expense-overlay .ie-danger,#inline-leave-manager .ilm-danger,#mesai-center .danger{
 background:#fff1f0!important;color:#a43a34!important;border:1px solid #f0c9c5!important;
}
#income-expense-overlay .ie-message,#mesai-center .status{background:#edf3f8!important;color:#234e73!important}
#income-expense-overlay .ie-income{color:#28704e!important}#income-expense-overlay .ie-expense{color:#a43a34!important}
#mesai-center .head{background:var(--mt-brand)!important}
#mesai-center .nav button{background:#ffffff16!important;color:#fff!important;border:1px solid #ffffff50!important}
#mesai-center .nav button.active{background:#fff!important;color:var(--mt-brand)!important}
#mesai-center .bar{background:#527da3!important}
#mt-shift-overlay{background:#102b4577!important;backdrop-filter:blur(3px)}
#mt-shift-panel{border-radius:16px!important}
#gross-overtime .got-result{background:var(--mt-brand-soft)!important}
#gross-overtime .got-total{color:var(--mt-brand)!important}
#root [class*="tabs"] button{border-radius:9px}
#root [class*="activeTab"]{color:var(--mt-brand)!important}
#inline-leave-manager .ilm-day{background:#eef2f6!important;color:#34465a!important}
#inline-leave-manager .ilm-day.ilm-leave,#mesai-center .day.leave{background:#e5edf6!important;color:#234e73!important;border-color:#b7cadd!important}
#inline-leave-manager .ilm-day.ilm-today,#mesai-center .day.today{outline:2px solid #527da3!important}
@media(max-width:560px){
 #income-expense-overlay main,#overtime-page-overlay .op-body,#leave-page-overlay main{padding:12px!important}
 #income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime{padding:14px!important}
 #mesai-center main{padding:12px 10px 88px!important}
}
/* Mobil üst başlık: uygulama adı ve aksiyonlar tek satırda kalır. */
@media(max-width:640px){
 [class*="_header_14irx_1"]{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;width:100%!important;min-width:0!important}
 [class*="_header_14irx_1"]>div:first-child{flex:0 0 auto!important;min-width:max-content!important;width:max-content!important}
 [class*="_header_14irx_1"] h1{white-space:nowrap!important;word-break:keep-all!important;overflow-wrap:normal!important;font-size:clamp(25px,7vw,29px)!important}
 [class*="_headerActions_14irx_10"]{display:flex!important;flex:0 0 auto!important;flex-wrap:nowrap!important;align-items:center!important;gap:6px!important}
 [class*="_headerActions_14irx_10"] button{white-space:nowrap!important;word-break:keep-all!important;padding-left:10px!important;padding-right:10px!important}
 /* Maaş dönemi: iki tarih seçici ve aradaki çizgi aynı satırda. */
 [class*="_summary_14irx_1"] [class*="_sectionHeading_14irx_1"]{display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;align-items:center!important;justify-content:space-between!important;gap:8px!important}
 [class*="_summary_14irx_1"] [class*="_sectionHeading_14irx_1"]>div:first-child{flex:0 0 31%!important;min-width:112px!important}
 [class*="_summary_14irx_1"] [class*="_sectionHeading_14irx_1"] h2{font-size:clamp(19px,5.4vw,22px)!important;line-height:1.05!important}
 [class*="_summary_14irx_1"] [class*="_period_14irx_1"]{display:flex!important;flex:1 1 0!important;min-width:0!important;width:auto!important;max-width:68%!important;align-items:center!important;justify-content:center!important;flex-wrap:nowrap!important;gap:5px!important;white-space:nowrap!important;padding:7px 6px!important}
 [class*="_summary_14irx_1"] [class*="_period_14irx_1"] input[type="date"]{display:block!important;flex:1 1 0!important;width:1%!important;min-width:0!important;max-width:50%!important;box-sizing:border-box!important;padding:7px 4px!important;font-size:12px!important}
 [class*="_summary_14irx_1"] [class*="_period_14irx_1"]>span{flex:0 0 auto!important}
}

`;
document.head.append(s);
})();