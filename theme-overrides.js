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
/* MODERN MAVİ — genel uygulama teması */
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
#mesai-ai-launcher{background:#1769c2!important;color:#fff!important;box-shadow:0 6px 22px rgba(23,105,194,.3)!important}
#mesai-ai-launcher:hover{background:#0b4f94!important}
#mesai-ai-head{background:#0b4f94!important}
#mesai-ai-shortcuts button{background:#edf4fc!important;color:#1559a5!important;border-color:#cfe0f3!important}
#mesai-ai-send{background:#1769c2!important}
#mesai-ai-input:focus{border-color:#1769c2!important;box-shadow:0 0 0 2px rgba(23,105,194,.14)!important}

/* Maaş dönemi etiketi ile Aylık özet başlığını aynı sol çizgiye hizala. */
#root .mt-payroll-period-heading>div:first-child{
 display:flex!important;flex-direction:column!important;align-items:flex-start!important;
 justify-content:flex-start!important;width:100%!important;min-width:0!important;
 gap:3px!important;text-align:left!important;
}
#root .mt-payroll-period-heading>div:first-child>[class*="eyebrow"],
#root .mt-payroll-period-heading>div:first-child h2{
 display:block!important;width:100%!important;max-width:100%!important;
 margin:0!important;padding:0!important;text-align:left!important;
 align-self:flex-start!important;transform:none!important;
}
#root .mt-payroll-period-heading>div:first-child h2{
 line-height:1.25!important;
}
/* Maaş ve yemek dönemi başlıkları ile tarih aralıklarını aynı hizada, alt alta göster. */
#root .mt-payroll-period-heading,
#root .mt-meal-period-heading{
 display:flex!important;flex-direction:column!important;align-items:stretch!important;
 justify-content:flex-start!important;gap:9px!important;width:100%!important;
 box-sizing:border-box!important;margin:0!important;padding:0 0 14px!important;
 text-align:left!important;
}
#root .mt-meal-period-heading{
 margin-top:15px!important;padding-top:15px!important;
 border-top:1px solid #e2ebf5!important;
}
#root .mt-payroll-period-heading>div,
#root .mt-meal-period-heading>div{
 display:block!important;width:100%!important;min-width:0!important;
 text-align:left!important;
}
#root .mt-payroll-period-heading [class*="period"],
#root .mt-meal-period-heading [class*="period"]{
 display:flex!important;align-items:center!important;justify-content:flex-start!important;
 flex-wrap:nowrap!important;gap:10px!important;width:100%!important;min-width:0!important;
 margin:7px 0 0!important;box-sizing:border-box!important;
}
#root .mt-payroll-period-heading [class*="period"] input,
#root .mt-meal-period-heading [class*="period"] input{
 flex:1 1 0!important;width:0!important;min-width:0!important;max-width:none!important;
 box-sizing:border-box!important;padding:10px 9px!important;
 border:1px solid #cbdced!important;border-radius:9px!important;
 background:#f8fbff!important;color:#183b5b!important;font-size:14px!important;
}
#root .mt-payroll-period-heading [class*="period"] span,
#root .mt-meal-period-heading [class*="period"] span{
 flex:0 0 auto!important;color:#66809b!important;font-weight:700!important;
}
#root .mt-payroll-period-heading [class*="eyebrow"],
#root .mt-meal-period-heading [class*="eyebrow"]{
 display:block!important;margin:0 0 3px!important;text-align:left!important;
}
#root .mt-payroll-period-heading h2{margin:2px 0 0!important;text-align:left!important}
@media(max-width:560px){
 #root .mt-payroll-period-heading,
 #root .mt-meal-period-heading{gap:7px!important}
 #root .mt-payroll-period-heading [class*="period"],
 #root .mt-meal-period-heading [class*="period"]{gap:7px!important}
 #root .mt-payroll-period-heading [class*="period"] input,
 #root .mt-meal-period-heading [class*="period"] input{font-size:12px!important;padding:9px 5px!important}
}
/* Özet kartlarındaki tüm metinleri ve rakamları aynı dikey akışta hizala. */
#root [class*="_summary_"] [class*="_statsGrid_"]{align-items:stretch!important}
#root [class*="_summary_"] [class*="_stat_"]{
 display:flex!important;flex-direction:column!important;align-items:flex-start!important;
 justify-content:space-between!important;gap:8px!important;text-align:left!important;
 min-height:76px!important;box-sizing:border-box!important;
}
#root [class*="_summary_"] [class*="_stat_"]>span{
 display:block!important;width:100%!important;min-height:2.4em!important;
 margin:0!important;line-height:1.3!important;text-align:left!important;
 font-size:12px!important;overflow-wrap:anywhere!important;
}
#root [class*="_summary_"] [class*="_stat_"]>strong{
 display:block!important;width:100%!important;margin:0!important;
 line-height:1.25!important;text-align:left!important;font-size:20px!important;
 font-variant-numeric:tabular-nums!important;overflow-wrap:anywhere!important;
}
#root [class*="_summary_"] [class*="_total_"]{
 display:flex!important;align-items:center!important;justify-content:space-between!important;
 flex-wrap:nowrap!important;gap:12px!important;width:100%!important;
 box-sizing:border-box!important;text-align:left!important;
}
#root [class*="_summary_"] [class*="_total_"]>div{
 display:flex!important;align-items:center!important;gap:8px!important;
 min-width:0!important;line-height:1.35!important;
}
#root [class*="_summary_"] [class*="_total_"]>strong{
 flex:0 0 auto!important;margin:0!important;text-align:right!important;
 white-space:nowrap!important;font-size:clamp(16px,4vw,20px)!important;
 font-variant-numeric:tabular-nums!important;
}
@media(max-width:380px){
 #root [class*="_summary_"] [class*="_stat_"]{padding:10px!important;min-height:72px!important}
 #root [class*="_summary_"] [class*="_stat_"]>span{font-size:11px!important}
 #root [class*="_summary_"] [class*="_stat_"]>strong{font-size:18px!important}
 #root [class*="_summary_"] [class*="_total_"]{gap:7px!important}
}

/* Yalnızca yemek parası tarih aralığının altındaki ayraç kaldırılır. */
#root .mt-meal-period-heading{border-bottom:0!important;box-shadow:none!important}
#root .mt-meal-period-heading::after{content:none!important;display:none!important}
#root .mt-meal-period-heading+.mt-meal-period-separator{display:none!important}

@media(max-width:560px){
 #income-expense-overlay main,#overtime-page-overlay .op-body,#leave-page-overlay main{padding:12px!important}
 #income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime{padding:14px!important}
 #mesai-center main{padding:12px 10px 88px!important}
}
`;


/* MOBİL DÜZEN — dar ekranlarda yatay taşmayı ve sıkışmayı önle. */
s.textContent += `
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
#root .mt-payroll-period-heading,#root .mt-meal-period-heading{
 min-width:0!important;box-sizing:border-box!important;
}
#root .mt-payroll-period-heading [class*="period"],
#root .mt-meal-period-heading [class*="period"]{max-width:100%!important}
#root .mt-payroll-period-heading [class*="period"] input,
#root .mt-meal-period-heading [class*="period"] input{
 min-width:0!important;max-width:100%!important;flex:1 1 0!important;
}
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
 #root .mt-payroll-period-heading,#root .mt-meal-period-heading{
  padding-bottom:12px!important;gap:7px!important;
 }
 #root .mt-payroll-period-heading [class*="period"],
 #root .mt-meal-period-heading [class*="period"]{gap:6px!important}
 #root .mt-payroll-period-heading [class*="period"] input,
 #root .mt-meal-period-heading [class*="period"] input{
  font-size:12px!important;padding:9px 6px!important;
 }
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
 #root .mt-payroll-period-heading [class*="period"],
 #root .mt-meal-period-heading [class*="period"]{gap:4px!important}
 #root .mt-payroll-period-heading [class*="period"] input,
 #root .mt-meal-period-heading [class*="period"] input{font-size:11px!important;padding:8px 4px!important}
 #root [class*="_total_"]>strong{font-size:14px!important}
}
`;

const markMealPeriodHeading=()=>{
 document.querySelectorAll('#root [class*="sectionHeading"]').forEach(el=>{
  const label=el.querySelector('[class*="eyebrow"]');
  if(!label)return;
  const text=label.textContent.trim();
  if(text==="MAAŞ DÖNEMİ")el.classList.add("mt-payroll-period-heading");
  if(text==="YEMEK PARASI TARİH ARALIĞI"){
   el.classList.add("mt-meal-period-heading");
   const next=el.nextElementSibling;
   if(next&&(next.tagName==="HR"||next.getAttribute("role")==="separator"))next.classList.add("mt-meal-period-separator");
  }
 });
};
markMealPeriodHeading();
if(document.body)new MutationObserver(markMealPeriodHeading).observe(document.body,{childList:true,subtree:true});

document.head.append(s);
})();