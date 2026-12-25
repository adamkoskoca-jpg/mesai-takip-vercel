(()=>{"use strict";
if(document.getElementById("mesai-unified-theme"))return;
const s=document.createElement("style");s.id="mesai-unified-theme";
s.textContent=`
:root{
 --mt-brand:#2f5f8f;--mt-brand-strong:#12314e;--mt-brand-soft:#e8eff6;
 --mt-bg:#f6f9fd;--mt-card:#fff;--mt-border:#d8e0e8;--mt-text:#1d2937;--mt-muted:#667587;
 --mt-primary:#3f73a8;--mt-primary-hover:#356596;--mt-radius:14px;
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
/* blue-white: floating buttons follow the brand blue instead of teal */
#mesai-ai-launcher,#mesai-ai-head,.mesai-pwa-install,.mesai-pwa-close,.mesai-weekly-enable{background:var(--mt-primary)!important;border-color:var(--mt-primary)!important}
#mesai-ai-launcher:hover{background:var(--mt-primary-hover)!important}
/* login: keep the install button below the card instead of on top of its text */
[class*="_authPage_"]{padding-bottom:84px!important;box-sizing:border-box}
[class*="_authPage_"]~.mesai-pwa-install,body:has([class*="_authPage_"]) .mesai-pwa-install{bottom:calc(18px + env(safe-area-inset-bottom))}
`;
document.head.append(s);

s.textContent += `
/* Mark today's date clearly in the calendar without changing shift colors. */
#root .calendar-today{
  position:relative!important;outline:2px solid #245f96!important;outline-offset:-3px!important;
  background:#eaf3fc!important;color:#173f63!important;font-weight:800!important;
}
#root .calendar-today-label{
  display:block!important;margin-top:2px!important;color:#174f80!important;
  font-size:9px!important;font-style:normal!important;font-weight:800!important;line-height:1.1!important;
}
`;


s.textContent += `
/* ===== Section headings, the only rule set. Edit here; do not append another block. =====
   Eyebrow + title are centered on the card. A trailing icon sits at the right edge and
   the title gets equal padding on both sides, so the icon never pushes it off-center. */
#root [class*="_sectionHeading_"]{
  display:block!important;position:relative!important;width:100%!important;
  box-sizing:border-box!important;text-align:center!important;
}
#root [class*="_sectionHeading_"] > div:first-child{
  display:block!important;width:100%!important;min-width:0!important;margin:0!important;
  padding:0!important;box-sizing:border-box!important;text-align:center!important;
}
#root [class*="_sectionHeading_"]:has(> svg) > div:first-child{padding:0 30px!important}
#root [class*="_sectionHeading_"] > div:first-child > span,
#root [class*="_sectionHeading_"] > div:first-child > h2{
  display:block!important;width:100%!important;text-align:center!important;
  overflow-wrap:anywhere!important;text-wrap:balance;
}
#root [class*="_sectionHeading_"] > div:first-child > span{margin:0 auto!important}
#root [class*="_sectionHeading_"] > div:first-child > h2{margin:3px auto 0!important}
#root [class*="_sectionHeading_"] > svg{
  position:absolute!important;right:0!important;top:50%!important;transform:translateY(-50%)!important;
}
#root [class*="_sectionHeading_"] > [class*="_selectedPill_"]{display:none!important}
/* Date row / month navigation under a title uses the full card width. */
#root [class*="_sectionHeading_"] > div:not(:first-child){
  width:100%!important;max-width:100%!important;box-sizing:border-box!important;
}
/* Day popup: close button on its own line at the top right, title centered below it. */
#root [class*="_sectionHeading_"]:has(> button){padding-top:48px!important}
#root [class*="_sectionHeading_"] > button{
  display:inline-flex!important;position:absolute!important;top:0!important;right:0!important;
  left:auto!important;bottom:auto!important;transform:none!important;z-index:2!important;
  width:auto!important;min-width:76px!important;height:40px!important;margin:0!important;
  padding:10px 16px!important;background:#edf4fa!important;color:#425466!important;
  border:1px solid #d4e0ea!important;border-radius:10px!important;font-size:14px!important;font-weight:700!important;
}
#root section > h2{text-align:center!important}

/* ===== Form fields: two equal columns. ===== */
#root [class*="_summary_"] [class*="_fields_"],
#root [class*="_editCard_"] [class*="_fields_"]{
  display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;
  gap:10px!important;align-items:end!important;width:100%!important;
}
#root [class*="_summary_"] [class*="_fields_"] > label,
#root [class*="_editCard_"] [class*="_fields_"] > label{min-width:0!important;width:100%!important}
#root [class*="_summary_"] [class*="_fields_"] input,
#root [class*="_editCard_"] [class*="_fields_"] input,
#root [class*="_editCard_"] [class*="_fields_"] select{
  min-width:0!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important;
}

/* ===== Report / backup buttons centered. ===== */
#root [class*="_exportButtons_"]{
  display:flex!important;flex-wrap:wrap!important;justify-content:center!important;
  align-items:center!important;width:100%!important;gap:10px!important;
}
#root [class*="_exportButtons_"] > button,
#root [class*="_exportButtons_"] > label{
  display:inline-flex!important;align-items:center!important;justify-content:center!important;text-align:center!important;
}

/* ===== Equal spacing: every card on a page is separated only by the page gap. ===== */
#root [class*="_page_"] > section,#root [class*="_page_"] > .mce-extra{margin-top:0!important;margin-bottom:0!important}

/* ===== Notification manager: the app is light-only, so it ignores the phone's dark mode. ===== */
#root .mesai-weekly-box{background:transparent!important;color:var(--foreground,#1d2937)!important}
#root .mesai-notify-manager{display:flex!important;justify-content:flex-end!important;align-items:center!important;position:static!important}
#root .mesai-notify-manager > button{position:static!important;transform:none!important}

/* Install button sits above the assistant button instead of on top of it. */
body:not(:has([class*="_authPage_"])) .mesai-pwa-install{bottom:calc(142px + env(safe-area-inset-bottom))!important}
`;
})();