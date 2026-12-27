/* theme-overrides.js dosyasının EN SONUNA ekleyin.
   Renk değerleri B12 sitesinin CSS'inden alındı. */

(()=>{"use strict";
if(document.getElementById("mesai-unified-theme"))return;
const s=document.createElement("style");s.id="mesai-unified-theme";
s.textContent=`
:root{
 --mt-brand:#0069D5;--mt-brand-strong:#667689;--mt-brand-soft:#E0EFFC;
 --mt-bg:#F6FBFF;--mt-card:#FFFFFF;--mt-border:#D7E3EE;--mt-text:#667689;--mt-muted:#64748B;
 --mt-primary:#0069D5;--mt-primary-hover:#005BB8;--mt-radius:12px;
 --mt-green:#16A477;--mt-orange:#E99A35;--mt-red:#DC4C4C;
 --background:#F6FBFF;--foreground:#667689;
 --surface:#F6FBFF;--surface-foreground:#667689;
 --card:#FFFFFF;--card-foreground:#667689;
 --popup:#FFFFFF;--popup-foreground:#667689;
 --sidebar:#0069D5;--sidebar-foreground:#FFFFFF;
 --primary:#0069D5;--primary-foreground:#FFFFFF;
 --secondary:#EAF2F8;--secondary-foreground:#667689;
 --accent:#E0EFFC;--accent-foreground:#005BB8;
 --muted:#F1F4F8;--muted-foreground:#64748B;
 --success:#16A477;--success-foreground:#FFFFFF;
 --warning:#E99A35;--warning-foreground:#3B2500;
 --error:#DC4C4C;--error-foreground:#FFFFFF;
 --info:#0069D5;--info-foreground:#FFFFFF;--info-hover:#005BB8;--info-active:#005BB8;
 --border:#D7E3EE;
 --shadow:0 3px 12px rgba(23,43,77,.05);--shadow-md:0 8px 24px rgba(23,43,77,.08);
 --shadow-lg:0 18px 44px rgba(23,43,77,.12);--shadow-focus:0 0 0 3px rgba(52,120,246,.2);
 --radius-sm:8px;--radius:10px;--radius-md:12px;--radius-lg:14px;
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
#mt-shift-panel button:focus-visible{outline:3px solid #0069D5;outline-offset:2px}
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
 background:#fff!important;color:#1d2937!important;border:1px solid #D7E3EE!important;border-radius:10px!important;
}
#income-expense-overlay input:focus,#income-expense-overlay select:focus,#inline-leave-manager input:focus,
#inline-leave-manager select:focus,#inline-leave-manager textarea:focus,#gross-overtime input:focus,
#gross-overtime select:focus,#mesai-center input:focus,#mesai-center select:focus,#mesai-center textarea:focus,
#mt-shift-panel input:focus,#mt-shift-panel select:focus{outline:0!important;border-color:#0069D5!important;box-shadow:0 0 0 3px rgba(52,120,246,.2)!important}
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
#mesai-center .bar{background:#6689A8!important}
#mt-shift-overlay{background:#102b4577!important;backdrop-filter:blur(3px)}
#mt-shift-panel{border-radius:16px!important}
#gross-overtime .got-result{background:var(--mt-brand-soft)!important}
#gross-overtime .got-total{color:var(--mt-brand)!important}
#root [class*="tabs"] button{border-radius:9px}
#root [class*="activeTab"]{color:var(--mt-brand)!important}
#inline-leave-manager .ilm-day{background:#eef2f6!important;color:#34465a!important}
#inline-leave-manager .ilm-day.ilm-leave,#mesai-center .day.leave{background:#e5edf6!important;color:#234e73!important;border-color:#b7cadd!important}
#inline-leave-manager .ilm-day.ilm-today,#mesai-center .day.today{outline:2px solid #6689A8!important}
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
s.textContent += `
/* B12 reference design system: the single visual language for every app view. */
:root{
 --mt-brand:#0069D5!important;--mt-brand-strong:#31536F!important;--mt-brand-soft:#E0EFFC!important;
 --mt-bg:#F6FBFF!important;--mt-card:#FFFFFF!important;--mt-border:#D7E3EE!important;
 --mt-text:#667689!important;--mt-muted:#8190A0!important;--mt-primary:#0069D5!important;
 --mt-primary-hover:#005BB8!important;--background:#F6FBFF!important;--foreground:#667689!important;
 --surface:#F6FBFF!important;--surface-foreground:#667689!important;--card:#FFFFFF!important;
 --card-foreground:#667689!important;--sidebar:#FFFFFF!important;--sidebar-foreground:#667689!important;
 --primary:#0069D5!important;--primary-foreground:#FAFCFE!important;--accent:#E0EFFC!important;
 --accent-foreground:#0069D5!important;--border:#D7E3EE!important;
}
html,body{background:#F6FBFF!important;color:#667689!important;font-family:ui-sans-serif,system-ui,sans-serif!important}
body.mt-shell-on #root main[class*="_page_"]{max-width:1180px!important}
body.mt-shell-on #root main[class*="_page_"]>section,
body.mt-shell-on #root main[class*="_page_"]>.mce-extra{
 background:#fff!important;border:1px solid #D7E3EE!important;border-radius:12px!important;
 box-shadow:none!important;color:#667689!important;
}
.mt-sidebar{background:#fff!important;border-right:1px solid #D7E3EE!important}
.mt-brand-mark{background:#0069D5!important;border-radius:8px!important}
.mt-brand-name,.mt-topbar-title,.mt-card h2{font-family:ui-sans-serif,system-ui,sans-serif!important;color:#31536F!important}
.mt-nav-btn{color:#667689!important;font-weight:500!important}
.mt-nav-btn.is-active{background:#E0EFFC!important;color:#0069D5!important}
.mt-topbar{background:rgba(255,255,255,.96)!important;border-bottom:1px solid #D7E3EE!important}
.mt-date-chip{background:#F6FBFF!important;border:1px solid #D7E3EE!important;color:#667689!important}
.mt-profile-btn{border-color:#D7E3EE!important;background:#fff!important;color:#667689!important}
.mt-avatar{background:#E0EFFC!important;color:#0069D5!important}
.mt-upgrade-card{background:#F6FBFF!important;border:1px solid #D7E3EE!important;border-radius:12px!important;box-shadow:none!important}
.mt-upgrade-action,.mt-btn-primary{background:#0069D5!important;border-color:#0069D5!important;color:#FAFCFE!important}
.mt-bottom-nav{background:#fff!important;border-top:1px solid #D7E3EE!important;box-shadow:none!important}
.mt-bottom-btn.is-active{color:#0069D5!important;background:#E0EFFC!important}
#root button:focus-visible,#root input:focus-visible,#root select:focus-visible,#root textarea:focus-visible{
 outline:2px solid rgba(0,105,213,.28)!important;outline-offset:2px!important;
}
#mesai-ai-launcher,#mesai-ai-head,.mesai-pwa-install,.mesai-weekly-enable{
 background:#0069D5!important;border-color:#0069D5!important;
}
@media(max-width:900px){
 body.mt-shell-on #root main[class*="_page_"]{padding:16px 14px 30px!important}
 .mt-bottom-nav{grid-template-columns:repeat(4,minmax(0,1fr))!important}
}
`;
document.head.append(s);

s.textContent += `
/* Mark today's date clearly in the calendar without changing shift colors. */
#root .calendar-today{
  position:relative!important;outline:2px solid #0069D5!important;outline-offset:-3px!important;
  background:#eaf3fc!important;color:#173f63!important;font-weight:800!important;
}
#root .calendar-today-label{
  display:block!important;margin-top:2px!important;color:#174f80!important;
  font-size:9px!important;font-style:normal!important;font-weight:800!important;line-height:1.1!important;
}
`;


s.textContent += `
/* ===== Section headings: layout lives in assets/index-CvvbGW5U.css. ===== */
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

/* ===== ANA PLAN AŞAMA 2: Tek kabuk + Modern White Premium ===== */
html{background:var(--mt-bg)}
body.mt-shell-on{background:var(--mt-bg)!important;color:var(--mt-text);padding:76px 0 36px 248px;transition:padding-left .2s ease;box-sizing:border-box}
body.mt-shell-on.mt-sidebar-collapsed{padding-left:84px}
body.mt-shell-on #root{min-width:0}
body.mt-shell-on #root main[class*="_page_"]{max-width:1040px!important;margin:0 auto!important;padding:20px 24px 40px!important;gap:16px!important;box-sizing:border-box;width:100%}
body.mt-shell-on #root main[class*="_page_"] > header[class*="_header_"],
body.mt-shell-on #root main[class*="_page_"] > nav[class*="_tabs_"]{display:none!important}
body.mt-shell-on #root main[class*="_page_"] > section[class*="_todayCard_"],
body.mt-shell-on #root main[class*="_page_"] > section[class*="_summary_"],
body.mt-shell-on #root main[class*="_page_"] > section[class*="_calendarSection_"],
body.mt-shell-on #root main[class*="_page_"] > section[class*="_editCard_"],
body.mt-shell-on #root main[class*="_page_"] > .mce-extra{border-radius:14px!important;box-shadow:0 3px 12px rgba(23,43,77,.05)!important;border-color:var(--mt-border)!important}
body.mt-shell-on #root main[class*="_page_"] [data-mt-sec]{display:none!important}
body.mt-shell-on[data-mt-view="home"] #root main[class*="_page_"] [data-mt-sec="today"],
body.mt-shell-on[data-mt-view="vardiya"] #root main[class*="_page_"] [data-mt-sec="takvim"],
body.mt-shell-on[data-mt-view="vardiya"] #root main[class*="_page_"] [data-mt-sec="gunDuzenle"],
body.mt-shell-on[data-mt-view="vardiya"] #root main[class*="_page_"] [data-mt-sec="mesaiGiris"],
body.mt-shell-on[data-mt-view="vardiya"] #root main[class*="_page_"] [data-mt-sec="vardiyaDongusu"],
body.mt-shell-on[data-mt-view="vardiya"] #root main[class*="_page_"] [data-mt-sec="duyuru"],
body.mt-shell-on[data-mt-view="finans"] #root main[class*="_page_"] [data-mt-sec="maas"],
body.mt-shell-on[data-mt-view="finans"] #root main[class*="_page_"] [data-mt-sec="yemek"],
body.mt-shell-on[data-mt-view="finans"] #root main[class*="_page_"] [data-mt-sec="hesapOzeti"],
body.mt-shell-on[data-mt-view="raporlar"] #root main[class*="_page_"] [data-mt-sec="hesapOzeti"],
body.mt-shell-on[data-mt-view="raporlar"] #root main[class*="_page_"] [data-mt-sec="raporYedek"],
body.mt-shell-on[data-mt-view="ayarlar"] #root main[class*="_page_"] [data-mt-sec="hatirlatma"]{display:block!important}
body.mt-shell-on[data-mt-view="asistan"] #root{display:none!important}

/* Kabuk: sol menü, üst başlık, mobil alt menü */
.mt-shell{font-family:ui-sans-serif,system-ui,sans-serif;color:var(--mt-text)}
.mt-sidebar{position:fixed;top:0;left:0;bottom:0;width:240px;z-index:600;background:#FFFFFF;border-right:1px solid var(--mt-border);display:flex;flex-direction:column;padding:14px 12px 18px;box-sizing:border-box;transition:width .2s ease}
.mt-brand{display:flex;align-items:center;gap:10px;padding:4px 6px 16px;min-height:44px}
.mt-brand-mark{width:34px;height:34px;flex:0 0 34px;border-radius:10px;background:#0069D5;color:#fff;display:grid;place-items:center;font:700 13px/1 ui-sans-serif,system-ui,sans-serif;letter-spacing:-.2px}
.mt-brand-name{font:650 17px ui-sans-serif,system-ui,sans-serif;color:var(--mt-text);white-space:nowrap;overflow:hidden}
.mt-side-nav{display:flex;flex-direction:column;gap:4px;flex:1}
.mt-nav-btn,.mt-collapse-btn,.mt-bottom-btn,.mt-profile-btn,.mt-profile-item,.mt-seg-btn,.mt-btn{font-family:ui-sans-serif,system-ui,sans-serif;cursor:pointer;appearance:none;-webkit-appearance:none}
.mt-nav-btn{display:flex;align-items:center;gap:10px;width:100%;min-height:42px;padding:0 12px;border:0;border-radius:10px;background:transparent;color:var(--mt-muted);font-size:14px;font-weight:600;text-align:left;white-space:nowrap;overflow:hidden;box-sizing:border-box}
.mt-nav-btn:hover{background:#F6FBFF;color:var(--mt-text)}
.mt-nav-btn.is-active{background:#E0EFFC;color:#0069D5}
.mt-nav-btn .mt-icon,.mt-collapse-btn .mt-icon,.mt-bottom-btn .mt-icon,.mt-profile-item .mt-icon{display:inline-flex;width:20px;height:20px;flex:0 0 20px}
.mt-icon svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.mt-nav-settings{margin-top:auto}
.mt-collapse-btn{display:flex;align-items:center;justify-content:center;width:38px;height:34px;margin:10px 4px 0;border:1px solid var(--mt-border);border-radius:10px;background:var(--mt-card);color:var(--mt-muted)}
.mt-collapse-btn:hover{background:#F6FBFF;color:var(--mt-text)}
.mt-collapse-btn svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:8;stroke-linecap:round;stroke-linejoin:round}
body.mt-sidebar-collapsed .mt-sidebar{width:76px;padding-left:10px;padding-right:10px}
body.mt-sidebar-collapsed .mt-brand-name,
body.mt-sidebar-collapsed .mt-nav-btn .mt-btn-label{display:none}
body.mt-sidebar-collapsed .mt-brand{justify-content:center;padding-left:0;padding-right:0}
body.mt-sidebar-collapsed .mt-nav-btn{justify-content:center;padding:0}
.mt-topbar{position:fixed;top:0;left:248px;right:0;height:60px;z-index:550;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:0 24px;background:rgba(255,255,255,.94);backdrop-filter:blur(8px);border-bottom:1px solid var(--mt-border);box-sizing:border-box;transition:left .2s ease}
body.mt-sidebar-collapsed .mt-topbar{left:84px}
.mt-topbar-title{margin:0;font:600 20px/1.2 ui-sans-serif,system-ui,sans-serif;color:var(--mt-text);letter-spacing:-.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mt-profile-wrap{position:relative;flex:0 0 auto}
.mt-profile-btn{display:flex;align-items:center;gap:8px;max-width:230px;height:40px;padding:0 10px 0 5px;border:1px solid var(--mt-border);border-radius:999px;background:var(--mt-card);color:var(--mt-text);font-size:13px;font-weight:600}
.mt-profile-btn:hover{border-color:#0069D5;background:var(--surface)}
.mt-avatar{width:30px;height:30px;flex:0 0 30px;border-radius:50%;background:#E0EFFC;color:#0069D5;display:grid;place-items:center;font:700 12px/1 ui-sans-serif,system-ui,sans-serif}
.mt-profile-email{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mt-profile-menu{position:absolute;top:48px;right:0;z-index:620;min-width:220px;max-width:min(300px,calc(100vw - 24px));padding:6px;background:var(--mt-card);border:1px solid var(--mt-border);border-radius:12px;box-shadow:0 12px 32px rgba(23,43,77,.14);box-sizing:border-box}
.mt-profile-identity{padding:9px 10px 10px;border-bottom:1px solid #EAF2F8;margin-bottom:5px}
.mt-profile-identity strong{display:block;font-size:12px;font-weight:600;color:var(--mt-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mt-profile-item{display:flex;align-items:center;gap:9px;width:100%;min-height:40px;padding:0 10px;border:0;border-radius:9px;background:transparent;color:var(--mt-text);font-size:14px;font-weight:600;text-align:left}
.mt-profile-item:hover{background:#E0EFFC;color:#0069D5}
.mt-profile-logout{color:#DC4C4C}
.mt-profile-logout:hover{background:#FDEEEE;color:#DC4C4C}
.mt-bottom-nav{display:none}
.mt-shell-extra{max-width:1040px;margin:0 auto;padding:20px 24px 0;box-sizing:border-box;font-family:ui-sans-serif,system-ui,sans-serif;color:var(--mt-text)}
.mt-shell-extra:empty{display:none}
.mt-view-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:14px}
.mt-view-toolbar[hidden]{display:none!important}
.mt-card{background:var(--mt-card);border:1px solid var(--mt-border);border-radius:14px;padding:18px 20px;box-shadow:0 3px 12px rgba(23,43,77,.05);margin-bottom:14px;text-align:center;box-sizing:border-box}
.mt-card[hidden]{display:none!important}
.mt-card-eyebrow{margin:0 0 5px;font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--mt-muted)}
.mt-card h2{margin:0 0 8px;font:600 21px/1.25 ui-sans-serif,system-ui,sans-serif;color:var(--mt-text);text-align:center}
.mt-card-text{margin:0 auto;max-width:620px;font-size:14px;line-height:1.55;color:var(--mt-muted);text-align:center}
.mt-quick-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
.mt-btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:40px;padding:0 14px;border:1px solid var(--mt-border);border-radius:10px;background:var(--mt-card);color:var(--mt-text);font-size:13px;font-weight:650;box-sizing:border-box;white-space:nowrap}
.mt-btn:hover{background:var(--surface);border-color:#0069D5;color:#0069D5}
.mt-btn-primary{background:#0069D5;border-color:#0069D5;color:#fff}
.mt-btn-primary:hover{background:#005BB8;border-color:#005BB8;color:#fff}
.mt-btn-secondary{background:#E0EFFC;border-color:#BFDDF6;color:var(--accent-foreground)}
.mt-btn-secondary:hover{background:#CFE6FA;border-color:#0069D5;color:var(--accent-foreground)}
.mt-segmented{display:inline-flex;gap:4px;padding:4px;background:#EAF2F8;border-radius:12px;box-sizing:border-box}
.mt-seg-btn{min-height:40px;padding:0 13px;border:0;border-radius:9px;background:transparent;color:var(--mt-muted);font-size:13px;font-weight:650;white-space:nowrap}
.mt-seg-btn.is-active{background:var(--mt-card);color:#0069D5;box-shadow:0 1px 4px rgba(23,43,77,.08)}
.mt-toolbar-status{margin:8px 0 0;font-size:12px;color:var(--mt-muted);text-align:center}
.mt-toolbar-status:empty{display:none}
.mt-panel .mt-btn{margin-top:12px}

/* Tek tema: tablo hover, form odak, kart başlıkları */
#root table tbody tr:hover{background:#E0EFFC}
#root input:focus-visible,#root select:focus-visible,#root textarea:focus-visible,
.mt-shell input:focus-visible,.mt-shell button:focus-visible,.mt-profile-menu button:focus-visible{
  outline:0!important;border-color:#0069D5!important;box-shadow:0 0 0 3px rgba(52,120,246,.2)!important
}
#root [class*="_editCard_"] [class*="_sectionHeading_"] h2,
#root [class*="_summary_"] [class*="_sectionHeading_"] h2{text-align:center}

/* Mobil: alt menü ve tek sütun */
@media (max-width:900px){
  body.mt-shell-on,body.mt-shell-on.mt-sidebar-collapsed{padding:68px 0 calc(72px + env(safe-area-inset-bottom)) 0}
  .mt-sidebar{display:none}
  .mt-topbar,.mt-topbar{left:0!important;height:56px;padding:0 14px}
  .mt-topbar-title{font-size:18px}
  .mt-profile-email{max-width:120px}
  .mt-bottom-nav{position:fixed;left:0;right:0;bottom:0;z-index:600;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));height:calc(62px + env(safe-area-inset-bottom));padding:4px 6px env(safe-area-inset-bottom);background:var(--mt-card);border-top:1px solid var(--mt-border);box-shadow:0 -4px 16px rgba(23,43,77,.06);box-sizing:border-box}
  .mt-bottom-btn{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-width:0;padding:0 2px;border:0;border-radius:10px;background:transparent;color:var(--mt-muted);font-size:10.5px;font-weight:650;white-space:nowrap}
  .mt-bottom-btn .mt-icon{width:21px;height:21px;flex:0 0 21px}
  .mt-bottom-btn .mt-icon svg{width:21px;height:21px}
  .mt-bottom-btn .mt-btn-label{overflow:hidden;text-overflow:ellipsis;max-width:100%}
  .mt-bottom-btn.is-active{background:#E0EFFC;color:#0069D5}
  body.mt-shell-on #root main[class*="_page_"]{padding:14px 12px 26px!important;gap:12px!important}
  .mt-shell-extra{padding:14px 12px 0}
  .mt-card{padding:16px 14px}
  .mt-quick-grid{grid-template-columns:1fr}
  .mt-view-toolbar{gap:8px}
  .mt-view-toolbar .mt-btn{flex:1 1 auto}
  .mt-segmented{width:100%}
  .mt-seg-btn{flex:1}
  #mesai-ai-launcher{right:12px!important;bottom:calc(76px + env(safe-area-inset-bottom))!important}
}
@media (max-width:360px){
  .mt-profile-email{display:none}
  .mt-profile-btn{padding:0 4px}
}

/* ===== ANA PLAN AŞAMA 3: Finans sayfası ===== */
.mt-finance[hidden]{display:none!important}
.mt-finance .mt-finance-card{text-align:left}
.mt-finance .mt-finance-card h2,.mt-finance .mt-finance-card h3{text-align:center}
.mt-fin-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:12px}
.mt-fin-stat{background:var(--surface);border:1px solid var(--mt-border);border-radius:12px;padding:12px;text-align:center;min-width:0}
.mt-fin-stat small{display:block;font-size:11px;font-weight:600;color:var(--mt-muted)}
.mt-fin-stat b{display:block;margin-top:5px;font-size:17px;color:var(--mt-text);overflow-wrap:anywhere}
.mt-fin-stat b.is-income{color:#16A477}
.mt-fin-stat b.is-expense{color:#DC4C4C}
.mt-fin-month-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
.mt-fin-month{background:var(--surface);border:1px solid var(--mt-border);border-radius:12px;padding:12px;min-width:0}
.mt-fin-month h4{margin:0 0 8px;text-align:center;font-size:13px;color:var(--mt-text)}
.mt-fin-month h4 span{display:block;margin-top:2px;font-size:11px;font-weight:500;color:var(--mt-muted)}
.mt-fin-month-row{display:flex;justify-content:space-between;gap:8px;padding:6px 0;border-top:1px solid var(--mt-border);font-size:13px}
.mt-fin-month-row:first-of-type{border-top:0}
.mt-fin-month-row span{color:var(--mt-muted)}
.mt-fin-month-row b{color:var(--mt-text);overflow-wrap:anywhere}
.mt-fin-month-row b.is-income{color:#16A477}
.mt-fin-month-row b.is-expense{color:#DC4C4C}
.mt-fin-section-title{margin:18px 0 8px;font-size:14px;font-weight:650;color:var(--mt-text);text-align:center}
.mt-fin-cat-list{display:flex;flex-direction:column;gap:9px}
.mt-fin-cat-row{background:var(--surface);border:1px solid var(--mt-border);border-radius:10px;padding:9px 10px}
.mt-fin-cat-top{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;margin-bottom:6px}
.mt-fin-cat-name{display:flex;align-items:center;gap:6px;min-width:0;color:var(--mt-text);font-weight:600}
.mt-fin-cat-name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mt-fin-badge{display:inline-flex;align-items:center;justify-content:center;border-radius:999px;padding:2px 8px;font-size:10.5px;font-weight:700;white-space:nowrap}
.mt-fin-badge.is-income{background:#E7F6EF;color:#0F7A58}
.mt-fin-badge.is-expense{background:#FDEEEE;color:#B62F2F}
.mt-fin-cat-amount{font-weight:650;white-space:nowrap}
.mt-fin-cat-amount.is-income{color:#16A477}
.mt-fin-cat-amount.is-expense{color:#DC4C4C}
.mt-fin-bar-track{height:8px;border-radius:999px;background:#EAF2F8;overflow:hidden}
.mt-fin-bar-fill{display:block;height:100%;border-radius:999px;min-width:2px}
.mt-fin-bar-fill.is-income{background:#16A477}
.mt-fin-bar-fill.is-expense{background:#DC4C4C}
.mt-fin-chart{display:flex;align-items:flex-end;justify-content:space-between;gap:6px;height:180px;margin-top:8px;padding:8px 4px 0;border-bottom:1px solid var(--mt-border)}
.mt-fin-chart-col{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:6px}
.mt-fin-chart-bars{display:flex;align-items:flex-end;justify-content:center;gap:4px;height:138px;width:100%}
.mt-fin-chart-bar{width:14px;max-width:32%;border-radius:4px 4px 0 0}
.mt-fin-chart-bar.is-income{background:#16A477}
.mt-fin-chart-bar.is-expense{background:#DC4C4C}
.mt-fin-chart-label{font-size:11px;font-weight:600;color:var(--mt-muted);white-space:nowrap}
.mt-fin-legend{display:flex;justify-content:center;align-items:center;gap:14px;margin-top:10px;font-size:12px;color:var(--mt-muted)}
.mt-fin-legend span{display:inline-flex;align-items:center;gap:5px}
.mt-fin-legend i{display:inline-block;width:9px;height:9px;border-radius:3px}
.mt-fin-legend i.is-income{background:#16A477}
.mt-fin-legend i.is-expense{background:#DC4C4C}
.mt-fin-progress{height:10px;border-radius:999px;background:#EAF2F8;overflow:hidden;margin-top:12px}
.mt-fin-progress span{display:block;height:100%;border-radius:999px;background:#16A477;transition:width .25s ease}
.mt-fin-goal-form{display:flex;align-items:flex-end;justify-content:center;gap:10px;margin-top:14px;flex-wrap:wrap}
.mt-fin-goal-form label{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:650;color:var(--mt-muted);text-align:left;flex:1 1 220px;max-width:320px}
.mt-fin-input{width:100%;min-height:40px;border:1px solid var(--mt-border);border-radius:10px;padding:0 12px;background:var(--mt-card);color:var(--mt-text);font:inherit;font-size:14px;box-sizing:border-box}
.mt-fin-input:focus{outline:0;border-color:#0069D5;box-shadow:0 0 0 3px rgba(52,120,246,.2)}
.mt-fin-goal-status{margin:10px 0 0;font-size:12px;color:var(--mt-muted);text-align:center}
.mt-fin-goal-status.is-error{color:#DC4C4C}
.mt-fin-goal-status:empty{display:none}
.mt-fin-table-wrap{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:10px;border:1px solid var(--mt-border);border-radius:12px}
.mt-fin-table{width:100%;min-width:640px;border-collapse:collapse;font-size:13px}
.mt-fin-table th{text-align:left;padding:10px 12px;background:var(--surface);color:var(--mt-muted);font-size:11.5px;font-weight:650;white-space:nowrap}
.mt-fin-table td{padding:10px 12px;border-top:1px solid var(--mt-border);color:var(--mt-text);vertical-align:middle}
.mt-fin-table tbody tr:hover{background:#E0EFFC}
.mt-fin-table td.is-amount{font-weight:650;white-space:nowrap}
.mt-fin-table td.is-amount.is-income{color:#16A477}
.mt-fin-table td.is-amount.is-expense{color:#DC4C4C}
.mt-fin-table td.is-date{white-space:nowrap}
.mt-fin-table td.is-desc{max-width:220px;color:var(--mt-muted)}
.mt-fin-del{min-width:72px}
.mt-fin-empty{padding:18px 14px;border:1px dashed #D6DEE8;border-radius:12px;background:var(--surface);color:var(--mt-muted);font-size:13px;text-align:center;margin-top:10px}
.mt-fin-empty .mt-btn{margin-top:10px}
.mt-fin-error{color:#DC4C4C}
.mt-btn-danger{background:#FDEEEE;border-color:#F7D4D4;color:#DC4C4C}
.mt-btn-danger:hover{background:#FADFDF;border-color:#DC4C4C;color:#B62F2F}
.mt-btn:disabled{opacity:.55;cursor:not-allowed}
@media (max-width:640px){
  .mt-fin-stats{grid-template-columns:1fr}
  .mt-fin-month-grid{grid-template-columns:1fr}
  .mt-fin-goal-form{flex-direction:column;align-items:stretch}
  .mt-fin-goal-form label{flex:none;max-width:none}
  .mt-fin-goal-form .mt-btn{width:100%}
  .mt-fin-chart{height:160px}
  .mt-fin-chart-bars{height:118px}
  .mt-fin-chart-bar{width:11px}
}

/* ===== ANA PLAN AŞAMA 4: Raporlar sayfası ===== */
.mt-report[hidden]{display:none!important}
.mt-report .mt-report-card{text-align:left}
.mt-report .mt-report-card h2,.mt-report .mt-report-card h3{text-align:center}
.mt-rep-filter{display:flex;flex-direction:column;align-items:center;gap:6px;margin-top:12px}
.mt-rep-filter-label{display:flex;flex-direction:column;gap:5px;width:100%;max-width:420px;font-size:12px;font-weight:650;color:var(--mt-muted);text-align:left}
.mt-rep-select{width:100%;min-height:42px;border:1px solid var(--mt-border);border-radius:10px;padding:0 12px;background:var(--mt-card);color:var(--mt-text);font:inherit;font-size:14px;box-sizing:border-box}
.mt-rep-select:focus{outline:0;border-color:#0069D5;box-shadow:0 0 0 3px rgba(52,120,246,.2)}
.mt-rep-note{margin:10px 0 0;font-size:12px;line-height:1.5;color:var(--mt-muted);text-align:center}
.mt-rep-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:14px}
.mt-rep-stat{background:var(--surface);border:1px solid var(--mt-border);border-radius:12px;padding:12px;text-align:center;min-width:0}
.mt-rep-stat small{display:block;font-size:11px;font-weight:600;color:var(--mt-muted)}
.mt-rep-stat b{display:block;margin-top:5px;font-size:16px;color:var(--mt-text);overflow-wrap:anywhere}
.mt-rep-stat b.is-good{color:#16A477}
.mt-rep-stat b.is-warn{color:#E99A35}
.mt-rep-stat.is-muted b{font-size:13px;color:var(--mt-muted)}
.mt-rep-stat-note{display:block;margin-top:5px;font-size:11px;line-height:1.4;color:var(--mt-muted)}
.mt-rep-section-title{margin:18px 0 8px;font-size:14px;font-weight:650;color:var(--mt-text);text-align:center}
.mt-rep-dist{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin-top:8px}
.mt-rep-dist-box{background:var(--surface);border:1px solid var(--mt-border);border-radius:12px;padding:12px;text-align:center;min-width:0;border-top:3px solid #0069D5}
.mt-rep-dist-box.is-day{border-top-color:#0069D5}
.mt-rep-dist-box.is-night{border-top-color:#7C5CFC}
.mt-rep-dist-box.is-weekend{border-top-color:#E99A35}
.mt-rep-dist-box.is-leave{border-top-color:#16A477}
.mt-rep-dist-box small{display:block;font-size:11px;font-weight:600;color:var(--mt-muted)}
.mt-rep-dist-box b{display:block;margin-top:5px;font-size:17px;color:var(--mt-text)}
.mt-rep-actions{display:flex;justify-content:center;margin-top:14px}
.mt-rep-empty{padding:18px 14px;border:1px dashed #D6DEE8;border-radius:12px;background:var(--surface);color:var(--mt-muted);font-size:13px;text-align:center;margin-top:10px}
.mt-rep-empty p{margin:0}
.mt-rep-error{color:#DC4C4C}
.mt-rep-compare-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
.mt-rep-compare-box{background:var(--surface);border:1px solid var(--mt-border);border-radius:12px;padding:12px;min-width:0}
.mt-rep-compare-box h4{margin:0 0 8px;text-align:center;font-size:13px;color:var(--mt-text)}
.mt-rep-compare-row{display:flex;justify-content:space-between;align-items:baseline;gap:8px;padding:6px 0;border-top:1px solid var(--mt-border);font-size:13px}
.mt-rep-compare-row:first-of-type{border-top:0}
.mt-rep-compare-row span{color:var(--mt-muted)}
.mt-rep-compare-row b{color:var(--mt-text);overflow-wrap:anywhere;text-align:right}
.mt-rep-compare-row b.is-good{color:#16A477}
.mt-rep-compare-row b.is-warn{color:#E99A35}
.mt-rep-chart-scroll{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:14px;padding-bottom:4px}
.mt-rep-chart{display:flex;align-items:flex-end;gap:10px;min-width:760px;height:210px;padding:8px 4px 0;border-bottom:1px solid var(--mt-border);box-sizing:border-box}
.mt-rep-chart-col{flex:1 1 0;min-width:48px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:6px}
.mt-rep-chart-val{font-size:11px;font-weight:650;color:var(--mt-muted);white-space:nowrap}
.mt-rep-chart-track{display:flex;align-items:flex-end;justify-content:center;height:150px;width:100%}
.mt-rep-chart-bar{width:24px;max-width:70%;border-radius:6px 6px 0 0;background:#0069D5;min-height:2px}
.mt-rep-chart-bar.is-over{background:#16A477}
.mt-rep-chart-bar.is-under{background:#E99A35}
.mt-rep-chart-none{display:block;width:24px;max-width:70%;height:0;border-top:2px dashed #D6DEE8}
.mt-rep-chart-label{font-size:11px;font-weight:600;color:var(--mt-muted);white-space:nowrap}
.mt-rep-legend{display:flex;justify-content:center;align-items:center;gap:14px;margin-top:10px;font-size:12px;color:var(--mt-muted)}
.mt-rep-legend span{display:inline-flex;align-items:center;gap:5px}
.mt-rep-legend i{display:inline-block;width:9px;height:9px;border-radius:3px}
.mt-rep-legend i.is-over{background:#16A477}
.mt-rep-legend i.is-under{background:#E99A35}
.mt-rep-table-wrap{width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;margin-top:12px;border:1px solid var(--mt-border);border-radius:12px}
.mt-rep-table{width:100%;min-width:560px;border-collapse:collapse;font-size:13px}
.mt-rep-table th{text-align:left;padding:10px 12px;background:var(--surface);color:var(--mt-muted);font-size:11.5px;font-weight:650;white-space:nowrap}
.mt-rep-table td{padding:10px 12px;border-top:1px solid var(--mt-border);color:var(--mt-text);vertical-align:middle;white-space:nowrap}
.mt-rep-table td.is-period{font-weight:600;white-space:normal;min-width:150px}
.mt-rep-table td.is-good{color:#16A477;font-weight:650}
.mt-rep-table td.is-warn{color:#E99A35;font-weight:650}
.mt-rep-table tr.is-selected td{background:#E0EFFC}
@media (max-width:700px){
  .mt-rep-filter-label{max-width:none}
  .mt-rep-stats{grid-template-columns:1fr}
  .mt-rep-dist{grid-template-columns:1fr}
  .mt-rep-compare-grid{grid-template-columns:1fr}
  .mt-rep-actions .mt-btn{width:100%}
  .mt-rep-chart{height:190px}
  .mt-rep-chart-track{height:132px}
}

/* ===== ANA PLAN AŞAMA 5: Ana Sayfa akıllı panel ===== */
.mt-home[hidden]{display:none!important}
body.mt-home-dashboard-on[data-mt-view="home"] #root main[class*="_page_"] [data-mt-sec="today"]{display:none!important}
.mt-home .mt-home-card{text-align:left}
.mt-home .mt-home-card h2,.mt-home .mt-home-card h3{text-align:center}
.mt-home-period-label{margin:0 0 4px;font-size:12px;font-weight:600;color:var(--mt-muted);text-align:center}
.mt-home-note{margin:10px 0 0;font-size:12px;line-height:1.5;color:var(--mt-muted);text-align:center}
.mt-home-stats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-top:12px}
.mt-home-stat{background:var(--surface);border:1px solid var(--mt-border);border-radius:12px;padding:12px;text-align:center;min-width:0}
.mt-home-stat small{display:block;font-size:11px;font-weight:600;color:var(--mt-muted)}
.mt-home-stat b{display:block;margin-top:5px;font-size:16px;color:var(--mt-text);overflow-wrap:anywhere}
.mt-home-stat b.is-good{color:#16A477}
.mt-home-stat b.is-warn{color:#E99A35}
.mt-home-stat.is-muted b{font-size:13px;color:var(--mt-muted)}
.mt-home-stat-note{display:block;margin-top:5px;font-size:11px;line-height:1.4;color:var(--mt-muted)}
.mt-home-today{display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;margin-top:12px;background:var(--surface);border:1px solid var(--mt-border);border-radius:12px;padding:14px;text-align:left}
.mt-home-today-badge{display:inline-flex;align-items:center;justify-content:center;min-width:76px;padding:7px 14px;border-radius:999px;font-size:14px;font-weight:700;white-space:nowrap}
.mt-home-today-badge.is-work{background:#E0EFFC;color:var(--accent-foreground)}
.mt-home-today-badge.is-holiday{background:#FFF4E5;color:#B45309}
.mt-home-today-badge.is-off{background:#E7F6EF;color:#0F7A58}
.mt-home-today-info{display:flex;flex-direction:column;gap:3px;min-width:0}
.mt-home-today-info strong{font-size:15px;color:var(--mt-text)}
.mt-home-today-info span{font-size:13px;color:var(--mt-muted)}
.mt-home-next{margin-top:12px;padding:12px 14px;border:1px solid var(--mt-border);border-radius:12px;background:var(--mt-card);display:flex;flex-direction:column;align-items:center;gap:4px;text-align:center}
.mt-home-next small{font-size:11px;font-weight:600;color:var(--mt-muted)}
.mt-home-next strong{font-size:15px;color:var(--mt-text)}
.mt-home-countdown{font-size:13px;font-weight:650;color:#0069D5}
.mt-home-change-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}
.mt-home-change-box{background:var(--surface);border:1px solid var(--mt-border);border-radius:12px;padding:12px;min-width:0;text-align:center}
.mt-home-change-box>small{display:block;font-size:11px;font-weight:600;color:var(--mt-muted)}
.mt-home-change-value{display:flex;align-items:center;justify-content:center;gap:5px;margin-top:5px;font-size:16px;overflow-wrap:anywhere}
.mt-home-change-value.is-good{color:#16A477}
.mt-home-change-value.is-warn{color:#E99A35}
.mt-home-change-value.is-neutral{color:var(--mt-muted)}
.mt-home-change-arrow{font-size:11px;line-height:1}
.mt-home-change-arrow.is-good{color:#16A477}
.mt-home-change-arrow.is-warn{color:#E99A35}
.mt-home-change-arrow.is-neutral{color:var(--mt-muted)}
.mt-home-change-note{display:block;margin-top:5px;font-size:11px;line-height:1.4;color:var(--mt-muted)}
.mt-home-chart{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:8px;align-items:end;height:170px;margin-top:14px;padding:6px 2px 0;border-bottom:1px solid var(--mt-border);box-sizing:border-box}
.mt-home-chart-col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:4px;min-width:0}
.mt-home-chart-val{font-size:11px;font-weight:650;color:var(--mt-muted)}
.mt-home-chart-track{display:flex;align-items:flex-end;justify-content:center;height:105px;width:100%}
.mt-home-chart-bar{display:block;width:24px;max-width:72%;border-radius:6px 6px 0 0;background:#0069D5}
.mt-home-chart-col.is-today .mt-home-chart-bar{background:#16A477}
.mt-home-chart-zero{display:block;width:20px;max-width:64%;height:0;border-top:2px dashed #D6DEE8}
.mt-home-chart-day{font-size:10.5px;font-weight:600;color:var(--mt-muted);white-space:nowrap}
.mt-home-chart-date{font-size:10px;color:#94A3B8;line-height:1.2}
.mt-home-chart-col.is-today .mt-home-chart-day{color:#0069D5}
.mt-home-empty{padding:18px 14px;border:1px dashed #D6DEE8;border-radius:12px;background:var(--surface);color:var(--mt-muted);font-size:13px;text-align:center;margin-top:10px}
.mt-home-empty p{margin:0}
.mt-home-empty-note{margin-top:5px!important;font-size:12px;line-height:1.5}
.mt-home-empty .mt-btn{margin-top:12px}
.mt-home-error{color:#DC4C4C}
@media (max-width:900px){
  .mt-home-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media (max-width:700px){
  .mt-home-stats{grid-template-columns:1fr}
  .mt-home-change-grid{grid-template-columns:1fr}
  .mt-home-empty .mt-btn{width:100%}
  .mt-home-chart{height:150px;gap:4px}
  .mt-home-chart-track{height:90px}
  .mt-home-chart-bar{width:18px}
  .mt-home-chart-val{font-size:10px}
  .mt-home-chart-day{font-size:10px}
}

/* ===== ANA PLAN AŞAMA 6: Vardiya bölümü ===== */
body.mt-shell-on.mt-shift-dashboard-on[data-mt-view="vardiya"] #root main[class*="_page_"] [data-mt-sec="takvim"],
body.mt-shell-on.mt-shift-dashboard-on[data-mt-view="vardiya"] #root main[class*="_page_"] [data-mt-sec="gunDuzenle"],
body.mt-shell-on.mt-shift-dashboard-on[data-mt-view="vardiya"] #root main[class*="_page_"] [data-mt-sec="mesaiGiris"],
body.mt-shell-on.mt-shift-dashboard-on[data-mt-view="vardiya"] #root main[class*="_page_"] [data-mt-sec="vardiyaDongusu"]{display:none!important}
.mt-shift[hidden]{display:none!important}
.mt-shift .mt-shift-card{text-align:left}
.mt-shift .mt-shift-card h2,.mt-shift .mt-shift-card h3{text-align:center}
.mt-shift .mt-shift-card h3{margin:0 0 6px;font:600 18px/1.3 ui-sans-serif,system-ui,sans-serif;color:var(--mt-text)}
.mt-shift-tabs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:14px;padding:4px;background:#EAF2F8;border-radius:12px}
.mt-shift-tab{min-height:44px;padding:8px 6px;border:0;border-radius:9px;background:transparent;color:var(--mt-muted);font:650 13px/1.25 ui-sans-serif,system-ui,sans-serif;cursor:pointer;white-space:normal}
.mt-shift-tab.is-active{background:var(--mt-card);color:var(--mt-brand);box-shadow:0 1px 4px rgba(23,43,77,.1)}
.mt-shift-notice{margin:0 0 12px;padding:11px 14px;border:1px solid #B8E3D2;border-radius:12px;background:#E7F6EF;color:#0F7A58;font-size:13px;font-weight:600;text-align:center}
.mt-shift-notice.is-error{border-color:#F2C3C3;background:#FDEEEE;color:#B62F2F}
.mt-shift-empty{padding:18px 14px;border:1px dashed #D6DEE8;border-radius:12px;background:var(--surface);color:var(--mt-muted);font-size:13px;text-align:center;margin-top:10px}
.mt-shift-empty p{margin:0}
.mt-shift-empty .mt-btn{margin-top:12px}
.mt-shift-empty-plain{margin-top:8px}
.mt-shift-empty-card h3{margin-top:0}
.mt-shift-empty-note{margin:0 auto;max-width:560px;font-size:13px;line-height:1.5;color:var(--mt-muted)}
.mt-shift-empty-card .mt-btn{margin-top:12px}
.mt-shift-note{margin:10px 0 0;font-size:12px;line-height:1.5;color:var(--mt-muted);text-align:center}
.mt-shift-cal-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:2px}
.mt-shift-cal-month{flex:1;min-width:0;text-align:center}
.mt-shift-cal-month .mt-card-eyebrow{margin-bottom:3px}
.mt-shift-cal-month h2{text-transform:capitalize}
.mt-shift-nav-btn{width:44px;height:44px;flex:0 0 44px;display:grid;place-items:center;border:1px solid var(--mt-border);border-radius:12px;background:var(--mt-card);color:var(--mt-brand);font-size:26px;line-height:1;font-weight:600;cursor:pointer}
.mt-shift-nav-btn:hover{background:var(--mt-brand-soft);border-color:#C9DBFF}
.mt-shift-cal-tools{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px}
.mt-shift-cal-tools .mt-btn{flex:0 1 auto}
.mt-shift-weekdays{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;margin-top:14px;text-align:center;font-size:11px;font-weight:700;color:var(--mt-muted)}
.mt-shift-cal-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px;width:100%;margin-top:5px;box-sizing:border-box}
.mt-shift-day{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:3px;min-width:0;min-height:62px;padding:6px 3px 5px;border:1px solid var(--mt-border);border-radius:10px;background:var(--mt-card);color:var(--mt-text);font:inherit;box-sizing:border-box;overflow:hidden}
button.mt-shift-day{cursor:pointer;transition:transform .12s ease,box-shadow .12s ease}
button.mt-shift-day:hover{box-shadow:0 3px 10px rgba(23,43,77,.1)}
button.mt-shift-day:active{transform:scale(.97)}
.mt-shift-day.is-empty{border-color:transparent;background:transparent;box-shadow:none;pointer-events:none}
.mt-shift-day.is-neutral{background:var(--surface);color:#475569}
.mt-shift-day.is-day{background:var(--mt-brand-soft);border-color:#BBD4FF;color:#31536F}
.mt-shift-day.is-night{background:#EEF0FA;border-color:#C5CCEB;color:var(--mt-brand-strong)}
.mt-shift-day.is-weekend{background:#FFF4E5;border-color:#F4D3A5;color:#8A4B08}
.mt-shift-day.is-leave{background:#E7F6EF;border-color:#B8E3D2;color:#0F7A58}
.mt-shift-day.is-holiday{background:#FDEEEE;border-color:#F2C3C3;color:#B62F2F}
.mt-shift-day.is-today{outline:2px solid var(--mt-brand-strong);outline-offset:-3px;font-weight:700}
.mt-shift-day-num{font-size:13px;font-weight:700;line-height:1.1}
.mt-shift-day-tag{display:inline-flex;align-items:center;justify-content:center;max-width:100%;padding:2px 5px;border-radius:999px;background:var(--mt-muted);color:#fff;font-size:9px;font-weight:700;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mt-shift-day-time{max-width:100%;font-size:9px;font-weight:600;line-height:1.15;color:inherit;opacity:.85;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mt-shift-day.is-weekend .mt-shift-day-tag{background:var(--mt-orange);color:#fff}
.mt-shift-day.is-weekend .mt-shift-day-tag.is-day{background:var(--mt-brand);color:#fff}
.mt-shift-day.is-weekend .mt-shift-day-tag.is-night{background:var(--mt-brand-strong);color:#fff}
.mt-shift-day.is-leave .mt-shift-day-tag{background:var(--mt-green);color:#fff}
.mt-shift-day.is-holiday .mt-shift-day-tag{background:var(--mt-red);color:#fff}
.mt-shift-day.is-holiday .mt-shift-day-tag.is-day{background:var(--mt-brand);color:#fff}
.mt-shift-day.is-holiday .mt-shift-day-tag.is-night{background:var(--mt-brand-strong);color:#fff}
.mt-shift-day.is-day .mt-shift-day-tag{background:var(--mt-brand);color:#fff}
.mt-shift-day.is-night .mt-shift-day-tag{background:var(--mt-brand-strong);color:#fff}
.mt-shift-legend{display:flex;justify-content:center;align-items:center;flex-wrap:wrap;gap:8px 14px;margin-top:14px;font-size:12px;color:var(--mt-muted)}
.mt-shift-legend span{display:inline-flex;align-items:center;gap:5px}
.mt-shift-legend i{display:inline-block;width:10px;height:10px;border-radius:3px}
.mt-shift-legend i.is-day{background:var(--mt-brand)}
.mt-shift-legend i.is-night{background:var(--mt-brand-strong)}
.mt-shift-legend i.is-weekend{background:var(--mt-orange)}
.mt-shift-legend i.is-leave{background:var(--mt-green)}
.mt-shift-legend i.is-holiday{background:var(--mt-red)}
.mt-shift-list{display:flex;flex-direction:column;gap:8px;margin-top:12px}
.mt-shift-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 12px;border:1px solid var(--mt-border);border-radius:12px;background:var(--surface);min-width:0}
.mt-shift-row-main{display:flex;flex-direction:column;gap:4px;min-width:0}
.mt-shift-row-main strong{font-size:13px;color:var(--mt-text);overflow-wrap:anywhere}
.mt-shift-row-sub{font-size:12px;line-height:1.4;color:var(--mt-muted);overflow-wrap:anywhere}
.mt-shift-row-side{display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-end;flex:0 0 auto}
.mt-shift-pill{display:inline-flex;align-items:center;justify-content:center;padding:4px 9px;border-radius:999px;font-size:11px;font-weight:700;white-space:nowrap}
.mt-shift-pill.is-day{background:var(--mt-brand-soft);color:var(--accent-foreground)}
.mt-shift-pill.is-night{background:#EEF0FA;color:var(--mt-brand-strong)}
.mt-shift-pill.is-off{background:#E7F6EF;color:#0F7A58}
.mt-shift-remaining{font-size:12px;color:var(--mt-brand);white-space:nowrap}
.mt-shift-list-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:4px}
.mt-shift-list-title{min-width:0;flex:1 1 220px}
.mt-shift-list-title h3{text-align:left!important;margin-bottom:4px}
.mt-shift-list-title .mt-shift-note{text-align:left;margin-top:0}
.mt-shift-small-btn{min-height:40px;padding:0 11px;font-size:12px}
.mt-shift-leave-summary{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin-top:14px}
.mt-shift-leave-stat{background:var(--surface);border:1px solid var(--mt-border);border-radius:12px;padding:12px;text-align:center;min-width:0}
.mt-shift-leave-stat small{display:block;font-size:11px;font-weight:600;color:var(--mt-muted)}
.mt-shift-leave-stat b{display:block;margin-top:5px;font-size:16px;color:var(--mt-text);overflow-wrap:anywhere}
.mt-shift-leave-stat span{display:block;margin-top:5px;font-size:11px;line-height:1.4;color:var(--mt-muted)}
.mt-shift-leave-stat.is-period b{font-size:13px}
.mt-shift-form-title{margin:18px 0 0!important;font-size:14px!important;font-family:ui-sans-serif,system-ui,sans-serif!important;font-weight:650!important;color:var(--mt-text);text-align:left!important}
.mt-shift-leave-form{display:flex;flex-direction:column;gap:10px;margin-top:10px;padding:14px;border:1px solid var(--mt-border);border-radius:12px;background:var(--surface)}
.mt-shift-form-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.mt-shift-leave-form label,.mt-shift-form label{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:650;color:#475569;text-align:left;min-width:0}
.mt-shift-input{width:100%;min-width:0;min-height:44px;padding:9px 11px;border:1px solid #D6DEE8;border-radius:10px;background:var(--mt-card);color:var(--mt-text);font:inherit;font-size:15px;box-sizing:border-box}
.mt-shift-input:disabled{background:#EAF2F8;color:#94A3B8;opacity:1}
.mt-shift-input:focus{outline:0;border-color:var(--mt-brand);box-shadow:0 0 0 3px rgba(52,120,246,.2)}
.mt-shift-leave-form .mt-btn{align-self:flex-start;min-height:44px}
.mt-shift-error{margin:0;min-height:16px;font-size:12px;font-weight:600;color:var(--mt-red);text-align:left}
.mt-shift-error:empty{display:none}
.mt-shift-modal-backdrop{position:fixed;inset:0;z-index:100020;display:flex;align-items:center;justify-content:center;padding:14px;background:rgba(16,43,69,.5);backdrop-filter:blur(3px);box-sizing:border-box;overflow-y:auto}
.mt-shift-modal{width:min(100%,480px);max-height:calc(100vh - 28px);overflow-y:auto;padding:18px;border:1px solid var(--mt-border);border-radius:16px;background:var(--mt-card);color:var(--mt-text);box-shadow:0 18px 44px rgba(23,43,77,.22);box-sizing:border-box;font-family:ui-sans-serif,system-ui,sans-serif;text-align:left}
.mt-shift-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;margin-bottom:10px}
.mt-shift-modal-heading{min-width:0}
.mt-shift-modal-heading h3{margin:0;font:600 20px/1.25 ui-sans-serif,system-ui,sans-serif;color:var(--mt-text)}
.mt-shift-icon-btn{width:44px;height:44px;flex:0 0 44px;display:grid;place-items:center;border:1px solid var(--mt-border);border-radius:12px;background:var(--mt-card);color:#475569;font-size:24px;line-height:1;cursor:pointer}
.mt-shift-icon-btn:hover{background:var(--surface);color:var(--mt-brand)}
.mt-shift-form{display:flex;flex-direction:column;gap:11px}
.mt-shift-field-label{font-size:12px;font-weight:650;color:#475569}
.mt-shift-type-group{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.mt-shift-type-btn{min-height:44px;padding:6px;border:1px solid #D6DEE8;border-radius:10px;background:var(--mt-card);color:#475569;font-size:13px;font-weight:650;cursor:pointer}
.mt-shift-type-btn.is-active{background:var(--mt-brand);border-color:var(--mt-brand);color:#fff}
.mt-shift-help{margin:0;font-size:11.5px;line-height:1.45;color:var(--mt-muted)}
.mt-shift-modal-info{display:flex;flex-direction:column;gap:6px}
.mt-shift-modal-info:empty{display:none}
.mt-shift-info{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border:1px solid #D6DEE8;border-radius:10px;background:var(--surface);font-size:12px;line-height:1.45;color:#475569}
.mt-shift-info strong{font-size:12px;color:var(--mt-text)}
.mt-shift-info.is-holiday{border-color:#F2C3C3;background:#FDEEEE;color:#8E2B2B}
.mt-shift-info.is-holiday strong{color:#B62F2F}
.mt-shift-info.is-arife{border-color:#F4D3A5;background:#FFF4E5;color:#8A4B08}
.mt-shift-info.is-arife strong{color:#8A4B08}
.mt-shift-info.is-warning{border-color:#F4D3A5;background:#FFF4E5;color:#8A4B08}
.mt-shift-info.is-warning strong{color:#8A4B08}
.mt-shift-info.is-info{border-color:#C9DBFF;background:var(--mt-brand-soft);color:var(--accent-foreground)}
.mt-shift-info.is-info strong{color:var(--accent-foreground)}
.mt-shift-info.is-neutral{border-color:var(--mt-border);background:var(--surface)}
.mt-shift-form-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:4px}
.mt-shift-form-actions .mt-btn{flex:1 1 120px;min-height:44px}
@media (max-width:700px){
  .mt-shift-leave-summary{grid-template-columns:1fr}
  .mt-shift-form-grid{grid-template-columns:1fr}
  .mt-shift-row{flex-direction:column;align-items:stretch}
  .mt-shift-row-side{justify-content:flex-start}
  .mt-shift-row-actions .mt-shift-small-btn{flex:1 1 90px;min-height:44px}
  .mt-shift-list-head .mt-btn{width:100%}
  .mt-shift-leave-form .mt-btn{align-self:stretch}
}
@media (max-width:560px){
  .mt-shift-tabs{gap:4px;padding:3px}
  .mt-shift-tab{font-size:12px;padding:7px 4px}
  .mt-shift-weekdays{gap:4px;font-size:10px}
  .mt-shift-cal-grid{gap:4px}
  .mt-shift-day{min-height:56px;padding:5px 2px 4px;border-radius:8px}
  .mt-shift-day-num{font-size:12px}
  .mt-shift-day-tag{font-size:8.5px;padding:2px 4px}
  .mt-shift-cal-tools .mt-btn{flex:1 1 140px}
  .mt-shift-modal-backdrop{padding:8px;align-items:flex-start}
  .mt-shift-modal{padding:14px;max-height:calc(100vh - 16px);margin:auto 0}
  .mt-shift-form-actions .mt-btn{flex:1 1 100%}
}

/* ===== ANA PLAN AŞAMA 7: Asistan görünümü ve bildirim yönetimi ===== */
body.mt-shell-on[data-mt-view="asistan"] #mesai-ai-launcher,
body.mt-shell-on[data-mt-view="asistan"] #mesai-ai-panel{display:none!important}
body.mt-shell-on.mt-notify-dashboard-on[data-mt-view="ayarlar"] #root main[class*="_page_"] [data-mt-sec="hatirlatma"]{display:none!important}
.mt-asistan[hidden],.mt-notify[hidden]{display:none!important}
.mt-asistan .mt-asistan-card,.mt-notify .mt-notify-card{text-align:left}
.mt-asistan .mt-asistan-card h2,.mt-asistan .mt-asistan-card h3,
.mt-notify .mt-notify-card h2,.mt-notify .mt-notify-card h3{text-align:center}
.mt-asistan .mt-asistan-card h3,.mt-notify .mt-notify-card h3{margin:0 0 6px;font:600 18px/1.3 ui-sans-serif,system-ui,sans-serif;color:var(--mt-text)}
.mt-asistan-head{display:flex;flex-direction:column;align-items:center}
.mt-asistan-head-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:12px}
.mt-asistan-head-actions .mt-btn{min-height:40px}
.mt-asistan-chat-card{padding-bottom:14px}
.mt-asistan-messages{display:flex;flex-direction:column;gap:10px;height:min(52vh,440px);min-height:240px;overflow-y:auto;padding:12px;border:1px solid var(--mt-border);border-radius:12px;background:var(--surface);overscroll-behavior:contain;box-sizing:border-box}
.mt-asistan-msg-wrap{display:flex;flex-direction:column;align-items:flex-start;max-width:88%;min-width:0}
.mt-asistan-msg-wrap.is-user{align-self:flex-end;align-items:flex-end}
.mt-asistan-msg-wrap.is-bot{align-self:flex-start}
.mt-asistan-msg{max-width:100%;padding:10px 12px;border-radius:13px;font-size:13.5px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;box-sizing:border-box}
.mt-asistan-msg.is-user{background:var(--mt-brand);color:#fff;border-bottom-right-radius:4px}
.mt-asistan-msg.is-bot{background:var(--mt-card);border:1px solid var(--mt-border);color:var(--mt-text);border-bottom-left-radius:4px}
.mt-asistan-pending{margin-top:7px;width:100%;padding:11px 12px;border:1px solid #F4D3A5;border-radius:12px;background:#FFF4E5;color:#6B3E08;font-size:12.5px;line-height:1.45;box-sizing:border-box}
.mt-asistan-pending strong{display:block;color:#8A4B08;font-size:13px}
.mt-asistan-pending p{margin:5px 0;white-space:pre-wrap;overflow-wrap:anywhere}
.mt-asistan-pending small{display:block;color:#8A4B08;line-height:1.4}
.mt-asistan-pending-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:9px}
.mt-asistan-small-btn{min-height:40px;padding:0 12px;font-size:12px;flex:1 1 120px}
.mt-asistan-error{margin:6px 0 0;font-size:12px;font-weight:600;color:var(--mt-red)}
.mt-asistan-error:empty{display:none}
.mt-asistan-typing{display:inline-flex;align-items:center;gap:4px;color:var(--mt-muted)}
.mt-asistan-dot{display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--mt-brand);animation:mt-asistan-bounce 1s infinite ease-in-out}
.mt-asistan-dot:nth-child(2){animation-delay:.15s}
.mt-asistan-dot:nth-child(3){animation-delay:.3s}
.mt-asistan-typing-text{margin-left:5px;font-size:12px;font-weight:600;color:var(--mt-muted)}
@keyframes mt-asistan-bounce{0%,80%,100%{transform:translateY(0);opacity:.45}40%{transform:translateY(-4px);opacity:1}}
.mt-asistan-suggestions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}
.mt-asistan-suggestion{min-height:44px;padding:8px 12px;border:1px solid #BFDDF6;border-radius:11px;background:var(--mt-brand-soft);color:var(--accent-foreground);font:650 12.5px/1.35 ui-sans-serif,system-ui,sans-serif;text-align:left;cursor:pointer;box-sizing:border-box}
.mt-asistan-suggestion:hover{background:#CFE6FA;border-color:var(--mt-brand)}
.mt-asistan-suggestion:disabled{opacity:.55;cursor:wait}
.mt-asistan-form{display:flex;gap:8px;margin-top:12px;align-items:stretch}
.mt-asistan-input{flex:1 1 auto;min-width:0;min-height:44px;padding:10px 12px;border:1px solid #D6DEE8;border-radius:11px;background:var(--mt-card);color:var(--mt-text);font:inherit;font-size:15px;box-sizing:border-box}
.mt-asistan-input:focus{outline:0;border-color:var(--mt-brand);box-shadow:0 0 0 3px rgba(52,120,246,.2)}
.mt-asistan-input:disabled{background:#EAF2F8;color:var(--mt-muted)}
.mt-asistan-send{flex:0 0 auto;min-height:44px;padding:0 16px}
.mt-asistan-send:disabled{opacity:.65;cursor:wait}
.mt-asistan-note{margin:10px 0 0;font-size:11.5px;line-height:1.5;color:var(--mt-muted);text-align:center}
.mt-notify-body{display:flex;flex-direction:column;gap:0}
.mt-notify-card h3{margin-bottom:8px}
.mt-notify-permission-card{display:flex;flex-direction:column;align-items:center}
.mt-notify-permission-tag{display:inline-flex;align-items:center;justify-content:center;padding:5px 11px;border-radius:999px;font-size:12px;font-weight:700;margin:2px 0 8px}
.mt-notify-permission-tag.is-granted{background:#E7F6EF;color:#0F7A58}
.mt-notify-permission-tag.is-denied{background:#FDEEEE;color:#B62F2F}
.mt-notify-permission-tag.is-default{background:#FFF4E5;color:#8A4B08}
.mt-notify-permission-tag.is-unsupported{background:#EAF2F8;color:var(--mt-muted)}
.mt-notify-text{margin:0 auto;max-width:660px;font-size:13px;line-height:1.55;color:var(--mt-muted);text-align:center}
.mt-notify-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;width:100%;margin-top:12px}
.mt-notify-actions .mt-btn{min-height:44px;flex:0 1 auto}
.mt-notify-form{display:flex;flex-direction:column;gap:12px;margin-top:12px}
.mt-notify-toggle-row{display:flex;align-items:center;gap:11px;padding:12px 14px;border:1px solid var(--mt-border);border-radius:12px;background:var(--surface);cursor:pointer;text-align:left}
.mt-notify-checkbox{width:22px;height:22px;flex:0 0 22px;margin:0;accent-color:var(--mt-brand)}
.mt-notify-toggle-text{display:flex;flex-direction:column;gap:3px;min-width:0}
.mt-notify-toggle-text strong{font-size:14px;color:var(--mt-text)}
.mt-notify-toggle-text small{font-size:12px;line-height:1.4;color:var(--mt-muted)}
.mt-notify-field{display:flex;flex-direction:column;gap:5px;font-size:12px;font-weight:650;color:#475569;text-align:left;max-width:320px;width:100%;margin:0 auto}
.mt-notify-input{width:100%;min-height:44px;padding:9px 12px;border:1px solid #D6DEE8;border-radius:10px;background:var(--mt-card);color:var(--mt-text);font:inherit;font-size:15px;box-sizing:border-box}
.mt-notify-input:disabled{background:#EAF2F8;color:#94A3B8;opacity:1}
.mt-notify-input:focus{outline:0;border-color:var(--mt-brand);box-shadow:0 0 0 3px rgba(52,120,246,.2)}
.mt-notify-field-note{font-size:11.5px;font-weight:400;line-height:1.4;color:var(--mt-muted)}
.mt-notify-hint{margin:0;font-size:12px;line-height:1.5;color:var(--mt-muted);text-align:center}
.mt-notify-status{margin:0;min-height:18px;font-size:12.5px;font-weight:600;line-height:1.45;color:#475569;text-align:center}
.mt-notify-status.is-ok{color:#0F7A58}
.mt-notify-status.is-warn{color:#8A4B08}
.mt-notify-status.is-error{color:#B62F2F}
.mt-notify-status:empty{display:none}
.mt-notify-pref-card .mt-btn:disabled{opacity:.6;cursor:wait}
.mt-notify-info-card{text-align:center}
.mt-notify-info-card .mt-notify-text+.mt-notify-text{margin-top:8px}
@media (max-width:560px){
  .mt-asistan-head-actions .mt-btn{width:100%}
  .mt-asistan-messages{height:48vh;min-height:220px;padding:10px}
  .mt-asistan-msg-wrap{max-width:94%}
  .mt-asistan-suggestions{grid-template-columns:1fr}
  .mt-asistan-form{gap:6px}
  .mt-asistan-send{padding:0 12px;font-size:12.5px}
  .mt-notify-actions .mt-btn{flex:1 1 100%}
  .mt-notify-field{max-width:none}
  .mt-notify-toggle-row{padding:11px 12px}
}

/* ===== ANA PLAN AŞAMA 8: Yedekleme, dışa aktarma ve geri yükleme ===== */
.mt-backup[hidden]{display:none!important}
.mt-backup-body{display:flex;flex-direction:column}
.mt-backup .mt-backup-card{text-align:left}
.mt-backup .mt-backup-card h2,.mt-backup .mt-backup-card h3{text-align:center}
.mt-backup .mt-backup-card h3{margin:0 0 6px;font:600 18px/1.3 ui-sans-serif,system-ui,sans-serif;color:var(--mt-text)}
.mt-backup .mt-backup-card h4{margin:0 0 6px;font-size:13px;color:var(--mt-text)}
.mt-backup-text{margin:0 auto;max-width:660px;font-size:13px;line-height:1.55;color:var(--mt-muted);text-align:center}
.mt-backup-last{margin:10px auto 0;max-width:660px;font-size:12.5px;font-weight:600;line-height:1.45;color:#0F7A58;text-align:center}
.mt-backup-last.is-warn{color:#8A4B08}
.mt-backup-main-btn{display:block;margin:12px auto 0;min-height:44px;min-width:200px}
.mt-backup-status{margin:10px auto 0;min-height:18px;max-width:660px;font-size:12.5px;font-weight:600;line-height:1.45;color:#475569;text-align:center}
.mt-backup-status:empty{display:none}
.mt-backup-status.is-ok{color:#0F7A58}
.mt-backup-status.is-warn{color:#8A4B08}
.mt-backup-status.is-error{color:#B62F2F}
.mt-backup-file{display:flex;flex-direction:column;gap:6px;max-width:420px;width:100%;margin:12px auto 0;font-size:12px;font-weight:650;color:#475569;text-align:left}
.mt-backup-file-input{width:100%;min-height:44px;padding:9px 12px;border:1px solid #D6DEE8;border-radius:10px;background:var(--mt-card);color:var(--mt-text);font:inherit;font-size:13px;box-sizing:border-box}
.mt-backup-file-input:focus{outline:0;border-color:var(--mt-brand);box-shadow:0 0 0 3px rgba(52,120,246,.2)}
.mt-backup-preview{margin:12px auto 0;max-width:560px;width:100%;padding:12px 14px;border:1px solid #D6DEE8;border-radius:12px;background:var(--surface);box-sizing:border-box}
.mt-backup-preview[hidden]{display:none}
.mt-backup-preview-meta{margin:0 0 8px;font-size:11.5px;color:var(--mt-muted)}
.mt-backup-preview-row{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid var(--mt-border);font-size:13px;line-height:1.4}
.mt-backup-preview-row span{color:#475569}
.mt-backup-preview-row b{color:var(--mt-text);text-align:right;overflow-wrap:anywhere}
.mt-backup-conflict{margin:12px auto 0;max-width:560px;width:100%;padding:10px 14px 12px;border:1px solid #F4D3A5;border-radius:12px;background:#FFF4E5;box-sizing:border-box}
.mt-backup-conflict[hidden]{display:none}
.mt-backup-conflict legend{padding:0 4px;font-size:12.5px;font-weight:700;color:#8A4B08}
.mt-backup-conflict-detail{margin:0 0 8px;font-size:12px;line-height:1.45;color:#6B3E08}
.mt-backup-radio{display:flex;align-items:center;gap:9px;min-height:44px;padding:10px 0;font-size:12.5px;line-height:1.4;color:var(--mt-text);cursor:pointer}
.mt-backup-radio input{width:18px;height:18px;flex:0 0 18px;margin:1px 0 0;accent-color:var(--mt-brand)}
.mt-backup-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:12px}
.mt-backup-actions .mt-btn{min-height:44px;flex:0 1 auto}
.mt-backup-actions .mt-btn[hidden]{display:none}
.mt-backup-export-actions{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:12px}
.mt-backup-export-actions .mt-btn{min-height:44px;flex:0 1 auto}
.mt-backup .mt-btn:disabled{opacity:.6;cursor:wait}
.mt-backup-info-card .mt-backup-text+.mt-backup-text{margin-top:8px}
@media (max-width:560px){
  .mt-backup-main-btn{width:100%;min-width:0}
  .mt-backup-actions .mt-btn{flex:1 1 100%}
  .mt-backup-export-actions .mt-btn{flex:1 1 100%}
  .mt-backup-preview-row{font-size:12px}
}
`;
})();

/* ===== B12 reference adaptation: white premium / balanced, preserving Mesai Takip behavior ===== */
(()=>{"use strict";
if(document.getElementById("mesai-b12-white-premium"))return;
const st=document.createElement("style");st.id="mesai-b12-white-premium";
st.textContent=`
:root{
 --mt-brand:#0f766e!important;--mt-brand-strong:#164e4a!important;--mt-brand-soft:#e8f4f2!important;
 --mt-bg:#f7f9fa!important;--mt-card:#ffffff!important;--mt-border:#e5eaed!important;
 --mt-text:#202b33!important;--mt-muted:#64727c!important;--mt-primary:#0f766e!important;
 --mt-primary-hover:#115e59!important;--background:#f7f9fa!important;--foreground:#202b33!important;
 --surface:#f7f9fa!important;--surface-foreground:#202b33!important;--card:#fff!important;
 --card-foreground:#202b33!important;--popup:#fff!important;--popup-foreground:#202b33!important;
 --sidebar:#fff!important;--sidebar-foreground:#202b33!important;--primary:#0f766e!important;
 --primary-foreground:#fff!important;--secondary:#f1f5f5!important;--secondary-foreground:#334155!important;
 --accent:#e8f4f2!important;--accent-foreground:#115e59!important;--muted:#f1f4f5!important;
 --muted-foreground:#64727c!important;--border:#e5eaed!important;
 --shadow:0 2px 10px rgba(24,39,48,.045)!important;
 --shadow-md:0 8px 24px rgba(24,39,48,.07)!important;
}
body{background:#f7f9fa!important;color:#202b33!important}
body.mt-shell-on .mt-sidebar{background:#fff!important;border-right:1px solid #e5eaed!important}
body.mt-shell-on .mt-brand-mark{background:#0f766e!important;color:#fff!important}
body.mt-shell-on .mt-nav-btn{color:#52616b!important}
body.mt-shell-on .mt-nav-btn.is-active{background:#e8f4f2!important;color:#0f766e!important}
body.mt-shell-on .mt-topbar{background:#fff!important;border-bottom:1px solid #e5eaed!important}
body.mt-shell-on .mt-topbar-title{color:#202b33!important}
body.mt-shell-on .mt-profile-btn{background:#fff!important;color:#334155!important;border-color:#e5eaed!important}
body.mt-shell-on .mt-bottom-nav{background:#fff!important;border-top:1px solid #e5eaed!important}
body.mt-shell-on .mt-bottom-btn.is-active{color:#0f766e!important}
body.mt-shell-on .mt-view-toolbar .mt-btn-active{background:#e8f4f2!important;color:#0f766e!important;border-color:#cfe5e1!important;font-weight:700!important}
#root [class*="_page_"]{color:#202b33!important}
#root [class*="_card_"],#root [class*="_panel_"],#root [class*="_section_"],
#root [class*="_summary_"],#root [class*="_calendarSection_"],
#root [class*="_editCard_"],#root [class*="_todayCard_"]{
 background:#fff!important;border-color:#e5eaed!important;
 box-shadow:0 2px 10px rgba(24,39,48,.035)!important;border-radius:14px!important
}
#root [class*="_eyebrow_"]{color:#0f766e!important}
#root button[class*="_primary_"],#root button[class*="_submit_"],
#root [class*="_primaryButton_"],#root [class*="_saveButton_"]{
 background:#0f766e!important;color:#fff!important;border-color:#0f766e!important
}
#root button[class*="_secondary_"],#root [class*="_secondaryButton_"]{
 background:#f1f5f5!important;color:#334155!important;border-color:#e5eaed!important
}
#root input,#root select,#root textarea{
 background:#fff!important;color:#202b33!important;border-color:#dce4e7!important
}
#mesai-ai-launcher,#mesai-ai-head,.mesai-pwa-install,.mesai-pwa-close,
.mesai-weekly-enable{background:#0f766e!important;border-color:#0f766e!important}
#mesai-ai-launcher{right:max(16px,env(safe-area-inset-right))!important}
body.mt-shell-on .mt-sidebar{box-shadow:1px 0 0 rgba(24,39,48,.02)}
.mt-help-overlay[hidden]{display:none!important}
.mt-help-overlay{position:fixed;inset:0;z-index:20000;background:rgba(15,23,32,.42);
 display:flex;align-items:center;justify-content:center;padding:18px;box-sizing:border-box}
.mt-help-dialog{width:min(620px,100%);max-height:min(82dvh,760px);overflow:auto;
 background:#fff;border:1px solid #e5eaed;border-radius:18px;padding:22px;
 box-shadow:0 24px 70px rgba(15,23,32,.2);color:#202b33}
.mt-help-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.mt-help-head h2{font-size:19px;font-weight:750;letter-spacing:-.3px;margin:0}
.mt-help-close{border:1px solid #e5eaed;border-radius:9px;background:#f7f9fa;
 padding:8px 12px;color:#334155;cursor:pointer}
.mt-help-intro{font-size:13px;color:#64727c;margin:8px 0 16px;line-height:1.6}
.mt-help-list{display:grid;gap:9px}
.mt-help-item{border:1px solid #e5eaed;border-radius:11px;padding:12px 14px;background:#fff}
.mt-help-item summary{font-size:13px;font-weight:700;cursor:pointer;list-style:none;padding-right:22px;position:relative}
.mt-help-item summary::-webkit-details-marker{display:none}
.mt-help-item summary:after{content:"+";position:absolute;right:0;top:-2px;color:#0f766e;font-size:18px}
.mt-help-item[open] summary:after{content:"−"}
.mt-help-item p{font-size:12px;line-height:1.65;color:#52616b;margin:10px 0 0}
@media(max-width:760px){
 body.mt-shell-on .mt-sidebar{background:#fff!important;border-bottom:1px solid #e5eaed!important}
 body.mt-shell-on .mt-nav-btn.is-active{background:#e8f4f2!important;color:#0f766e!important}
 .mt-help-dialog{padding:17px;border-radius:15px;max-height:calc(100dvh - 36px)}
 .mt-help-head h2{font-size:17px}
}
`;
document.head.append(st);
})();


/* ===== Weekly rota and recent work cards adapted from B12, powered by real user records ===== */
(()=>{"use strict";
if(document.getElementById("mesai-b12-home-cards"))return;
const st=document.createElement("style");st.id="mesai-b12-home-cards";
st.textContent=`
.mt-home-week-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:3px 0 13px}
.mt-home-week-heading h2{margin:0;font-size:17px;font-weight:750;letter-spacing:-.25px;color:#202b33}
.mt-home-week-heading .mt-btn{min-height:32px;padding:0 10px;font-size:11px}
.mt-home-week-list,.mt-home-recent-list{display:grid;gap:0}
.mt-home-week-row{display:grid;grid-template-columns:64px minmax(0,1fr) auto;align-items:center;gap:12px;padding:10px 2px;border-top:1px solid #edf1f2}
.mt-home-week-row.is-today{background:#f5faf9;border-radius:9px;padding-left:8px;padding-right:8px}
.mt-home-week-date{display:grid;gap:2px}
.mt-home-week-date strong{font-size:12px;color:#334155;text-transform:capitalize}
.mt-home-week-date span{font-size:11px;color:#84919a}
.mt-home-week-info{display:grid;gap:3px;min-width:0}
.mt-home-week-info strong{font-size:12px;color:#25323a}
.mt-home-week-info span{font-size:11px;color:#74818a}
.mt-home-week-status{font-size:10px;font-weight:650;border-radius:999px;padding:5px 8px;white-space:nowrap;background:#f1f5f5;color:#64727c}
.mt-home-week-status.is-done{background:#e8f4f2;color:#0f766e}
.mt-home-week-status.is-off{background:#f3f4f6;color:#66727b}
.mt-home-week-status.is-planned{background:#eef4fa;color:#49677c}
.mt-home-recent-row{display:grid;grid-template-columns:minmax(0,1fr) auto auto;align-items:center;gap:12px;padding:11px 2px;border-top:1px solid #edf1f2}
.mt-home-recent-info{display:grid;gap:3px;min-width:0}
.mt-home-recent-info strong{font-size:12px;color:#25323a;text-transform:capitalize}
.mt-home-recent-info span{font-size:11px;color:#74818a;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mt-home-recent-duration{font-size:13px;font-variant-numeric:tabular-nums;color:#202b33}
.mt-home-recent-status{font-size:10px;color:#0f766e;background:#e8f4f2;border-radius:999px;padding:5px 8px;white-space:nowrap}
@media(max-width:460px){
 .mt-home-week-row{grid-template-columns:52px minmax(0,1fr);gap:8px}
 .mt-home-week-status{grid-column:2;justify-self:start}
 .mt-home-recent-row{grid-template-columns:minmax(0,1fr) auto;gap:8px}
 .mt-home-recent-status{grid-column:1;justify-self:start}
}
`;
document.head.append(st);
})();


/* ===== B12 exact visual system adaptation: blue-white premium, desktop sidebar and mobile drawer ===== */
(()=>{"use strict";
if(document.getElementById("mesai-b12-exact-layout"))return;
const st=document.createElement("style");st.id="mesai-b12-exact-layout";
st.textContent=`
:root{
 --mt-brand:#2563eb!important;--mt-brand-strong:#1e3a8a!important;--mt-brand-soft:#eff6ff!important;
 --mt-bg:#f8fafc!important;--mt-card:#fff!important;--mt-border:#e2e8f0!important;
 --mt-text:#202b3c!important;--mt-muted:#64748b!important;--mt-primary:#2563eb!important;
 --mt-primary-hover:#1d4ed8!important;--mt-radius:12px!important;
 --background:oklch(98.5% .008 246)!important;--foreground:oklch(25% .035 251)!important;
 --card:#fff!important;--card-foreground:oklch(25% .035 251)!important;
 --popover:#fff!important;--popover-foreground:oklch(25% .035 251)!important;
 --primary:oklch(53% .19 254)!important;--primary-foreground:oklch(99% .004 250)!important;
 --secondary:oklch(95.5% .018 248)!important;--secondary-foreground:oklch(35% .07 252)!important;
 --muted:oklch(95.5% .012 246)!important;--muted-foreground:oklch(56% .035 252)!important;
 --accent:oklch(94% .04 250)!important;--accent-foreground:oklch(35% .09 252)!important;
 --border:oklch(91% .02 248)!important;--input:oklch(91% .02 248)!important;
 --ring:oklch(67% .14 254)!important;--sidebar:#fff!important;--sidebar-foreground:#202b3c!important;
 --sidebar-primary:#202b3c!important;--sidebar-primary-foreground:#fff!important;
 --sidebar-accent:#f1f5f9!important;--sidebar-accent-foreground:#202b3c!important;
 --sidebar-border:#e2e8f0!important;--radius:.75rem!important;
}
html,body{background:#f8fafc!important;color:#202b3c!important}
body.mt-shell-on{padding:69px 0 28px 252px!important;transition:padding-left .2s ease!important}
body.mt-shell-on.mt-sidebar-collapsed{padding-left:252px!important}
.mt-shell{font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif!important;color:#202b3c!important}
body.mt-shell-on .mt-sidebar{
 position:fixed!important;top:0!important;left:0!important;bottom:0!important;width:252px!important;
 min-width:252px!important;height:100dvh!important;min-height:100vh!important;
 display:flex!important;flex-direction:column!important;padding:24px 17px 16px!important;
 background:#fff!important;border-right:1px solid #e2e8f0!important;box-shadow:none!important;z-index:900!important
}
.mt-brand{gap:10px!important;padding:0 8px!important;min-height:42px!important}
.mt-brand-mark{width:38px!important;height:38px!important;flex:0 0 38px!important;border-radius:12px!important;
 background:#2563eb!important;color:#fff!important;font-size:0!important;position:relative!important}
.mt-brand-mark:before{content:"◷";font-size:24px;font-weight:700;color:#fff}
.mt-brand-name{font:750 18px/1.1 ui-sans-serif,system-ui,sans-serif!important;letter-spacing:-.7px!important;color:#202b3c!important}
.mt-workspace-label{margin:39px 8px 20px!important;color:#64748b!important;letter-spacing:1.05px!important;font-size:9px!important;font-weight:700!important}
.mt-side-nav{display:flex!important;flex:1 1 auto!important;min-height:0!important;flex-direction:column!important;gap:13px!important;overflow-y:auto!important}
.mt-nav-group{display:grid!important;gap:3px!important}
.mt-nav-group-label{margin:0 10px 8px!important;color:#64748b!important;font-size:9px!important;font-weight:750!important;letter-spacing:1px!important}
.mt-nav-btn{display:flex!important;align-items:center!important;gap:12px!important;width:100%!important;min-height:40px!important;
 padding:0 11px!important;border:0!important;border-radius:10px!important;background:transparent!important;
 color:#64748b!important;font-size:12px!important;font-weight:550!important;text-align:left!important}
.mt-nav-btn:hover{background:#f1f5f9!important;color:#202b3c!important}
.mt-nav-btn.is-active{background:#eff6ff!important;color:#2563eb!important;font-weight:700!important}
.mt-nav-btn .mt-icon{width:18px!important;height:18px!important;flex:0 0 18px!important;display:inline-flex!important}
.mt-icon svg{width:18px!important;height:18px!important;stroke-width:1.8!important}
.mt-nav-settings{margin-top:0!important}
.mt-sidebar-bottom{margin-top:auto!important;display:grid!important;gap:8px!important;padding-top:15px!important}
.mt-upgrade-card{border:1px solid #e2e8f0!important;border-radius:12px!important;background:#f8fafc!important;padding:14px!important}
.mt-upgrade-icon{width:28px!important;height:28px!important;display:grid!important;place-items:center!important;
 border-radius:9px!important;background:#eff6ff!important;color:#2563eb!important;margin-bottom:10px!important;font-size:18px!important}
.mt-upgrade-card strong{font-size:11px!important;font-weight:750!important;color:#202b3c!important}
.mt-upgrade-card p{font-size:10px!important;line-height:1.55!important;color:#64748b!important;margin:5px 0 10px!important}
.mt-upgrade-action{display:inline-flex!important;align-items:center!important;gap:7px!important;padding:0!important;
 background:transparent!important;border:0!important;color:#2563eb!important;font-size:10px!important;font-weight:700!important}
.mt-help-nav{display:flex!important;align-items:center!important;gap:12px!important;width:100%!important;
 min-height:40px!important;padding:0 11px!important;background:transparent!important;border:0!important;
 color:#64748b!important;font-size:12px!important;font-weight:600!important;text-align:left!important}
.mt-help-nav:hover{background:#f1f5f9!important;color:#202b3c!important}
.mt-sidebar-user{display:flex!important;align-items:center!important;gap:10px!important;border-top:1px solid #e2e8f0!important;padding:13px 4px 2px!important}
.mt-sidebar-avatar{width:33px!important;height:33px!important;flex:0 0 33px!important;background:#eff6ff!important;color:#2563eb!important}
.mt-sidebar-user-copy{display:grid!important;gap:3px!important;min-width:0!important;flex:1!important}
.mt-sidebar-user-copy strong{font-size:10px!important;color:#202b3c!important}
.mt-sidebar-user-copy span{font-size:9px!important;color:#64748b!important}
.mt-sidebar-user-menu{width:30px!important;height:30px!important;display:grid!important;place-items:center!important;border:0!important;background:transparent!important;color:#64748b!important}
.mt-topbar{position:fixed!important;top:0!important;left:252px!important;right:0!important;height:69px!important;z-index:800!important;
 display:flex!important;align-items:center!important;justify-content:space-between!important;gap:16px!important;
 padding:0 36px!important;background:rgba(255,255,255,.96)!important;backdrop-filter:blur(10px)!important;
 border-bottom:1px solid #e2e8f0!important;box-sizing:border-box!important}
.mt-topbar-left,.mt-topbar-actions{display:flex!important;align-items:center!important;gap:12px!important;min-width:0!important}
.mt-mobile-menu{display:none!important}
.mt-mobile-menu .mt-btn-label{display:none!important}
.mt-breadcrumb-home,.mt-breadcrumb-separator{color:#64748b!important;font-size:11px!important}
.mt-topbar-title{font:650 11px/1.2 ui-sans-serif,system-ui,sans-serif!important;color:#202b3c!important;margin:0!important}
.mt-topbar-actions{gap:9px!important}
.mt-date-chip{display:flex!important;align-items:center!important;gap:7px!important;padding:8px 10px!important;
 border:1px solid #e2e8f0!important;border-radius:9px!important;background:#fff!important;color:#64748b!important;font-size:10px!important}
.mt-date-icon{font-size:14px!important;color:#64748b!important}
.mt-top-icon-btn{width:34px!important;height:34px!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;
 border:1px solid transparent!important;border-radius:9px!important;background:transparent!important;color:#64748b!important;font-size:0!important}
.mt-top-icon-btn:hover{background:#f1f5f9!important;border-color:#e2e8f0!important}
.mt-top-icon-btn .mt-icon svg{width:18px!important;height:18px!important}
.mt-profile-btn{display:flex!important;align-items:center!important;justify-content:center!important;width:34px!important;height:34px!important;
 padding:0!important;border:0!important;border-radius:50%!important;background:#eff6ff!important;color:#2563eb!important}
.mt-profile-email{display:none!important}
.mt-avatar{width:34px!important;height:34px!important;border-radius:50%!important;background:#eff6ff!important;color:#2563eb!important}
.mt-collapse-btn{display:none!important}
.mt-bottom-nav{display:none!important}
body.mt-shell-on #root{min-width:0!important}
body.mt-shell-on #root main[class*="_page_"]{max-width:1460px!important;width:100%!important;margin:0 auto!important;
 padding:29px 36px 40px!important;gap:18px!important;box-sizing:border-box!important}
body.mt-shell-on #root main[class*="_page_"]>header[class*="_header_"],
body.mt-shell-on #root main[class*="_page_"]>nav[class*="_tabs_"]{display:none!important}
.mt-shell-extra{max-width:1460px!important;padding:24px 36px 0!important;margin:0 auto!important;box-sizing:border-box!important}
.mt-view-toolbar{gap:8px!important;margin-bottom:14px!important}
.mt-card{background:#fff!important;border:1px solid #e2e8f0!important;border-radius:12px!important;
 padding:18px 20px!important;box-shadow:0 1px 3px rgba(15,23,42,.035)!important;text-align:left!important}
.mt-card h2{font:650 16px/1.3 ui-sans-serif,system-ui,sans-serif!important;letter-spacing:-.25px!important;color:#202b3c!important;text-align:left!important}
.mt-card-eyebrow{font-size:9px!important;letter-spacing:1px!important;color:#2563eb!important}
.mt-btn,.mt-view-toolbar button{border-radius:9px!important;font-size:11px!important}
.mt-btn-primary{background:#2563eb!important;border-color:#2563eb!important;color:#fff!important}
.mt-btn-secondary{background:#fff!important;border-color:#e2e8f0!important;color:#334155!important}
.mt-btn-secondary:hover{background:#eff6ff!important;border-color:#bfdbfe!important;color:#1d4ed8!important}
#root [class*="_page_"]{color:#202b3c!important}
#root [class*="_card_"],#root [class*="_panel_"],#root [class*="_section_"],#root [class*="_summary_"],
#root [class*="_calendarSection_"],#root [class*="_editCard_"],#root [class*="_todayCard_"]{
 background:#fff!important;border:1px solid #e2e8f0!important;border-radius:12px!important;
 box-shadow:0 1px 3px rgba(15,23,42,.035)!important
}
#root [class*="_eyebrow_"]{color:#2563eb!important}
#root input,#root select,#root textarea{background:#fff!important;color:#202b3c!important;border-color:#e2e8f0!important;border-radius:9px!important}
#root button[class*="_primary_"],#root button[class*="_submit_"],#root [class*="_primaryButton_"],#root [class*="_saveButton_"]{
 background:#2563eb!important;color:#fff!important;border-color:#2563eb!important}
#mesai-ai-launcher{right:max(16px,env(safe-area-inset-right))!important}
.mt-home-dashboard-grid{display:grid!important;grid-template-columns:minmax(0,1.76fr) minmax(260px,.9fr)!important;align-items:start!important;gap:19px!important}
.mt-home-main-column,.mt-home-side-column{display:grid!important;gap:14px!important;min-width:0!important}
.mt-home-main-column>.mt-card:first-child{background:linear-gradient(135deg,#eff6ff,#fff 78%)!important;border-color:#dbeafe!important}
.mt-home-week-heading{margin:3px 0 13px!important}
.mt-home-week-heading h2{font-size:16px!important;color:#202b3c!important}
.mt-home-week-row{border-color:#edf1f5!important}
.mt-home-week-status.is-done,.mt-home-recent-status{background:#eff6ff!important;color:#2563eb!important}
.mt-home-week-status.is-planned{background:#f5f3ff!important;color:#6d5bd0!important}
.mt-help-overlay[hidden]{display:none!important}
.mt-help-overlay{position:fixed;inset:0;z-index:20000;background:rgba(15,23,42,.42);display:flex;align-items:center;justify-content:center;padding:18px}
.mt-help-dialog{width:min(620px,100%);max-height:min(82dvh,760px);overflow:auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:22px;box-shadow:0 24px 70px rgba(15,23,42,.2);color:#202b3c}
.mt-help-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.mt-help-head h2{font-size:19px;font-weight:750;margin:0}
.mt-help-close{border:1px solid #e2e8f0;border-radius:9px;background:#f8fafc;padding:8px 12px;color:#334155;cursor:pointer}
.mt-help-intro{font-size:13px;color:#64748b;margin:8px 0 16px;line-height:1.6}
.mt-help-list{display:grid;gap:9px}
.mt-help-item{border:1px solid #e2e8f0;border-radius:11px;padding:12px 14px;background:#fff}
.mt-help-item summary{font-size:13px;font-weight:700;cursor:pointer;list-style:none;padding-right:22px;position:relative}
.mt-help-item summary::-webkit-details-marker{display:none}
.mt-help-item summary:after{content:"+";position:absolute;right:0;top:-2px;color:#2563eb;font-size:18px}
.mt-help-item[open] summary:after{content:"−"}
.mt-help-item p{font-size:12px;line-height:1.65;color:#52616b;margin:10px 0 0}
.mt-sidebar-backdrop{display:none}
body.mt-theme-dark{--mt-bg:#111827!important;--mt-card:#1f2937!important;--mt-text:#f3f4f6!important;--mt-muted:#9ca3af!important;--mt-border:#374151!important;--background:#111827!important;--foreground:#f3f4f6!important;--card:#1f2937!important;--card-foreground:#f3f4f6!important;--primary:#3b82f6!important;--muted:#374151!important;--muted-foreground:#9ca3af!important}
body.mt-theme-dark,body.mt-theme-dark #root{background:#111827!important;color:#f3f4f6!important}
body.mt-theme-dark .mt-sidebar,body.mt-theme-dark .mt-topbar,body.mt-theme-dark .mt-card,body.mt-theme-dark #root [class*="_card_"],body.mt-theme-dark #root [class*="_section_"]{background:#1f2937!important;border-color:#374151!important;color:#f3f4f6!important}
body.mt-theme-dark .mt-brand-name,body.mt-theme-dark .mt-topbar-title,body.mt-theme-dark .mt-card h2,body.mt-theme-dark #root h1,body.mt-theme-dark #root h2{color:#f3f4f6!important}
body.mt-theme-dark .mt-nav-btn{color:#cbd5e1!important}
body.mt-theme-dark .mt-nav-btn.is-active{background:#1e3a8a!important;color:#bfdbfe!important}
body.mt-theme-dark .mt-date-chip,body.mt-theme-dark .mt-profile-btn{background:#111827!important;color:#cbd5e1!important;border-color:#374151!important}
@media(max-width:1050px){
 body.mt-shell-on #root main[class*="_page_"]{padding-left:24px!important;padding-right:24px!important}
 .mt-shell-extra{padding-left:24px!important;padding-right:24px!important}
 .mt-topbar{padding:0 24px!important}
 .mt-home-dashboard-grid{grid-template-columns:minmax(0,1.5fr) minmax(230px,.85fr)!important;gap:13px!important}
}
@media(max-width:780px){
 body.mt-shell-on,body.mt-shell-on.mt-sidebar-collapsed{padding:60px 0 24px!important}
 body.mt-shell-on .mt-sidebar{width:min(285px,84vw)!important;min-width:0!important;height:100dvh!important;top:0!important;bottom:0!important;left:0!important;right:auto!important;
  flex-direction:column!important;align-items:stretch!important;padding:22px 16px 16px!important;transform:translateX(-105%)!important;
  transition:transform .22s ease!important;overflow-y:auto!important;z-index:1100!important;border-right:1px solid #e2e8f0!important;border-bottom:0!important}
 body.mt-shell-on.mt-mobile-menu-open .mt-sidebar{transform:translateX(0)!important}
 .mt-sidebar-backdrop{display:block!important;position:fixed!important;inset:0!important;background:rgba(15,23,42,.38)!important;z-index:1050!important;opacity:0!important;pointer-events:none!important;transition:opacity .2s ease!important}
 body.mt-shell-on.mt-mobile-menu-open .mt-sidebar-backdrop{opacity:1!important;pointer-events:auto!important}
 body.mt-shell-on .mt-brand{display:flex!important}
 body.mt-shell-on .mt-workspace-label{margin:24px 8px 15px!important}
 body.mt-shell-on .mt-side-nav{flex-direction:column!important;overflow:visible!important}
 body.mt-shell-on .mt-nav-btn{width:100%!important;min-width:0!important;min-height:40px!important;padding:0 11px!important;font-size:12px!important}
 body.mt-shell-on .mt-nav-btn .mt-icon{display:inline-flex!important}
 body.mt-shell-on .mt-collapse-btn{display:none!important}
 body.mt-shell-on .mt-topbar{left:0!important;height:60px!important;padding:0 18px!important}
 body.mt-shell-on .mt-mobile-menu{display:inline-flex!important;width:34px!important;height:34px!important;align-items:center!important;justify-content:center!important;
  border:1px solid #e2e8f0!important;border-radius:9px!important;background:#fff!important;color:#64748b!important}
 body.mt-shell-on .mt-breadcrumb-home,.mt-breadcrumb-separator{display:none!important}
 body.mt-shell-on .mt-topbar-title{font-size:12px!important}
 body.mt-shell-on .mt-date-chip{display:none!important}
 body.mt-shell-on .mt-topbar-actions{gap:4px!important}
 body.mt-shell-on #root main[class*="_page_"]{padding:20px 18px 30px!important;gap:14px!important}
 .mt-shell-extra{padding:18px 18px 0!important}
 .mt-home-dashboard-grid{grid-template-columns:1fr!important}
 .mt-home-side-column{grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:start!important}
}
@media(max-width:560px){
 body.mt-shell-on .mt-topbar{padding:0 13px!important}
 body.mt-shell-on #root main[class*="_page_"]{padding:18px 13px 26px!important}
 .mt-shell-extra{padding:15px 13px 0!important}
 .mt-home-side-column{grid-template-columns:1fr!important}
 .mt-home-week-row{grid-template-columns:52px minmax(0,1fr)!important;gap:8px!important}
 .mt-home-week-status{grid-column:2!important;justify-self:start!important}
 .mt-help-dialog{padding:17px!important;max-height:calc(100dvh - 36px)!important}
 .mt-help-head h2{font-size:17px!important}
}
`;
document.head.append(st);
})();


;(()=> {
  "use strict";
  if (document.getElementById("mesai-b12-colors")) return;
  var s = document.createElement("style");
  s.id = "mesai-b12-colors";
  s.textContent = `:root{
  --background:oklch(98.5% .008 246) !important;
  --foreground:oklch(25% .035 251) !important;
  --surface:oklch(98.5% .008 246) !important;
  --surface-foreground:oklch(25% .035 251) !important;
  --card:oklch(100% 0 0) !important;
  --card-foreground:oklch(25% .035 251) !important;
  --popup:oklch(100% 0 0) !important;
  --popup-foreground:oklch(25% .035 251) !important;
  --popover:oklch(100% 0 0) !important;
  --popover-foreground:oklch(25% .035 251) !important;
  --primary:oklch(53% .19 254) !important;
  --primary-foreground:oklch(99% .004 250) !important;
  --secondary:oklch(95.5% .018 248) !important;
  --secondary-foreground:oklch(35% .07 252) !important;
  --muted:oklch(95.5% .012 246) !important;
  --muted-foreground:oklch(56% .035 252) !important;
  --accent:oklch(94% .04 250) !important;
  --accent-foreground:oklch(35% .09 252) !important;
  --border:oklch(91% .02 248) !important;
  --input:oklch(91% .02 248) !important;
  --ring:oklch(67% .14 254) !important;
  --sidebar:oklch(98.5% 0 0) !important;
  --sidebar-foreground:oklch(25% .035 251) !important;
  --sidebar-primary:oklch(53% .19 254) !important;
  --sidebar-primary-foreground:oklch(99% .004 250) !important;
  --sidebar-accent:oklch(94% .04 250) !important;
  --sidebar-accent-foreground:oklch(35% .09 252) !important;
  --sidebar-border:oklch(91% .02 248) !important;
  --sidebar-ring:oklch(67% .14 254) !important;
  --mt-brand:var(--primary) !important;
  --mt-brand-strong:oklch(35% .09 252) !important;
  --mt-brand-soft:var(--accent) !important;
  --mt-bg:var(--background) !important;
  --mt-card:var(--card) !important;
  --mt-border:var(--border) !important;
  --mt-text:var(--foreground) !important;
  --mt-muted:var(--muted-foreground) !important;
  --mt-primary:var(--primary) !important;
  --mt-primary-hover:color-mix(in oklch,var(--primary) 88%,black) !important;
}`;
  s.textContent += `
 .mt-brand-mark,.mt-upgrade-action,.mt-btn-primary,#mesai-ai-launcher,#mesai-ai-head,.mesai-pwa-install,.mesai-weekly-enable{
   background:var(--primary)!important;border-color:var(--primary)!important;
 }
 .mt-nav-btn.is-active,.mt-bottom-btn.is-active{
   background:var(--accent)!important;color:var(--primary)!important;
 }
 .mt-sidebar,.mt-topbar,.mt-bottom-nav{
   background:var(--card)!important;border-color:var(--border)!important;
 }
 .mt-date-chip,.mt-profile-btn,.mt-card,.mt-help-dialog{
   border-color:var(--border)!important;
 }
 .mt-home-main-column>.mt-card:first-child{
   background:linear-gradient(135deg,color-mix(in oklch,var(--primary) 8%,var(--background)),var(--card) 78%)!important;
   border-color:color-mix(in oklch,var(--primary) 20%,var(--border))!important;
 }
 `;
  document.head.appendChild(s);
})();



/* B12 dashboard composition: same two-column hierarchy, real Mesai Takip values. */
(()=>{"use strict";
if(document.getElementById("mesai-b12-dashboard-complete"))return;
const st=document.createElement("style");st.id="mesai-b12-dashboard-complete";
st.textContent=`
body.mt-shell-on .mt-brand{
 width:100%!important;min-height:42px!important;border:0!important;background:transparent!important;
 color:#202b3c!important;text-align:left!important;cursor:pointer!important;appearance:none!important;
}
body.mt-shell-on .mt-brand-mark:before{content:none!important;display:none!important}
body.mt-shell-on .mt-brand-mark svg{width:21px!important;height:21px!important;fill:none!important;stroke:currentColor!important;stroke-width:2.2!important;stroke-linecap:round!important;stroke-linejoin:round!important}
body.mt-shell-on .mt-brand-light{font-weight:450!important}
body.mt-shell-on .mt-brand-name small{display:block!important;margin-top:5px!important;color:#64748b!important;font-size:8px!important;font-weight:650!important;letter-spacing:1.12px!important}
.mt-shell-extra{padding-top:29px!important}
.mt-home-welcome{display:flex!important;align-items:flex-end!important;justify-content:space-between!important;gap:20px!important;margin:0 0 24px!important;padding:0!important}
.mt-home-welcome-copy{min-width:0!important}
.mt-home-welcome .eyebrow{display:flex!important;align-items:center!important;gap:7px!important;color:#2563eb!important;font-size:9px!important;font-weight:700!important;letter-spacing:1px!important;text-transform:uppercase!important}
.mt-home-welcome h1{margin:9px 0 5px!important;color:#202b3c!important;font-size:clamp(24px,2.2vw,30px)!important;font-weight:680!important;letter-spacing:-1.2px!important;line-height:1.2!important}
.mt-home-welcome .wave{color:#2563eb!important;font-size:23px!important}
.mt-home-welcome .page-subtitle{margin:0!important;color:#64748b!important;font-size:11px!important;line-height:1.7!important}
.mt-home-welcome>.button{min-height:37px!important;padding:0 13px!important;border:1px solid #e2e8f0!important;border-radius:9px!important;background:#fff!important;color:#334155!important;font-size:10px!important;font-weight:650!important;white-space:nowrap!important}
.mt-home-dashboard-grid{display:grid!important;grid-template-columns:minmax(0,1.76fr) minmax(250px,.9fr)!important;align-items:start!important;gap:19px!important}
.mt-home-main-column{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:18px!important;min-width:0!important}
.mt-home-side-column{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:14px!important;min-width:0!important}
.mt-home-clock-card{border:1px solid color-mix(in oklch,#2563eb 20%,#e2e8f0)!important;border-radius:12px!important;background:linear-gradient(135deg,color-mix(in oklch,#2563eb 8%,#f8fafc),#fff 78%)!important;padding:21px 23px 17px!important;box-shadow:none!important;text-align:left!important}
.mt-home-clock-card .clock-card-heading{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:12px!important}
.mt-home-clock-card .live-pill{display:inline-flex!important;align-items:center!important;gap:6px!important;padding:5px 8px!important;border-radius:999px!important;background:#eff6ff!important;color:#2563eb!important;font-size:8px!important;font-weight:700!important;letter-spacing:.7px!important}
.mt-home-clock-card .live-pill i{width:6px!important;height:6px!important;border-radius:50%!important;background:#2563eb!important}
.mt-home-clock-card h2{margin:10px 0 5px!important;color:#202b3c!important;font-size:19px!important;font-weight:700!important;letter-spacing:-.35px!important;text-align:left!important}
.mt-home-clock-card .clock-card-heading p{margin:0!important;color:#64748b!important;font-size:11px!important;line-height:1.6!important}
.mt-home-clock-card .clock-symbol{width:42px!important;height:42px!important;display:grid!important;place-items:center!important;border:1px solid #dbeafe!important;border-radius:12px!important;background:#fff!important;color:#2563eb!important;font-size:27px!important}
.mt-home-clock-card .clock-readout{display:flex!important;align-items:baseline!important;gap:12px!important;margin:20px 0 12px!important}
.mt-home-clock-card .clock-readout>span{color:#202b3c!important;font-size:39px!important;font-weight:750!important;letter-spacing:-1.8px!important;line-height:1!important;font-variant-numeric:tabular-nums!important}
.mt-home-clock-card .clock-readout small{color:#64748b!important;font-size:10px!important}
.mt-home-clock-card .clock-track{height:6px!important;overflow:hidden!important;border-radius:999px!important;background:#e8eef6!important}
.mt-home-clock-card .clock-track>span{display:block!important;height:100%!important;border-radius:999px!important;background:#2563eb!important}
.mt-home-clock-card .clock-meta{display:flex!important;justify-content:space-between!important;gap:12px!important;margin:13px 0 15px!important}
.mt-home-clock-card .clock-meta span{display:flex!important;align-items:center!important;gap:5px!important;color:#64748b!important;font-size:9px!important}
.mt-home-clock-card .clock-meta b{color:#334155!important;font-size:9px!important;font-weight:650!important}
.mt-home-clock-card .meta-dot{width:6px!important;height:6px!important;border-radius:50%!important}
.mt-home-clock-card .dot-blue{background:#2563eb!important}.mt-home-clock-card .dot-muted{background:#94a3b8!important}.mt-home-clock-card .dot-green{background:#16a34a!important}
.mt-home-clock-card .clock-action{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:37px!important;padding:0 13px!important;border:1px solid #2563eb!important;border-radius:9px!important;background:#2563eb!important;color:#fff!important;font-size:10px!important;font-weight:650!important}
.mt-home-clock-card .preview-note{margin:11px 0 0!important;color:#64748b!important;font-size:9px!important}
.mt-home-week-section,.mt-home-recent-section{min-width:0!important}
.mt-home-week-section .section-heading,.mt-home-recent-section .section-heading{display:flex!important;align-items:flex-end!important;justify-content:space-between!important;gap:12px!important;margin:3px 0 13px!important}
.mt-home-week-section .section-heading h2,.mt-home-recent-section .section-heading h2{margin:0!important;color:#202b3c!important;font-size:16px!important;font-weight:700!important;letter-spacing:-.3px!important}
.mt-home-week-section .section-heading p,.mt-home-recent-section .section-heading p{margin:5px 0 0!important;color:#64748b!important;font-size:10px!important}
.mt-home-week-section .text-link,.mt-home-recent-section .text-link{display:inline-flex!important;align-items:center!important;justify-content:center!important;min-height:30px!important;padding:0 4px!important;border:0!important;background:transparent!important;color:#2563eb!important;font-size:10px!important;font-weight:700!important;white-space:nowrap!important}
.mt-home-week-section .week-card{display:grid!important;grid-template-columns:repeat(7,minmax(0,1fr))!important;overflow:hidden!important;border:1px solid #e2e8f0!important;border-radius:12px!important;background:#fff!important}
.mt-home-week-section .week-day{display:flex!important;min-width:0!important;min-height:101px!important;flex-direction:column!important;align-items:center!important;gap:0!important;padding:12px 5px 9px!important;border-right:1px solid #e2e8f0!important;text-align:center!important}
.mt-home-week-section .week-day:last-child{border-right:0!important}
.mt-home-week-section .week-day.day-today{background:#f5f8ff!important}
.mt-home-week-section .day-name{color:#64748b!important;font-size:9px!important}
.mt-home-week-section .day-number{display:grid!important;place-items:center!important;width:23px!important;height:23px!important;margin:5px 0 8px!important;border-radius:50%!important;color:#202b3c!important;font-size:13px!important;font-weight:650!important}
.mt-home-week-section .day-today .day-number{margin:0 0 4px!important;background:#2563eb!important;color:#fff!important}
.mt-home-week-section .shift-label{display:block!important;max-width:100%!important;overflow:hidden!important;padding:4px 5px!important;border-radius:6px!important;font-size:8px!important;font-weight:650!important;text-overflow:ellipsis!important;white-space:nowrap!important}
.mt-home-week-section .shift-blue{background:#eff6ff!important;color:#2563eb!important}
.mt-home-week-section .shift-violet{background:#f5f3ff!important;color:#7c3aed!important}
.mt-home-week-section .shift-navy{background:#eaf0fb!important;color:#334e8a!important}
.mt-home-week-section .shift-muted{background:#f1f5f9!important;color:#64748b!important}
.mt-home-week-section .shift-hours{margin-top:5px!important;color:#64748b!important;font-size:7px!important;letter-spacing:-.2px!important;white-space:nowrap!important}
.mt-home-recent-section .records-card{overflow:hidden!important;border:1px solid #e2e8f0!important;border-radius:12px!important;background:#fff!important}
.mt-home-recent-section .record-row{display:grid!important;grid-template-columns:1.3fr 1fr .8fr .88fr!important;align-items:center!important;gap:9px!important;min-height:54px!important;padding:8px 13px!important;border-top:1px solid #e2e8f0!important;font-size:9px!important}
.mt-home-recent-section .record-row:first-child{border-top:0!important}
.mt-home-recent-section .record-head{min-height:33px!important;background:#f8fafc!important;color:#64748b!important;font-size:8px!important;font-weight:650!important;letter-spacing:.5px!important}
.mt-home-recent-section .record-row>span:first-child{display:grid!important;gap:4px!important;min-width:0!important}
.mt-home-recent-section .record-row b{color:#202b3c!important;font-size:9px!important;font-weight:630!important}
.mt-home-recent-section .record-row small{color:#64748b!important;font-size:8px!important}
.mt-home-recent-section .record-row>span:nth-child(2){display:flex!important;align-items:center!important;gap:6px!important;color:#334155!important}
.mt-home-recent-section .record-marker{width:7px!important;height:7px!important;flex:0 0 7px!important;border-radius:50%!important}
.mt-home-recent-section .marker-blue{background:#2563eb!important}.mt-home-recent-section .marker-cyan{background:#0891b2!important}
.mt-home-recent-section .record-duration{color:#202b3c!important;font-variant-numeric:tabular-nums!important;font-weight:620!important}
.mt-home-recent-section .status-done,.mt-home-recent-section .status-live{display:inline-flex!important;padding:4px 7px!important;border-radius:999px!important;background:#eff6ff!important;color:#2563eb!important;font-size:8px!important;font-style:normal!important;font-weight:650!important;white-space:nowrap!important}
.mt-home-recent-section .status-live{background:#f5f3ff!important;color:#7c3aed!important}
.mt-home-month-card,.mt-home-earnings-card,.mt-home-leave-reminder{border:1px solid #e2e8f0!important;border-radius:12px!important;background:#fff!important;padding:16px!important;box-shadow:none!important;text-align:left!important}
.mt-home-month-card .month-header,.mt-home-earnings-card .earnings-top{display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:10px!important}
.mt-home-month-card .mini-title,.mt-home-earnings-card .mini-title,.mt-home-leave-reminder .mini-title{display:block!important;color:#64748b!important;font-size:8px!important;font-weight:680!important;letter-spacing:.65px!important}
.mt-home-month-card .month-header h3{margin:6px 0 0!important;color:#202b3c!important;font-size:14px!important;font-weight:700!important}
.mt-home-month-card .month-stats{display:grid!important;grid-template-columns:1fr 1fr!important;gap:12px!important;margin-top:12px!important;padding:15px 0 13px!important;border-top:1px solid #e2e8f0!important}
.mt-home-month-card .month-stats>div{display:grid!important;gap:5px!important}
.mt-home-month-card .month-stats span,.mt-home-month-card .progress-label,.mt-home-month-card .goal-foot{color:#64748b!important;font-size:9px!important}
.mt-home-month-card .month-stats b{color:#202b3c!important;font-size:20px!important;font-weight:700!important;letter-spacing:-.6px!important}
.mt-home-month-card .month-stats b small{font-size:10px!important;font-weight:550!important}
.mt-home-month-card .month-stats .blue-text{color:#2563eb!important}
.mt-home-month-card .progress-label{display:flex!important;align-items:center!important;justify-content:space-between!important;margin:0 0 7px!important}
.mt-home-month-card .progress-label b{color:#2563eb!important}
.mt-home-month-card .progress-bar{height:6px!important;overflow:hidden!important;border-radius:999px!important;background:#e8eef6!important}
.mt-home-month-card .progress-bar span{display:block!important;height:100%!important;border-radius:999px!important;background:#2563eb!important}
.mt-home-month-card .goal-foot{display:flex!important;justify-content:space-between!important;margin-top:7px!important}
.mt-home-month-card .month-tip{display:flex!important;align-items:flex-start!important;gap:9px!important;margin-top:14px!important;padding:10px!important;border-radius:9px!important;background:#f8fafc!important}
.mt-home-month-card .tip-icon{color:#2563eb!important;font-size:14px!important}
.mt-home-month-card .month-tip b{display:block!important;color:#334155!important;font-size:9px!important}
.mt-home-month-card .month-tip small{display:block!important;margin-top:3px!important;color:#64748b!important;font-size:8px!important;line-height:1.45!important}
.mt-home-earnings-card .earnings-icon{display:grid!important;place-items:center!important;width:27px!important;height:27px!important;border-radius:8px!important;background:#eff6ff!important;color:#2563eb!important;font-size:15px!important;font-weight:700!important}
.mt-home-earnings-card .earnings-amount{margin:10px 0 3px!important;color:#202b3c!important;font-size:25px!important;font-weight:750!important;letter-spacing:-1px!important;overflow-wrap:anywhere!important}
.mt-home-earnings-card .earnings-change{display:flex!important;align-items:center!important;gap:5px!important;color:#64748b!important;font-size:8px!important}
.mt-home-earnings-card .earnings-change span{color:#2563eb!important;font-weight:700!important}
.mt-home-earnings-card .earnings-divider{height:1px!important;margin:13px 0 10px!important;background:#e2e8f0!important}
.mt-home-earnings-card .earning-line{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin:8px 0!important;color:#64748b!important;font-size:9px!important}
.mt-home-earnings-card .earning-line b{color:#202b3c!important;font-size:9px!important;font-weight:650!important;text-align:right!important}
.mt-home-earnings-card .earning-line i{margin-left:4px!important;color:#94a3b8!important;font-size:8px!important;font-style:normal!important}
.mt-home-earnings-card .earnings-link{display:flex!important;align-items:center!important;justify-content:space-between!important;width:100%!important;margin-top:10px!important;padding:9px 0 0!important;border:0!important;border-top:1px solid #e2e8f0!important;background:transparent!important;color:#2563eb!important;font-size:9px!important;font-weight:700!important;text-align:left!important}
.mt-home-side-column .allowance-card{display:flex!important;align-items:center!important;gap:10px!important;padding:12px!important;border:1px solid #e2e8f0!important;border-radius:12px!important;background:#fff!important}
.mt-home-side-column .allowance-icon{display:grid!important;place-items:center!important;width:31px!important;height:31px!important;flex:0 0 31px!important;border-radius:9px!important;background:#eff6ff!important;color:#2563eb!important;font-size:15px!important;font-weight:700!important}
.mt-home-side-column .allowance-card>div{flex:1!important;min-width:0!important}
.mt-home-side-column .allowance-card b{color:#202b3c!important;font-size:9px!important}
.mt-home-side-column .allowance-card p{margin:4px 0 0!important;color:#64748b!important;font-size:8px!important}
.mt-home-side-column .allowance-card p strong{color:#202b3c!important}
.mt-home-side-column .mt-home-allowance-open{width:28px!important;height:28px!important;border:0!important;background:transparent!important;color:#64748b!important;font-size:0!important}
.mt-home-side-column .mt-home-allowance-open:after{content:"›";font-size:20px!important}
.mt-home-leave-reminder .leave-head{display:flex!important;align-items:center!important;gap:8px!important}
.mt-home-leave-reminder .leave-icon{display:grid!important;place-items:center!important;width:27px!important;height:27px!important;border-radius:8px!important;background:#eff6ff!important;color:#2563eb!important;font-size:15px!important}
.mt-home-leave-reminder .leave-days{margin-top:11px!important;color:#202b3c!important;font-size:27px!important;font-weight:700!important;letter-spacing:-1px!important}
.mt-home-leave-reminder .leave-days small{font-size:12px!important;font-weight:600!important}
.mt-home-leave-reminder p{margin:5px 0 10px!important;color:#64748b!important;font-size:9px!important;line-height:1.5!important}
.mt-home-leave-reminder .text-link{display:inline-flex!important;padding:0!important;border:0!important;background:transparent!important;color:#2563eb!important;font-size:9px!important;font-weight:700!important}
@media(max-width:1050px){
 .mt-home-dashboard-grid{grid-template-columns:minmax(0,1.5fr) minmax(230px,.85fr)!important;gap:13px!important}
}
@media(max-width:780px){
 .mt-home-dashboard-grid{grid-template-columns:1fr!important}
 .mt-home-side-column{grid-template-columns:repeat(2,minmax(0,1fr))!important;align-items:start!important}
 .mt-home-leave-reminder{grid-column:span 2!important}
 .mt-home-welcome{margin-bottom:18px!important}
}
@media(max-width:560px){
 .mt-home-welcome{align-items:flex-start!important;margin-bottom:18px!important}
 .mt-home-welcome>.button{min-height:33px!important;padding:0 8px!important;font-size:9px!important}
 .mt-home-welcome h1{font-size:24px!important}
 .mt-home-welcome .page-subtitle{max-width:290px!important;font-size:10px!important}
 .mt-home-clock-card{padding:17px 15px 14px!important}
 .mt-home-clock-card .clock-readout{flex-wrap:wrap!important;gap:6px 10px!important}
 .mt-home-clock-card .clock-readout>span{font-size:34px!important}
 .mt-home-clock-card .clock-readout small{font-size:8px!important}
 .mt-home-clock-card .clock-meta{gap:8px!important}
 .mt-home-clock-card .clock-meta span,.mt-home-clock-card .clock-meta b{font-size:8px!important}
 .mt-home-week-section .week-day{min-height:91px!important;padding:9px 2px 6px!important}
 .mt-home-week-section .day-name{font-size:8px!important}
 .mt-home-week-section .day-number{font-size:11px!important}
 .mt-home-week-section .shift-label{padding:4px 3px!important;font-size:7px!important}
 .mt-home-week-section .shift-hours{font-size:6px!important}
 .mt-home-recent-section .record-row{grid-template-columns:1.18fr .8fr .75fr!important;gap:6px!important;padding:8px!important}
 .mt-home-recent-section .record-row>span:last-child,.mt-home-recent-section .record-head span:last-child{display:none!important}
 .mt-home-side-column{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
 .mt-home-side-column .allowance-card,.mt-home-leave-reminder{grid-column:span 2!important}
 .mt-home-month-card,.mt-home-earnings-card,.mt-home-leave-reminder{padding:12px!important}
 .mt-home-month-card .month-stats{gap:5px!important}
 .mt-home-month-card .month-stats b{font-size:18px!important}
 .mt-home-earnings-card .earnings-amount{font-size:23px!important}
}
`;
document.head.append(st);
})();

/* Planned shifts are visually distinct from actual attendance records. */
(()=>{"use strict";
if(document.getElementById("mesai-planned-calendar-style"))return;
const style=document.createElement("style");style.id="mesai-planned-calendar-style";
style.textContent=`
.mt-shift-day.is-planned-day{background:#E0EFFC!important;border-color:#A9C9EA!important;color:#31536F!important}
.mt-shift-day.is-planned-night{background:#EEF0FA!important;border-color:#C5CCEB!important;color:#3E4F83!important}
.mt-shift-day.is-planned-off{background:#F1F4F8!important;border-color:#D7E3EE!important;color:#667689!important}
.mt-shift-day-tag.is-planned{background:#0069D5!important;color:#fff!important}
.mt-shift-day-tag.is-planned-off{background:#8190A0!important;color:#fff!important}
.mt-shift-legend i.is-planned-day{background:#0069D5!important}
.mt-shift-legend i.is-planned-night{background:#596AA0!important}
`;
document.head.appendChild(style);
})();

/* Planned shifts in calendar */
(()=>{const style=document.createElement("style");style.id="mesai-planned-shift-calendar";style.textContent=`
#root .mt-shift-day.is-planned-day{background:#eff6ff!important;border:1px dashed #60a5fa!important;color:#1d4ed8!important}
#root .mt-shift-day.is-planned-night{background:#eef2ff!important;border:1px dashed #818cf8!important;color:#4338ca!important}
#root .mt-shift-day.is-planned-off{background:#f8fafc!important;border:1px dashed #cbd5e1!important;color:#64748b!important}
#root .mt-shift-day.is-planned-day .mt-shift-day-tag,
#root .mt-shift-day.is-planned-night .mt-shift-day-tag{font-weight:700}
@media(max-width:480px){
 #root .mt-shift-day.is-planned-day,#root .mt-shift-day.is-planned-night,#root .mt-shift-day.is-planned-off{min-width:0}
}`;if(!document.getElementById(style.id))document.head.appendChild(style)})();

/* Shared quick-create entry point */
(()=>{const style=document.createElement("style");style.id="mesai-shared-new-record-style";style.textContent=`
#mt-new-record-open{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;padding:9px 13px!important;border:0!important;border-radius:10px!important;background:#0f766e!important;color:#fff!important;font-weight:750!important;box-shadow:0 2px 8px #0f766e22}
#mt-new-record-open:hover{background:#115e59!important}
#mt-new-record-overlay .mt-new-record-panel h2{font-size:19px;font-weight:800;margin:0}
#mt-new-record-overlay .mt-new-record-panel>p{font-size:13px;line-height:1.5;color:#64748b}
#mt-new-record-overlay .mt-new-record-close{width:36px;height:36px;border-radius:9px;background:#f1f5f9;color:#334155;font-size:22px}
#mt-new-record-overlay .mt-new-record-action:hover{background:#eff6ff!important;border-color:#93c5fd!important}
@media(max-width:560px){#mt-new-record-open{padding:8px 9px!important;font-size:12px!important}#mt-new-record-overlay{align-items:flex-end!important;padding:10px!important}#mt-new-record-overlay .mt-new-record-panel{border-radius:18px 18px 12px 12px!important;padding:16px!important}}
`;if(!document.getElementById(style.id))document.head.appendChild(style)})();

/* Reference theme layer: visual-only; all existing data and feature scripts remain intact. */
(()=>{if(document.getElementById('mesai-vercel-reference-theme'))return;const s=document.createElement('style');s.id='mesai-vercel-reference-theme';s.textContent="\n:root{\n --mt-brand:#183B5B!important;--mt-brand-strong:#12314E!important;--mt-brand-soft:#E8EFF6!important;\n --mt-bg:#F5F2EC!important;--mt-card:#FFFFFF!important;--mt-border:#D8D1C6!important;\n --mt-text:#1A2229!important;--mt-muted:#6B7280!important;--mt-primary:#1B5E8A!important;\n --mt-primary-hover:#174D73!important;--mt-radius:18px!important;\n --background:#F5F2EC!important;--foreground:#1A2229!important;\n --surface:#F0ECE4!important;--surface-foreground:#1A2229!important;\n --card:#FFFFFF!important;--card-foreground:#1A2229!important;\n --popup:#FFFFFF!important;--popup-foreground:#1A2229!important;\n --sidebar:#1A2229!important;--sidebar-foreground:#F5F2EC!important;\n --primary:#1B5E8A!important;--primary-foreground:#FFFFFF!important;\n --secondary:#EBE7DF!important;--secondary-foreground:#1A2229!important;\n --accent:#E8EFF6!important;--accent-foreground:#183B5B!important;\n --muted:#EBE7DF!important;--muted-foreground:#6B7280!important;\n --success:#28704E!important;--success-foreground:#FFFFFF!important;\n --warning:#B7791F!important;--warning-foreground:#1A2229!important;\n --error:#9B1C1C!important;--error-foreground:#FFFFFF!important;\n --info:#1B5E8A!important;--info-foreground:#FFFFFF!important;\n --border:#D8D1C6!important;\n --font-family-base:\"IBM Plex Sans\",sans-serif!important;\n --font-family-display:\"Newsreader\",serif!important;\n --font-family-heading:\"Newsreader\",serif!important;\n --shadow:0 1px 3px rgba(26,34,41,.06)!important;\n --shadow-md:0 8px 24px rgba(26,34,41,.09)!important;\n --shadow-lg:0 18px 44px rgba(26,34,41,.13)!important;\n}\nhtml,body{background:#F5F2EC!important;color:#1A2229!important;font-family:\"IBM Plex Sans\",sans-serif!important}\nbody.mt-shell-on{background:#F5F2EC!important;color:#1A2229!important}\nbody.mt-shell-on #root main[class*=\"_page_\"]{color:#1A2229!important}\nbody.mt-shell-on #root main[class*=\"_page_\"]>section,\nbody.mt-shell-on #root main[class*=\"_page_\"]>.mce-extra{\n background:#FFFFFF!important;border:1px solid #D8D1C6!important;border-radius:20px!important;\n color:#1A2229!important;box-shadow:0 2px 10px rgba(26,34,41,.045)!important;\n}\n#root [class*=\"_todayCard_\"],#root .mt-home-clock-card{\n background:#1A2229!important;color:#F5F2EC!important;border:1px solid #2A323B!important;\n border-radius:22px!important;box-shadow:0 8px 22px rgba(26,34,41,.12)!important;\n}\n#root [class*=\"_todayCard_\"] [class*=\"_cardTop_\"]{color:#D6D9DC!important}\n#root [class*=\"_todayCard_\"] [class*=\"_subtle_\"]{color:#D1D5D9!important}\n#root [class*=\"_todayCard_\"] [class*=\"_shiftIcon_\"]{background:#2A323B!important;color:#F5F2EC!important}\n#root [class*=\"_todayCard_\"] [class*=\"_todayFooter_\"]{border-color:#46505A!important}\n#root [class*=\"_todayCard_\"] [class*=\"_attendButton_\"]{background:#F5F2EC!important;color:#1A2229!important}\n#root [class*=\"_summary_\"],#root [class*=\"_calendarSection_\"],#root [class*=\"_editCard_\"]{\n background:#FFFFFF!important;border:1px solid #D8D1C6!important;border-radius:20px!important;\n color:#1A2229!important;box-shadow:0 2px 10px rgba(26,34,41,.045)!important;\n}\n#root [class*=\"_sectionHeading_\"] h2,#root [class*=\"_summary_\"] h2,\n#root [class*=\"_calendarSection_\"] h2{font-family:\"Newsreader\",serif!important;color:#1A2229!important}\n#root [class*=\"_stat_\"],#root [class*=\"_period_\"],#root [class*=\"_selectedPill_\"],\n#root [class*=\"_estimate_\"],#root [class*=\"_previewGrid_\"]>div{\n background:#F0ECE4!important;color:#1A2229!important;border-color:#D8D1C6!important;border-radius:14px!important;\n}\n#root [class*=\"_stat_\"] span,#root [class*=\"_period_\"]{color:#6B7280!important}\n#root [class*=\"_stat_\"] strong{color:#1A2229!important;font-variant-numeric:tabular-nums!important}\n#root [class*=\"_total_\"]{border-color:#D8D1C6!important}\n#root [class*=\"_total_\"] strong{color:#1B5E8A!important}\n#root [class*=\"_tabs_\"]{background:#F0ECE4!important;border-radius:16px!important}\n#root [class*=\"_tabs_\"] button{min-height:44px!important;border-radius:12px!important;color:#6B7280!important}\n#root [class*=\"_tabs_\"] [class*=\"_activeTab_\"]{background:#FFFFFF!important;color:#1A2229!important;box-shadow:0 1px 4px rgba(26,34,41,.08)!important}\n#root [class*=\"_fields_\"] input,#root [class*=\"_fields_\"] select,#root [class*=\"_fields_\"] textarea{\n background:#EFECE6!important;color:#1A2229!important;border:1px solid #DED8CE!important;border-radius:12px!important;min-height:44px!important;\n}\n#root [class*=\"_primaryButton_\"],#root [class*=\"_attendButton_\"],#root [class*=\"_actions_\"] [class*=\"_primaryButton_\"],\n#mt-new-record-open,#mt-shift-save,#overtime-page-open,#income-expense-open,#leave-page-open,\n#income-expense-overlay .ie-primary,#inline-leave-manager .ilm-primary,#mesai-center .primary{\n background:#1B5E8A!important;color:#FFFFFF!important;border:1px solid #1B5E8A!important;border-radius:12px!important;\n}\n#root [class*=\"_dangerButton_\"]{background:#F0ECE4!important;color:#6B7280!important;border:1px solid #D8D1C6!important}\n#root [class*=\"_dayCell_\"]{border-radius:10px!important}\n#root [class*=\"_dayCell_\"][class*=\"_day_\"]{background:#E8EFF6!important;color:#244B70!important}\n#root [class*=\"_dayCell_\"][class*=\"_night_\"]{background:#E2E5EC!important;color:#344258!important}\n#root [class*=\"_dayCell_\"][class*=\"_off_\"]{background:#F0ECE4!important;color:#6B7280!important}\n#root [class*=\"_dayCell_\"][class*=\"_selected_\"]{outline:2px solid #1B5E8A!important}\n#root .calendar-today{background:#E8EFF6!important;color:#183B5B!important;outline:2px solid #1B5E8A!important}\n#root .calendar-today-label{color:#183B5B!important}\n#root .mt-shift-day.is-planned-day{background:#E8EFF6!important;border-color:#B8C9D9!important;color:#244B70!important}\n#root .mt-shift-day.is-planned-night{background:#E7E9EF!important;border-color:#C7CCD8!important;color:#344258!important}\n#root .mt-shift-day.is-planned-off{background:#F0ECE4!important;border-color:#D8D1C6!important;color:#6B7280!important}\n#root .mt-shift-day-tag.is-planned{background:#1B5E8A!important;color:#FFFFFF!important}\n#root .mt-shift-day-tag.is-planned-off{background:#7A8087!important;color:#FFFFFF!important}\n.mt-sidebar{background:#1A2229!important;color:#F5F2EC!important;border-right:1px solid #303A43!important}\n.mt-brand-mark{background:#2A323B!important;color:#F5F2EC!important;border:1px solid #46505A!important}\n.mt-brand-name,.mt-brand-name .mt-brand-light{color:#F5F2EC!important}\n.mt-brand-name small,.mt-workspace-label,.mt-nav-group-label{color:#AEB7BF!important}\n.mt-nav-btn{color:#D0D5DA!important}\n.mt-nav-btn:hover{background:#2A323B!important;color:#FFFFFF!important}\n.mt-nav-btn.is-active{background:#F5F2EC!important;color:#1A2229!important}\n.mt-nav-btn.is-active .mt-icon{color:#1B5E8A!important}\n.mt-collapse-btn{background:#2A323B!important;color:#F5F2EC!important;border-color:#46505A!important}\n.mt-topbar{background:rgba(255,255,255,.97)!important;border-bottom:1px solid #D8D1C6!important}\n.mt-topbar-title,.mt-breadcrumb-home{color:#1A2229!important}\n.mt-breadcrumb-separator{color:#9AA1A8!important}\n.mt-date-chip,.mt-profile-btn{background:#F0ECE4!important;color:#1A2229!important;border:1px solid #D8D1C6!important}\n.mt-avatar{background:#E8EAF0!important;color:#344258!important}\n.mt-bottom-nav{background:#FFFFFF!important;border-top:1px solid #D8D1C6!important;box-shadow:0 -4px 14px rgba(26,34,41,.05)!important}\n.mt-bottom-btn{color:#6B7280!important}\n.mt-bottom-btn.is-active{background:#E8EFF6!important;color:#1B5E8A!important}\n.mt-view-toolbar .mt-btn,.mt-quick-grid .mt-btn{background:#F0ECE4!important;color:#183B5B!important;border:1px solid #D8D1C6!important;border-radius:12px!important}\n.mt-view-toolbar .mt-btn-active,.mt-view-toolbar .mt-btn-primary,.mt-quick-grid .mt-btn-primary{background:#1B5E8A!important;color:#FFFFFF!important;border-color:#1B5E8A!important}\n.mt-card,.mt-panel{background:#FFFFFF!important;border:1px solid #D8D1C6!important;border-radius:18px!important;color:#1A2229!important}\n#income-expense-overlay,#overtime-page-overlay,#leave-page-overlay{background:#F5F2EC!important;color:#1A2229!important;font-family:\"IBM Plex Sans\",sans-serif!important}\n#income-expense-overlay .ie-head,#overtime-page-overlay .op-head,#leave-page-overlay .lp-head,\n#mesai-ai-head{background:#1A2229!important;color:#F5F2EC!important}\n#income-expense-overlay .ie-card,#inline-leave-manager,#gross-overtime,\n#leave-page-overlay .lp-card,#mesai-center .card,#mt-shift-panel,\n#mt-new-record-overlay .mt-new-record-panel{\n background:#FFFFFF!important;color:#1A2229!important;border:1px solid #D8D1C6!important;border-radius:18px!important;\n}\n#income-expense-overlay .ie-stat,#gross-overtime .got-result,#inline-leave-manager .ilm-calendar,\n#mesai-center .status,#mesai-center .day,#mesai-center .secondary,\n#income-expense-overlay .ie-secondary,#inline-leave-manager .ilm-secondary{\n background:#F0ECE4!important;color:#183B5B!important;border-color:#D8D1C6!important;\n}\n#income-expense-overlay input,#income-expense-overlay select,#inline-leave-manager input,\n#inline-leave-manager select,#inline-leave-manager textarea,#gross-overtime input,#gross-overtime select,\n#mesai-center input,#mesai-center select,#mesai-center textarea,#mt-shift-panel input,#mt-shift-panel select,\n#mt-new-record-overlay input,#mt-new-record-overlay select,#mt-new-record-overlay textarea{\n background:#EFECE6!important;color:#1A2229!important;border:1px solid #DED8CE!important;border-radius:12px!important;min-height:44px!important;\n}\n#income-expense-overlay .ie-primary,#overtime-page-overlay #gross-overtime button,\n#inline-leave-manager .ilm-primary,#mesai-center .primary,#mt-shift-save,\n#overtime-page-open,#income-expense-open,#leave-page-open{background:#1B5E8A!important;color:#FFFFFF!important;border-color:#1B5E8A!important}\n#income-expense-overlay .ie-head button,#overtime-page-overlay .op-head button,\n#leave-page-overlay .lp-head button,#mt-shift-close{background:#F0ECE4!important;color:#183B5B!important;border:1px solid #D8D1C6!important}\n#mesai-ai-launcher,.mesai-pwa-install,.mesai-pwa-close,.mesai-weekly-enable{background:#0F766E!important;border-color:#0F766E!important;color:#FFFFFF!important}\n#mesai-ai-launcher{right:16px!important;bottom:calc(82px + env(safe-area-inset-bottom))!important}\n#mesai-ai-panel{right:16px!important;bottom:calc(76px + env(safe-area-inset-bottom))!important}\nbody:has([class*=\"_authPage_\"]) #mesai-ai-launcher,body:has([class*=\"_authPage_\"]) #mesai-ai-panel{display:none!important}\n#mt-new-record-open{background:#1B5E8A!important;color:#FFFFFF!important}\n#root button:focus-visible,#root input:focus-visible,#root select:focus-visible,#root textarea:focus-visible,\n#income-expense-overlay button:focus-visible,#overtime-page-overlay button:focus-visible,\n#leave-page-overlay button:focus-visible,#mt-shift-panel button:focus-visible{outline:3px solid rgba(27,94,138,.28)!important;outline-offset:2px!important}\n@media(max-width:900px){\n body.mt-shell-on{padding-left:0!important}\n body.mt-shell-on #root main[class*=\"_page_\"]{padding:14px 12px calc(104px + env(safe-area-inset-bottom))!important;gap:14px!important}\n .mt-sidebar{background:#1A2229!important}\n .mt-topbar{padding-left:12px!important;padding-right:12px!important}\n .mt-bottom-nav{padding-bottom:env(safe-area-inset-bottom)!important}\n}\n@media(max-width:480px){\n #root [class*=\"_summary_\"],#root [class*=\"_calendarSection_\"],#root [class*=\"_editCard_\"]{padding:14px!important}\n #root [class*=\"_sectionHeading_\"]{gap:8px!important;flex-wrap:wrap!important}\n #root [class*=\"_period_\"]{white-space:normal!important}\n #root [class*=\"_statsGrid_\"]{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}\n #root [class*=\"_stat_\"]{padding:11px!important}\n #root [class*=\"_stat_\"] strong{font-size:17px!important}\n #root [class*=\"_dayCell_\"]{font-size:11px!important}\n #root [class*=\"_dayCell_\"] i{font-size:8px!important}\n #mt-new-record-open{min-height:44px!important;padding:8px 10px!important}\n}\nbody.mt-theme-light,[data-mt-theme=\"light\"]{\n --background:#FFFFFF!important;--foreground:#1A2229!important;--surface:#FAF8F5!important;\n --sidebar:#FFFFFF!important;--sidebar-foreground:#1A2229!important;--primary:#0F766E!important;\n --primary-foreground:#FFFFFF!important;--border:#E5E7EB!important;--accent:#EAF4F1!important;\n --accent-foreground:#0F766E!important;--card:#FFFFFF!important;\n}\nbody.mt-theme-light .mt-sidebar,[data-mt-theme=\"light\"] .mt-sidebar{background:#FFFFFF!important;color:#1A2229!important;border-color:#E5E7EB!important}\nbody.mt-theme-light .mt-brand-name,body.mt-theme-light .mt-nav-btn,\n[data-mt-theme=\"light\"] .mt-brand-name,[data-mt-theme=\"light\"] .mt-nav-btn{color:#1A2229!important}\nbody.mt-theme-light .mt-nav-btn.is-active,[data-mt-theme=\"light\"] .mt-nav-btn.is-active{background:#EAF4F1!important;color:#0F766E!important}\nbody.mt-theme-light #root [class*=\"_todayCard_\"],body.mt-theme-light #root .mt-home-clock-card,\n[data-mt-theme=\"light\"] #root [class*=\"_todayCard_\"],[data-mt-theme=\"light\"] #root .mt-home-clock-card{\n background:#FFFFFF!important;color:#1A2229!important;border:1px solid #E5E7EB!important;\n}\nbody.mt-theme-light #root [class*=\"_todayCard_\"] [class*=\"_cardTop_\"],\nbody.mt-theme-light #root [class*=\"_todayCard_\"] [class*=\"_subtle_\"],\n[data-mt-theme=\"light\"] #root [class*=\"_todayCard_\"] [class*=\"_cardTop_\"],\n[data-mt-theme=\"light\"] #root [class*=\"_todayCard_\"] [class*=\"_subtle_\"]{color:#6B7280!important}\nbody.mt-theme-light #root [class*=\"_todayCard_\"] [class*=\"_attendButton_\"],\n[data-mt-theme=\"light\"] #root [class*=\"_todayCard_\"] [class*=\"_attendButton_\"]{background:#0F766E!important;color:#FFFFFF!important}\n";document.head.appendChild(s);const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','#183B5B');})();
