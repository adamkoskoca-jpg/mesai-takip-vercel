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

/* Header and app controls spacing */
#root header h1,#root [class*="header"] h1,#root [class*="Header"] h1,
#root [class*="brand"],#root [class*="Brand"],#root [class*="appTitle"],#root [class*="AppTitle"]{
 text-align:center!important;color:var(--mt-brand)!important;margin:12px auto 18px!important;
 padding:10px 16px!important;max-width:100%;line-height:1.4!important;overflow-wrap:anywhere;box-sizing:border-box;
}
#root header,#root [class*="header"],#root [class*="Header"],#root [class*="topbar"],#root [class*="Topbar"]{
 box-sizing:border-box;min-width:0;padding-inline:14px!important;
}
#root nav,#root [role="navigation"],#root [class*="nav"],#root [class*="Nav"],
#root [class*="toolbar"],#root [class*="Toolbar"]{
 display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px!important;padding:12px 14px!important;
}
#root nav button,#root [role="navigation"] button,#root [class*="nav"] button,
#root [class*="Nav"] button,#root [class*="toolbar"] button,#root [class*="Toolbar"] button{
 margin:3px!important;min-height:40px;white-space:normal;
}
#root main,#root [class*="page"],#root [class*="Page"],#root [class*="section"],#root [class*="Section"]{min-width:0}
#root main>*+*,#root [class*="page"]>*+*,#root [class*="Page"]>*+*,
#root [class*="section"]>*+*,#root [class*="Section"]>*+*{margin-top:14px}
#root [class*="grid"],#root [class*="Grid"],#root [class*="shortcut"],#root [class*="Shortcut"],
#root [class*="app-list"],#root [class*="AppList"]{gap:14px!important}
#root [class*="card"],#root [class*="Card"],#root [class*="tile"],#root [class*="Tile"]{min-width:0;box-sizing:border-box}
@media(max-width:560px){
 #root header h1,#root [class*="header"] h1,#root [class*="Header"] h1,
 #root [class*="brand"],#root [class*="Brand"],#root [class*="appTitle"],#root [class*="AppTitle"]{
  margin:10px auto 16px!important;padding:10px 14px!important;font-size:clamp(20px,5.5vw,26px)!important;
 }
 #root nav,#root [role="navigation"],#root [class*="nav"],#root [class*="Nav"],
 #root [class*="toolbar"],#root [class*="Toolbar"]{gap:9px!important;padding:10px!important}
 #root nav button,#root [role="navigation"] button,#root [class*="nav"] button,#root [class*="Nav"] button{margin:2px!important}
 #root main>*+*,#root [class*="page"]>*+*,#root [class*="Page"]>*+*{margin-top:12px}
}

/* Consistent alignment for the complete dashboard */
#root{width:100%;max-width:100%;box-sizing:border-box}
#root *{box-sizing:border-box}
#root header,#root header>div,#root [class*="header"],#root [class*="Header"]{
 display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:12px;
}
#root h1,#root h2,#root h3,#root [class*="title"],#root [class*="Title"]{
 text-align:center!important;line-height:1.35!important;max-width:100%;
}
#root button,#root [role="button"]{
 display:inline-flex;align-items:center;justify-content:center;text-align:center;
 vertical-align:middle;gap:8px;min-height:40px;padding:9px 14px;
 line-height:1.25;white-space:normal;overflow-wrap:anywhere;
}
#root button svg,#root [role="button"] svg{flex:0 0 auto}
#root input,#root select,#root textarea{
 min-width:0;max-width:100%;min-height:42px;line-height:1.35;
}
#root label{display:block;line-height:1.4;margin:0 0 7px}
#root form,#root [class*="form"],#root [class*="Form"]{
 gap:14px;
}
#root form>*,#root [class*="form"]>*,#root [class*="Form"]>*{min-width:0}
#root [class*="grid"],#root [class*="Grid"],#root [class*="row"],#root [class*="Row"]{
 column-gap:14px!important;row-gap:14px!important;
}
#root nav,#root [role="navigation"]{
 width:100%;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;
 gap:10px!important;
}
#root nav>* ,#root [role="navigation"]>*{flex:0 1 auto;min-width:0}
#root nav button,#root [role="navigation"] button{min-width:104px}
#root main{width:100%;max-width:100%;margin-inline:auto;padding-inline:clamp(12px,2.5vw,24px)}
#root main section,#root main article,#root [class*="card"],#root [class*="Card"]{
 min-width:0;max-width:100%;margin-block:8px;
}
#root main section h2,#root main article h2,#root [class*="card"] h3,#root [class*="Card"] h3{
 margin:0 0 14px;text-align:center;
}
@media(max-width:560px){
 #root nav button,#root [role="navigation"] button{flex:1 1 calc(50% - 10px);min-width:0}
 #root button,#root [role="button"]{min-height:42px;padding:10px 12px}
 #root main{padding-inline:10px}
}


/* Compact spacing pass: reduce oversized gaps without changing app behavior */
#root main>*+*,#root [class*="page"]>*+*,#root [class*="Page"]>*+*,
#root [class*="section"]>*+*,#root [class*="Section"]>*+*{margin-top:8px!important}
#root nav,#root [role="navigation"],#root [class*="nav"],#root [class*="Nav"],
#root [class*="toolbar"],#root [class*="Toolbar"]{gap:7px!important;padding:8px 10px!important}
#root nav button,#root [role="navigation"] button,#root [class*="nav"] button,
#root [class*="Nav"] button,#root [class*="toolbar"] button,#root [class*="Toolbar"] button{
 min-height:36px!important;padding:7px 11px!important;margin:0!important
}
#root [class*="grid"],#root [class*="Grid"],#root [class*="row"],#root [class*="Row"],
#root [class*="form"],#root [class*="Form"]{column-gap:9px!important;row-gap:9px!important;gap:9px!important}
#root main section,#root main article,#root [class*="card"],#root [class*="Card"]{margin-block:5px!important}
#root main section h2,#root main article h2,#root [class*="card"] h3,#root [class*="Card"] h3{
 margin:0 0 9px!important;line-height:1.3!important
}
#root h1,#root h2,#root h3,#root [class*="title"],#root [class*="Title"]{
 margin-block:7px!important;padding-block:2px!important;line-height:1.3!important
}
#root form,#root [class*="form"],#root [class*="Form"]{gap:9px!important}
#root label{margin-bottom:4px!important}
#root input,#root select,#root textarea{min-height:38px!important}
#root button,#root [role="button"]{min-height:36px!important;padding:7px 11px!important}
#income-expense-overlay main,#overtime-page-overlay .op-body,#leave-page-overlay main{padding:14px!important}
#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,
#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel{padding:12px!important}
#income-expense-overlay .ie-card+ .ie-card{margin-top:8px!important}
#mesai-center main{gap:9px!important}
@media(max-width:560px){
 #root main>*+*,#root [class*="page"]>*+*,#root [class*="Page"]>*+*{margin-top:7px!important}
 #root nav,#root [role="navigation"],#root [class*="nav"],#root [class*="Nav"]{gap:6px!important;padding:7px!important}
 #root nav button,#root [role="navigation"] button{min-height:36px!important;padding:7px 8px!important}
 #root main{padding-inline:9px!important}
 #income-expense-overlay main,#overtime-page-overlay .op-body,#leave-page-overlay main{padding:10px!important}
}


/* Match the original compact dashboard rhythm; preserve component alignment */
#root [class*="_page_"]{
 max-width:760px!important;margin:0 auto!important;padding:16px 12px 28px!important;
 display:flex!important;flex-direction:column!important;gap:12px!important;
}
#root [class*="_header_"]{
 display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;
 align-items:center!important;justify-content:space-between!important;gap:10px!important;
 padding:0!important;margin:0!important;
}
#root [class*="_header_"] h1{
 text-align:left!important;margin:0!important;padding:0!important;
 font-size:clamp(21px,5vw,27px)!important;line-height:1.2!important;
}
#root [class*="_headerActions_"]{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:flex-end!important;gap:7px!important}
#root [class*="_sectionHeading_"]{
 display:flex!important;flex-direction:row!important;align-items:center!important;
 justify-content:space-between!important;gap:8px!important;margin:0 0 10px!important;
}
#root [class*="_sectionHeading_"] h2{
 text-align:left!important;margin:0!important;padding:0!important;font-size:19px!important;line-height:1.25!important;
}
#root [class*="_summary_"],#root [class*="_calendarSection_"],#root [class*="_editCard_"]{
 padding:13px!important;border-radius:14px!important;margin:0!important;
}
#root [class*="_todayCard_"]{padding:15px!important;border-radius:15px!important;margin:0!important}
#root [class*="_todayMain_"]{padding:14px 0 12px!important}
#root [class*="_todayShift_"]{font-size:30px!important}
#root [class*="_todayFooter_"]{padding-top:10px!important}
#root [class*="_statsGrid_"]{gap:7px!important}
#root [class*="_stat_"]{padding:9px!important}
#root [class*="_stat_"] span{margin-bottom:4px!important}
#root [class*="_total_"]{margin-top:8px!important;padding-top:9px!important}
#root [class*="_tabs_"]{gap:4px!important;padding:4px!important}
#root [class*="_tabs_"] button{min-height:34px!important;padding:7px 8px!important}
#root [class*="_weekdays_"],#root [class*="_calendarGrid_"]{gap:4px!important}
#root [class*="_weekdays_"]{margin-bottom:4px!important}
#root [class*="_dayCell_"]{
 min-height:0!important;padding:0!important;margin:0!important;aspect-ratio:1!important;
 display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;
}
#root [class*="_legend_"]{gap:8px!important;margin-top:9px!important}
#root [class*="_editRow_"]{padding:7px 0!important}
#root [class*="_attendance_"]{padding:9px 0!important;gap:8px!important}
#root [class*="_fields_"]{gap:8px!important;margin:9px 0!important}
#root [class*="_actions_"],#root [class*="_exportButtons_"]{gap:6px!important;margin-top:8px!important}
#root [class*="_primaryButton_"],#root [class*="_dangerButton_"],#root [class*="_exportButtons_"] button,
#root [class*="_uploadButton_"],#root [class*="_logoutButton_"],#root [class*="_attendButton_"]{
 min-height:34px!important;padding:7px 10px!important;font-size:11px!important;
}
#root [class*="_authCard_"]{padding:24px 20px!important}
#root [class*="_brandMark_"]{margin-bottom:12px!important;transform:none!important}
#root [class*="_authSub_"]{margin:7px 0 16px!important}
#root [class*="_authForm_"]{gap:9px!important}
#root [class*="_authForm_"] input{min-height:40px!important;padding:10px!important}
#root #login-security-warning{margin-top:6px!important;line-height:1.35!important}
@media(min-width:600px){
 #root [class*="_page_"]{padding:20px 18px 34px!important;gap:13px!important}
 #root [class*="_summary_"],#root [class*="_calendarSection_"],#root [class*="_editCard_"]{padding:15px!important}
}
@media(max-width:420px){
 #root [class*="_page_"]{padding:12px 9px 22px!important;gap:10px!important}
 #root [class*="_todayShift_"]{font-size:27px!important}
 #root [class*="_summary_"],#root [class*="_calendarSection_"],#root [class*="_editCard_"]{padding:11px!important}
 #root [class*="_sectionHeading_"] h2{font-size:17px!important}
}


/* Button rows: keep related actions side-by-side and evenly aligned */
#root [class*="_tabs_"],
#root [class*="_actions_"],
#root [class*="_exportButtons_"],
#root [class*="_shiftChoices_"],
#root [class*="_headerActions_"],
#root [class*="_monthNav_"],
#root [class*="_todayFooter_"],
#root [class*="buttonGroup"],
#root [class*="ButtonGroup"],
#root [class*="button-row"],
#root [class*="buttonRow"],
#root [class*="actions"],
#root [class*="Actions"],
#income-expense-overlay .ie-actions,
#overtime-page-overlay .op-actions,
#leave-page-overlay .lp-actions {
 display:flex!important;flex-direction:row!important;flex-wrap:nowrap!important;
 align-items:center!important;justify-content:flex-start!important;
 gap:8px!important;width:100%!important;min-width:0!important;
}
#root [class*="_tabs_"]>*,
#root [class*="_actions_"]>*,
#root [class*="_exportButtons_"]>*,
#root [class*="_shiftChoices_"]>*,
#root [class*="_headerActions_"]>*,
#root [class*="buttonGroup"]>*,
#root [class*="ButtonGroup"]>*,
#root [class*="button-row"]>*,
#root [class*="buttonRow"]>*,
#root [class*="actions"]>*,
#root [class*="Actions"]>*,
#income-expense-overlay .ie-actions>*,
#overtime-page-overlay .op-actions>*,
#leave-page-overlay .lp-actions>* {
 flex:1 1 0!important;min-width:0!important;max-width:none!important;
 margin:0!important;white-space:nowrap!important;
}
#root [class*="_tabs_"] button,
#root [class*="_actions_"] button,
#root [class*="_exportButtons_"] button,
#root [class*="_shiftChoices_"] button,
#root [class*="_headerActions_"] button,
#root [class*="buttonGroup"] button,
#root [class*="ButtonGroup"] button,
#root [class*="button-row"] button,
#root [class*="buttonRow"] button,
#root [class*="actions"] button,
#root [class*="Actions"] button,
#income-expense-overlay button,
#overtime-page-overlay button,
#leave-page-overlay button {
 display:inline-flex!important;align-items:center!important;justify-content:center!important;
 min-height:36px!important;height:auto!important;padding:8px 9px!important;
 margin:0!important;line-height:1.2!important;text-align:center!important;
}
#root [class*="_headerActions_"]{width:auto!important;flex:0 0 auto!important}
#root [class*="_monthNav_"]>*{flex:0 1 auto!important}
#root [class*="_todayFooter_"]>*{flex:0 1 auto!important}
@media(max-width:480px){
 #root [class*="_actions_"],#root [class*="_exportButtons_"],
 #root [class*="_shiftChoices_"],#root [class*="buttonGroup"],
 #root [class*="ButtonGroup"],#root [class*="button-row"],#root [class*="buttonRow"]{
  flex-wrap:nowrap!important;gap:5px!important
 }
 #root [class*="_actions_"] button,#root [class*="_exportButtons_"] button,
 #root [class*="_shiftChoices_"] button,#root [class*="buttonGroup"] button,
 #root [class*="ButtonGroup"] button,#root [class*="button-row"] button,
 #root [class*="buttonRow"] button{font-size:10px!important;padding:7px 5px!important}
}

`;
document.head.append(s);
})();