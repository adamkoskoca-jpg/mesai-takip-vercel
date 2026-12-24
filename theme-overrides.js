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

/* Stable mobile dashboard layout — scoped to the actual app page */
*,*::before,*::after{box-sizing:border-box}
html,body{width:100%;max-width:100%;margin:0;overflow-x:hidden}
#root{width:100%;max-width:100%;overflow-x:clip}
#root main[class*="_page_"]{width:100%;max-width:760px;min-width:0;margin:0 auto;padding:18px 14px 48px;overflow-x:clip}
#root main[class*="_page_"]>*,#root main[class*="_page_"] section{min-width:0;max-width:100%}
#root main[class*="_page_"] [class*="_statsGrid_"]{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%;min-width:0;gap:8px}
#root main[class*="_page_"] [class*="_stat_"]{min-width:0;width:100%;overflow:hidden}
#root main[class*="_page_"] [class*="_stat_"] strong{overflow-wrap:anywhere;word-break:normal}
@media(max-width:560px){
 #root main[class*="_page_"]{padding:16px 12px 88px;gap:14px}
 #root main[class*="_page_"] [class*="_header_"]{gap:8px;flex-wrap:wrap}
 #root main[class*="_page_"] [class*="_sectionHeading_"]{width:100%;min-width:0}
 #root main[class*="_page_"] [class*="_stat_"]{padding:10px 8px}
 #root main[class*="_page_"] [class*="_stat_"] strong{font-size:clamp(14px,4.2vw,19px);letter-spacing:-.3px}
}


/* Consistent spacing, cards and responsive controls */
#root main[class*="_page_"]{gap:16px}
#root main[class*="_page_"]>[class*="_summary_"],
#root main[class*="_page_"]>[class*="_calendarSection_"],
#root main[class*="_page_"]>[class*="_editCard_"]{
 border:1px solid var(--border)!important;border-radius:16px!important;
 box-shadow:0 2px 10px rgba(25,45,65,.045)!important;
}
#root main[class*="_page_"] [class*="_sectionHeading_"]{
 padding-bottom:11px;margin-bottom:13px;border-bottom:1px solid var(--border);
}
#root main[class*="_page_"] [class*="_sectionHeading_"] h2{
 font-size:clamp(19px,4.5vw,22px);line-height:1.2;
}
#root main[class*="_page_"] [class*="_stat_"]{
 border:1px solid var(--border);border-radius:12px;background:var(--card);
}
#root main[class*="_page_"] [class*="_fields_"] input,
#root main[class*="_page_"] [class*="_fields_"] select,
#root main[class*="_page_"] [class*="_fields_"] textarea,
#root ._authForm_14irx_7 input{min-height:42px}
#root main[class*="_page_"] button,
#income-expense-overlay button,#overtime-page-overlay button,
#leave-page-overlay button,#inline-leave-manager button,
#mesai-center button,#mt-shift-panel button{min-height:38px;touch-action:manipulation}
#root main[class*="_page_"] [class*="_tabs_"] button{min-height:40px}
#root main[class*="_page_"] [class*="_dayCell_"]{
 border:1px solid rgba(120,140,160,.12);transition:background-color .15s ease,border-color .15s ease;
}
#root main[class*="_page_"] [class*="_editRow_"],
#root main[class*="_page_"] [class*="_attendance_"]{border-bottom:1px solid var(--border)}
#income-expense-overlay .ie-grid{
 display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;
}
#income-expense-overlay .ie-card{padding:16px!important;margin-bottom:12px}
#income-expense-overlay .ie-card h3,
#leave-page-overlay .lp-card h3,
#overtime-page-overlay #gross-overtime h3{font-size:16px;line-height:1.35}
#income-expense-overlay .ie-stat{
 border:1px solid var(--mt-border)!important;border-radius:12px!important;padding:12px!important;
}
#income-expense-overlay .ie-row{
 display:flex;align-items:center;justify-content:space-between;gap:12px;
 padding:12px 0;border-bottom:1px solid var(--mt-border);
}
#income-expense-overlay .ie-row:last-child{border-bottom:0}
#income-expense-overlay .ie-row>div:first-child{min-width:0;overflow-wrap:anywhere;line-height:1.45}
#income-expense-overlay .ie-row .ie-actions{flex-shrink:0;flex-wrap:wrap;margin:0}
#income-expense-overlay .ie-row .ie-actions button{min-height:34px;padding:7px 10px}
#income-expense-overlay .ie-muted{color:var(--mt-muted)!important}
#leave-page-overlay .lp-card,#overtime-page-overlay #gross-overtime{
 padding:16px!important;margin-bottom:12px;
}
#income-expense-overlay input,#income-expense-overlay select,
#inline-leave-manager input,#inline-leave-manager select,
#inline-leave-manager textarea,#gross-overtime input,#gross-overtime select,
#mt-shift-panel input,#mt-shift-panel select{min-height:42px;box-sizing:border-box}
@media(max-width:560px){
 #income-expense-overlay .ie-grid{grid-template-columns:minmax(0,1fr);gap:10px}
 #income-expense-overlay .ie-row{align-items:flex-start}
 #income-expense-overlay .ie-row .ie-actions{gap:6px}
 #income-expense-overlay .ie-row .ie-actions button{padding:7px 8px}
 #root main[class*="_page_"]>[class*="_summary_"],
 #root main[class*="_page_"]>[class*="_calendarSection_"],
 #root main[class*="_page_"]>[class*="_editCard_"]{border-radius:14px!important}
}
@media(prefers-reduced-motion:reduce){
 #root *,#income-expense-overlay *,#overtime-page-overlay *,#leave-page-overlay *,
 #inline-leave-manager *,#mesai-center *,#mt-shift-panel *{
  scroll-behavior:auto!important;transition:none!important;animation:none!important;
 }
}

`;

document.head.append(s);
})();
/* Yeni tasarım: yalnızca görünüm. Veri, hesaplama ve davranış değişmez. */
(()=>{"use strict";
if(document.getElementById("mesai-a-design"))return;
const s=document.createElement("style");s.id="mesai-a-design";
const P='#root [class*="_page_"]';
s.textContent=`
:root{color-scheme:light}
html,body{background:#fff!important;color:#17212b!important;overflow-x:hidden}
${P}{background:#fff!important;font-family:system-ui,-apple-system,"Segoe UI",sans-serif!important}
${P} h1,${P} h2,${P} h3,${P} [class*="_todayShift_"]{font-family:inherit!important;color:#17212b!important}
${P} [class*="_eyebrow_"]{display:none!important}
${P} [class*="_sectionHeading_"] [class*="_eyebrow_"]{display:block!important;text-transform:none!important;letter-spacing:0!important;font-size:13px!important}
${P} [class*="_todayCard_"]{background:#fff!important;color:#17212b!important;box-shadow:none!important;border:0!important;border-bottom:1px solid #e4e8ec!important;border-radius:0!important;padding:12px 0 16px!important}
${P} [class*="_todayCard_"] *:not(button):not(button *){color:#17212b!important}
${P} [class*="_todayCard_"] [class*="_subtle_"]{color:#66727f!important}
${P} [class*="_shiftIcon_"]{background:#eef6f5!important}
${P} [class*="_todayFooter_"]{border:0!important;flex-wrap:wrap;gap:10px}
${P} [class*="_attendButton_"],${P} [class*="_primaryButton_"]{background:#0f766e!important;color:#fff!important;border:0!important;border-radius:8px!important;min-height:44px}
${P} [class*="_tabs_"]{background:transparent!important;box-shadow:none!important;border-radius:0!important;padding:0!important;column-gap:8px!important;row-gap:10px!important}
${P} [class*="_tabs_"] button{background:#fff!important;color:#17212b!important;border:1px solid #dfe4e8!important;border-radius:8px!important;box-shadow:none!important;min-height:44px}
${P} [class*="_tabs_"] [class*="_activeTab_"]{color:#0f766e!important;border-color:#0f766e!important;background:#eef6f5!important}
${P} [class*="_period_"]{background:transparent!important;padding:4px 0!important}
${P} [class*="_period_"] input{min-width:0;background:#fff!important;border:1px solid #dfe4e8!important}
${P} [class*="_statsGrid_"]{gap:0!important;border-top:1px solid #e4e8ec;border-bottom:1px solid #e4e8ec}
${P} [class*="_stat_"]{border:0!important;border-radius:0!important;box-shadow:none!important;background:#fff!important;text-align:left!important;align-items:flex-start!important;padding:12px 4px!important;min-height:80px}
${P} [class*="_stat_"]+[class*="_stat_"]{border-left:1px solid #e4e8ec!important;padding-left:16px!important}
${P} [class*="_stat_"] strong{font-size:clamp(14px,4.2vw,19px)!important;line-height:1.2!important;color:#17212b!important}
${P} [class*="_total_"] strong{color:#0f766e!important}
${P} [class*="_calendarSection_"]{border:0!important;box-shadow:none!important;padding:8px 0!important;background:#fff!important}
${P} [class*="_dayCell_"]{border:1px solid transparent!important;border-radius:6px!important;box-shadow:none!important;min-width:0}
${P} .calendar-regular{background:#f4f6f7!important;color:#17212b!important}
${P} .calendar-weekend{background:#fdf0f0!important;color:#9b2c2c!important}
${P} [class*="_selected_"]{border:2px solid #0f766e!important}
${P} .calendar-legend-regular{background:#f4f6f7!important;border-color:#c9d1d8!important}
${P} [class*="_editCard_"]{box-shadow:none!important;border:1px solid #e4e8ec!important;border-radius:10px!important}
:root{--mt-brand:#0f766e!important;--mt-brand-strong:#0b5c56!important;--mt-brand-soft:#eef6f5!important;--mt-bg:#fff!important;--mt-border:#e4e8ec!important;--mt-primary:#0f766e!important;--mt-primary-hover:#0b5c56!important}
#root [class*="_page_"] section[class*="_calendarSection_"]{border:none!important;border-radius:0!important;outline:0!important}
${P} [class*="_sectionHeading_"]{text-align:left!important;justify-content:flex-start!important;align-items:flex-start!important}
#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head{box-shadow:none!important}
@media(min-width:900px){${P}{max-width:760px!important;margin-inline:auto!important}}
`;
document.head.appendChild(s);
})();


/* Final visual rhythm pass: typography, spacing and alignment only. */
(()=>{"use strict";
if(document.getElementById("mesai-final-rhythm"))return;
const s=document.createElement("style");s.id="mesai-final-rhythm";
const P='#root main[class*="_page_"]';
s.textContent=`
:root{
 --mt-font:system-ui,-apple-system,"Segoe UI",sans-serif;
 --mt-text:#17212b;--mt-muted:#66727f;--mt-line:#e4e8ec;
 --mt-accent:#0f766e;--mt-soft:#eef6f5;
}
html,body,#root{font-family:var(--mt-font)!important}
${P}{
 width:min(100%,760px)!important;margin-inline:auto!important;
 padding:18px 16px 48px!important;gap:18px!important;
 color:var(--mt-text)!important;font-size:14px!important;line-height:1.45!important;
}
${P} h1{font-size:22px!important;line-height:1.2!important;font-weight:700!important;letter-spacing:-.45px!important;margin:0!important}
${P} h2{font-size:18px!important;line-height:1.3!important;font-weight:700!important;letter-spacing:-.2px!important;margin:0!important}
${P} h3{font-size:15px!important;line-height:1.35!important;font-weight:650!important;margin:0!important}
${P} p{font-size:13px;line-height:1.5}
${P} [class*="_sectionHeading_"]{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:10px!important;margin:0 0 12px!important;padding:0 0 10px!important;border-bottom:1px solid var(--mt-line)!important}
${P} [class*="_sectionHeading_"] h2{min-width:0}
${P} [class*="_summary_"],${P} [class*="_calendarSection_"],${P} [class*="_editCard_"]{min-width:0!important}
${P} [class*="_summary_"]{padding:16px!important}
${P} [class*="_statsGrid_"]{width:100%!important;min-width:0!important}
${P} [class*="_stat_"]{min-width:0!important;padding:12px 10px!important;gap:5px!important}
${P} [class*="_stat_"] strong{font-size:clamp(15px,4vw,19px)!important;line-height:1.2!important;font-weight:700!important;letter-spacing:-.25px!important;white-space:normal!important}
${P} [class*="_stat_"] span,${P} [class*="_stat_"] small,${P} [class*="_statLabel_"]{font-size:12px!important;line-height:1.35!important;color:var(--mt-muted)!important}
${P} [class*="_todayCard_"]{padding:14px 0 16px!important}
${P} [class*="_todayShift_"]{font-size:19px!important;line-height:1.25!important;font-weight:700!important}
${P} [class*="_tabs_"]{display:flex!important;align-items:stretch!important;gap:8px!important;margin:0!important}
${P} [class*="_tabs_"] button{min-height:40px!important;padding:8px 12px!important;font-size:13px!important;font-weight:600!important;line-height:1.2!important}
${P} button{font-family:inherit!important;font-size:13px!important;line-height:1.25!important;font-weight:600!important}
${P} input,${P} select,${P} textarea{font:inherit!important;font-size:14px!important;line-height:1.3!important;min-width:0!important;min-height:42px!important;padding:9px 11px!important;border-radius:9px!important}
${P} label{font-size:12px!important;line-height:1.35!important;font-weight:600!important;color:#475569!important}
${P} [class*="_fields_"]{gap:10px!important}
${P} [class*="_editRow_"],${P} [class*="_attendance_"]{gap:10px!important;padding-block:10px!important}
${P} [class*="_calendarSection_"]{padding:14px 0!important}
${P} [class*="_dayCell_"]{min-height:38px!important;font-size:12px!important;line-height:1.2!important}
#income-expense-overlay,#overtime-page-overlay,#leave-page-overlay,#inline-leave-manager,#mesai-center,#mt-shift-panel{font-family:var(--mt-font)!important;font-size:14px!important;line-height:1.45!important}
#income-expense-overlay h1,#overtime-page-overlay h1,#leave-page-overlay h1{font-size:21px!important;line-height:1.2!important}
#income-expense-overlay h2,#overtime-page-overlay h2,#leave-page-overlay h2{font-size:18px!important;line-height:1.3!important}
#income-expense-overlay h3,#overtime-page-overlay h3,#leave-page-overlay h3{font-size:15px!important;line-height:1.35!important}
#income-expense-overlay label,#overtime-page-overlay label,#leave-page-overlay label{font-size:12px!important;line-height:1.35!important;font-weight:600!important}
#income-expense-overlay input,#income-expense-overlay select,#overtime-page-overlay input,#overtime-page-overlay select,#leave-page-overlay input,#leave-page-overlay select{font:inherit!important;min-height:42px!important;padding:9px 11px!important}
#income-expense-overlay button,#overtime-page-overlay button,#leave-page-overlay button{font-size:13px!important;line-height:1.25!important}
#income-expense-overlay .ie-card,#leave-page-overlay .lp-card,#overtime-page-overlay #gross-overtime{padding:15px!important}
#income-expense-overlay .ie-grid{gap:10px!important}
#income-expense-overlay .ie-row{gap:10px!important;padding:11px 0!important}
@media(max-width:560px){
 ${P}{padding:14px 12px 88px!important;gap:15px!important}
 ${P} [class*="_summary_"]{padding:13px!important}
 ${P} [class*="_sectionHeading_"]{margin-bottom:10px!important;padding-bottom:9px!important}
 ${P} [class*="_stat_"]{padding:10px 8px!important}
 ${P} [class*="_stat_"] strong{font-size:clamp(14px,4vw,17px)!important}
 ${P} [class*="_tabs_"]{flex-wrap:wrap!important}
 ${P} [class*="_tabs_"] button{flex:1 1 auto!important}
 #income-expense-overlay .ie-card,#leave-page-overlay .lp-card,#overtime-page-overlay #gross-overtime{padding:13px!important}
}
`;
document.head.appendChild(s);
})();


/* Clear section separation: visual dividers and consistent vertical rhythm. */
(()=>{"use strict";
if(document.getElementById("mesai-section-separators"))return;
const s=document.createElement("style");s.id="mesai-section-separators";
s.textContent=`
#root main[class*="_page_"]{
 display:flex!important;flex-direction:column!important;gap:18px!important;
}
#root main[class*="_page_"]>[class*="_todayCard_"],
#root main[class*="_page_"]>[class*="_summary_"],
#root main[class*="_page_"]>[class*="_calendarSection_"],
#root main[class*="_page_"]>[class*="_editCard_"]{
 position:relative;min-width:0!important;width:100%!important;
 margin:0!important;padding:16px!important;
 border:1px solid #e1e7ec!important;border-radius:14px!important;
 background:#fff!important;box-shadow:0 2px 8px rgba(23,43,62,.045)!important;
}
#root main[class*="_page_"]>[class*="_summary_"]+[class*="_calendarSection_"],
#root main[class*="_page_"]>[class*="_calendarSection_"]+[class*="_editCard_"]{
 margin-top:0!important;
}
#root main[class*="_page_"] [class*="_sectionHeading_"]{
 display:flex!important;align-items:center!important;justify-content:space-between!important;
 gap:12px!important;padding:0 0 11px!important;margin:0 0 13px!important;
 border-bottom:1px solid #dfe6eb!important;
}
#root main[class*="_page_"] [class*="_sectionHeading_"] h2{
 margin:0!important;font-size:17px!important;line-height:1.3!important;
}
#root main[class*="_page_"] [class*="_statsGrid_"]{
 padding:0 0 2px!important;border-top:0!important;border-bottom:0!important;
}
#root main[class*="_page_"] [class*="_stat_"]{
 background:#f8fafb!important;border:1px solid #e6ebef!important;
 border-radius:10px!important;padding:12px 10px!important;
}
#root main[class*="_page_"] [class*="_stat_"]+[class*="_stat_"]{
 border-left:1px solid #e6ebef!important;padding-left:10px!important;
}
#root main[class*="_page_"] [class*="_period_"]{
 padding:12px!important;margin:0 0 12px!important;
 background:#f8fafb!important;border:1px solid #e6ebef!important;border-radius:10px!important;
}
#root main[class*="_page_"] [class*="_tabs_"]{
 padding:0 0 12px!important;margin:0 0 2px!important;
 border-bottom:1px solid #e1e7ec!important;
}
#root main[class*="_page_"] [class*="_editRow_"],
#root main[class*="_page_"] [class*="_attendance_"]{
 padding:12px 0!important;border-bottom:1px solid #e9edf0!important;
}
#root main[class*="_page_"] [class*="_editRow_"]:last-child,
#root main[class*="_page_"] [class*="_attendance_"]:last-child{border-bottom:0!important}
#income-expense-overlay .ie-card,#leave-page-overlay .lp-card,
#overtime-page-overlay #gross-overtime,#inline-leave-manager{
 margin:0 0 14px!important;border:1px solid #e1e7ec!important;
 border-radius:14px!important;box-shadow:0 2px 8px rgba(23,43,62,.045)!important;
}
#income-expense-overlay .ie-card h2,#income-expense-overlay .ie-card h3,
#leave-page-overlay .lp-card h2,#leave-page-overlay .lp-card h3,
#overtime-page-overlay #gross-overtime h2,#overtime-page-overlay #gross-overtime h3{
 padding-bottom:9px!important;margin-bottom:11px!important;border-bottom:1px solid #e5eaee!important;
}
#income-expense-overlay .ie-grid{gap:12px!important}
#income-expense-overlay .ie-stat{min-width:0!important}
@media(max-width:560px){
 #root main[class*="_page_"]{gap:13px!important;padding:12px 10px 88px!important}
 #root main[class*="_page_"]>[class*="_todayCard_"],
 #root main[class*="_page_"]>[class*="_summary_"],
 #root main[class*="_page_"]>[class*="_calendarSection_"],
 #root main[class*="_page_"]>[class*="_editCard_"]{padding:13px!important;border-radius:12px!important}
 #root main[class*="_page_"] [class*="_sectionHeading_"]{padding-bottom:9px!important;margin-bottom:10px!important}
}
`;
document.head.appendChild(s);
})();
