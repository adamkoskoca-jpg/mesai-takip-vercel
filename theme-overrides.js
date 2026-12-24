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
`;
document.head.append(s);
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
