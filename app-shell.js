(() => {
  "use strict";
  if (window.__mesaiShellLoaded) return;
  window.__mesaiShellLoaded = true;

  const VIEWS = ["home", "vardiya", "izinler", "finans", "raporlar", "asistan", "ayarlar"];
  const TITLES = {
    home: "Genel bakış",
    vardiya: "Vardiyalarım",
    izinler: "İzinlerim",
    finans: "Kazancım",
    raporlar: "Raporlar",
    asistan: "AI Asistan",
    ayarlar: "Ayarlar"
  };
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/></svg>',
    vardiya: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 2v4M16 2v4"/><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/></svg>',
    izinler: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 8c0-2.76-2.46-5-5.5-5S2 5.24 2 8h2l1-1 1 1h4"/><path d="M13 7.14A5.82 5.82 0 0 1 16.5 6c3.04 0 5.5 2.24 5.5 5h-3l-1-1-1 1h-3"/><path d="M5.89 9.71c-2.15 2.15-2.3 5.47-.35 7.43l4.24-4.25.7-.7.71-.71 2.12-2.12c-1.95-1.96-5.27-1.8-7.42.35"/><path d="M11 15.5c.5 2.5-.17 4.5-1 6.5h4c2-5.5-.5-12-1-14"/></svg>',
    finans: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/></svg>',
    raporlar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>',
    asistan: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 3v4M9 12h.01M15 12h.01M9 16h6"/></svg>',
    ayarlar: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4.1l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5.3 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4.1l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z"/></svg>',
    collapse: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16M4 12h16M4 19h16"/></svg>',
    bell: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>',
    theme: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5 8.5 8.5 0 1 0 20.5 14.5Z"/></svg>',
    help: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"/></svg>'
  };
  const SECTION_BY_EYEBROW = {
    "MAAŞ DÖNEMİ": "maas",
    "YEMEK PARASI TARİH ARALIĞI": "yemek",
    "VARDİYA PLANI": "takvim",
    "GÜNÜ DÜZENLE": "gunDuzenle",
    "YENİ KAYIT": "mesaiGiris",
    "VARDİYA DÖNGÜSÜ": "vardiyaDongusu",
    "HESAP ÖZETİ": "hesapOzeti",
    "RAPOR VE YEDEK": "raporYedek",
    "HATIRLATMA": "hatirlatma",
    "GERİ BİLDİRİM": "geriBildirim"
  };
  const BOTTOM_VIEWS = ["home", "vardiya", "izinler", "finans"];

  let shell = null;
  let extra = null;
  let toolbar = null;
  let toolbarKey = "";
  let profileMenu = null;
  let view = "home";
  let vardiyaSub = "Takvim";
  let scheduled = false;
  let profileOpen = false;

  function appMain() {
    // React can briefly replace the page header while a dashboard tab or
    // section is switching. Keep the shell mounted as long as the page root
    // still exists; tearing it down during that transition caused navigation
    // flicker and made sections appear to open/close unexpectedly.
    const main = document.querySelector('#root main[class*="_page_"]');
    return main || null;
  }

  function isAuthPage() {
    return !!document.querySelector('#root [class*="_authPage_"]');
  }

  function icon(name) {
    return ICONS[name] || "";
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(label, className, onClick, iconName) {
    const b = el("button", className);
    b.type = "button";
    if (iconName) {
      const wrap = el("span", "mt-icon");
      wrap.innerHTML = icon(iconName);
      b.appendChild(wrap);
    }
    b.appendChild(el("span", "mt-btn-label", label));
    b.addEventListener("click", onClick);
    return b;
  }

  function getEmail() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.endsWith("-auth-token")) continue;
        const raw = localStorage.getItem(key);
        if (!raw) continue;
        const data = JSON.parse(raw);
        const email = data && data.user && data.user.email;
        if (email) return email;
      }
    } catch (_) {}
    return "";
  }

  function clickTarget(id) {
    const target = document.getElementById(id);
    if (target) {
      target.click();
      return true;
    }
    return false;
  }

  function setToolbarStatus(message) {
    if (!toolbar) return;
    let status = toolbar.querySelector("#mt-toolbar-status");
    if (!status) {
      status = el("p", "mt-toolbar-status");
      status.id = "mt-toolbar-status";
      status.setAttribute("role", "status");
      toolbar.appendChild(status);
    }
    status.textContent = message;
  }

  function buildShell() {
    if (shell) return;
    document.body.classList.toggle(
      "mt-sidebar-collapsed",
      localStorage.getItem("mesai_shell_collapsed") === "1"
    );

    shell = el("div", "mt-shell");
    shell.id = "mt-shell";

    const sidebar = el("aside", "mt-sidebar");
    sidebar.setAttribute("aria-label", "Ana menü");
    const brand = button("Ana sayfa", "mt-brand", () => setView("home"));
    brand.setAttribute("aria-label", "Mesai Takip ana sayfa");
    const brandLabel = brand.querySelector(".mt-btn-label");
    if (brandLabel) brandLabel.remove();
    const brandMark = el("span", "mt-brand-mark");
    brandMark.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v6h4"/><circle cx="12" cy="12" r="10"/></svg>';
    const brandName = el("span", "mt-brand-name");
    brandName.appendChild(document.createTextNode("mesai"));
    brandName.appendChild(el("span", "mt-brand-light", "takip"));
    brandName.appendChild(el("small", "", "GÜNÜNÜN KONTROLÜ SENDE"));
    brand.append(brandMark, brandName);
    sidebar.appendChild(brand);

    sidebar.appendChild(el("div", "mt-workspace-label", "KİŞİSEL ÇALIŞMA ALANIN"));
    const nav = el("nav", "mt-side-nav");
    const groups = [
      { title: "ÇALIŞMA ALANI", items: ["home", "vardiya", "izinler"] },
      { title: "HESAPLAMALAR", items: ["finans"] },
      { title: "RAPORLAR VE YARDIM", items: ["raporlar", "asistan"] },
      { title: "HESAP AYARLARI", items: ["ayarlar"] }
    ];
    groups.forEach((group) => {
      const section = el("div", "mt-nav-group");
      section.appendChild(el("div", "mt-nav-group-label", group.title));
      group.items.forEach((key) => {
        const b = button(TITLES[key], "mt-nav-btn", () => setView(key), key);
        b.dataset.view = key;
        b.setAttribute("aria-label", TITLES[key]);
        section.appendChild(b);
      });
      nav.appendChild(section);
    });
    sidebar.appendChild(nav);
    const sidebarBottom = el("div", "mt-sidebar-bottom");
    const promo = el("section", "mt-upgrade-card");
    promo.appendChild(el("div", "mt-upgrade-icon", "✦"));
    promo.appendChild(el("strong", "", "Tüm çalışma düzenin tek yerde"));
    promo.appendChild(el("p", "", "Vardiya, izin, kazanç ve raporlarını kolayca yönet."));
    const promoAction = button("Özellikleri gör", "mt-upgrade-action", showHelpDialog, "raporlar");
    promo.appendChild(promoAction);
    sidebarBottom.appendChild(promo);
    const help = button("Yardım merkezi", "mt-help-nav", showHelpDialog, "help");
    help.id = "mt-open-help";
    sidebarBottom.appendChild(help);
    const sideUser = el("div", "mt-sidebar-user");
    sideUser.appendChild(el("span", "mt-avatar mt-sidebar-avatar", "MT"));
    const userCopy = el("div", "mt-sidebar-user-copy");
    userCopy.appendChild(el("strong", "", "Mesai Takip"));
    userCopy.appendChild(el("span", "", "Kişisel hesap"));
    sideUser.appendChild(userCopy);
    const sideMenu = button("Hesap seçenekleri", "mt-sidebar-user-menu", () => toggleProfileMenu(), "ayarlar");
    sideUser.appendChild(sideMenu);
    sidebarBottom.appendChild(sideUser);
    sidebar.appendChild(sidebarBottom);

    const collapse = button("Menüyü daralt", "mt-collapse-btn", () => {
      const collapsed = document.body.classList.toggle("mt-sidebar-collapsed");
      localStorage.setItem("mesai_shell_collapsed", collapsed ? "1" : "0");
      collapse.setAttribute("aria-label", collapsed ? "Menüyü genişlet" : "Menüyü daralt");
      collapse.title = collapsed ? "Menüyü genişlet" : "Menüyü daralt";
    }, "collapse");
    collapse.id = "mt-sidebar-toggle";
    collapse.querySelector(".mt-btn-label").remove();
    sidebar.appendChild(collapse);
    shell.appendChild(sidebar);

    const topbar = el("header", "mt-topbar");
    const topLeft = el("div", "mt-topbar-left");
    const mobileMenu = button("Menüyü aç", "mt-mobile-menu", () => {
      const opened = document.body.classList.toggle("mt-mobile-menu-open");
      mobileMenu.setAttribute("aria-expanded", opened ? "true" : "false");
      mobileMenu.setAttribute("aria-label", opened ? "Menüyü kapat" : "Menüyü aç");
    }, "menu");
    mobileMenu.id = "mt-mobile-menu";
    mobileMenu.setAttribute("aria-expanded", "false");
    topLeft.appendChild(mobileMenu);
    topLeft.appendChild(el("span", "mt-breadcrumb-home", "Mesai Takip"));
    topLeft.appendChild(el("span", "mt-breadcrumb-separator", "›"));
    const title = el("h1", "mt-topbar-title", TITLES.home);
    title.id = "mt-topbar-title";
    topLeft.appendChild(title);
    topbar.appendChild(topLeft);
    const topActions = el("div", "mt-topbar-actions");
    const dateChip = el("span", "mt-date-chip");
    dateChip.id = "mt-date-chip";
    dateChip.appendChild(el("span", "mt-date-icon", "▦"));
    dateChip.appendChild(el("span", "mt-date-label", new Date().toLocaleDateString("tr-TR", {day:"numeric",month:"long",weekday:"long"})));
    topActions.appendChild(dateChip);
    const newRecord = button("+ Yeni Kayıt", "mt-new-record-top-btn", openNewRecordMenu);
    newRecord.id = "mt-new-record-open";
    topActions.appendChild(newRecord);
    
    const notification = button("Bildirimler", "mt-top-icon-btn", () => {
      document.body.classList.remove("mt-mobile-menu-open");
      setView("ayarlar");
      window.setTimeout(() => {
        const target = document.querySelector('#root main [data-mt-sec="hatirlatma"]');
        if (target) target.scrollIntoView({behavior:"smooth",block:"start"});
      }, 100);
    }, "bell");
    notification.id = "mt-top-notifications";
    topActions.appendChild(notification);
    const profileWrap = el("div", "mt-profile-wrap");
    const profileBtn = el("button", "mt-profile-btn");
    profileBtn.id = "mt-profile-btn";
    profileBtn.type = "button";
    profileBtn.setAttribute("aria-haspopup", "menu");
    profileBtn.setAttribute("aria-expanded", "false");
    profileBtn.setAttribute("aria-label", "Profil menüsü");
    const avatar = el("span", "mt-avatar", "MT");
    const emailEl = el("span", "mt-profile-email", "");
    emailEl.id = "mt-profile-email";
    profileBtn.appendChild(avatar);
    profileBtn.appendChild(emailEl);
    profileBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleProfileMenu();
    });
    profileWrap.appendChild(profileBtn);

    profileMenu = el("div", "mt-profile-menu");
    profileMenu.id = "mt-profile-menu";
    profileMenu.setAttribute("role", "menu");
    profileMenu.hidden = true;

    const menuIdentity = el("div", "mt-profile-identity");
    const identityEmail = el("strong", "", "");
    identityEmail.id = "mt-menu-email";
    menuIdentity.appendChild(identityEmail);
    profileMenu.appendChild(menuIdentity);

    const settingsItem = button("Ayarlar ve bildirimler", "mt-profile-item", () => {
      toggleProfileMenu(false);
      setView("ayarlar");
    }, "ayarlar");
    settingsItem.setAttribute("role", "menuitem");
    profileMenu.appendChild(settingsItem);
    const assistantItem = button("AI Asistan", "mt-profile-item", () => {
      toggleProfileMenu(false);
      setView("asistan");
    }, "asistan");
    assistantItem.setAttribute("role", "menuitem");
    profileMenu.appendChild(assistantItem);
    const reportsItem = button("Raporlar ve yedek", "mt-profile-item", () => {
      toggleProfileMenu(false);
      setView("raporlar");
    }, "raporlar");
    reportsItem.setAttribute("role", "menuitem");
    profileMenu.appendChild(reportsItem);

    const logoutItem = button("Çıkış yap", "mt-profile-item mt-profile-logout", () => {
      toggleProfileMenu(false);
      const main = appMain();
      const logout = main
        ? [...main.querySelectorAll('header[class*="_header_"] button')].find(
            (b) => b.textContent.replace(/\s+/g, " ").trim() === "Çıkış"
          )
        : null;
      if (logout) logout.click();
    });
    logoutItem.setAttribute("role", "menuitem");
    logoutItem.id = "mt-profile-logout";
    profileMenu.appendChild(logoutItem);

    profileWrap.appendChild(profileMenu);
    topActions.appendChild(profileWrap);
    topbar.appendChild(topActions);
    shell.appendChild(topbar);

    const backdrop = el("div", "mt-sidebar-backdrop");
    backdrop.id = "mt-sidebar-backdrop";
    backdrop.addEventListener("click", () => document.body.classList.remove("mt-mobile-menu-open"));
    shell.appendChild(backdrop);

    const bottom = el("nav", "mt-bottom-nav");
    bottom.setAttribute("aria-label", "Mobil ana menü");
    BOTTOM_VIEWS.forEach((key) => {
      const b = button(TITLES[key], "mt-bottom-btn", () => setView(key), key);
      b.dataset.view = key;
      b.setAttribute("aria-label", TITLES[key]);
      bottom.appendChild(b);
    });
    shell.appendChild(bottom);

    document.body.appendChild(shell);

    extra = el("div", "mt-shell-extra");
    extra.id = "mt-shell-extra";
    toolbar = el("div", "mt-view-toolbar");
    toolbar.id = "mt-view-toolbar";
    toolbar.hidden = true;
    extra.appendChild(toolbar);

    const panels = [
      { key: "home", title: "Hızlı erişim", buttons: [["Vardiya takvimini aç", "vardiya"], ["İzinlerimi aç", "izinler"], ["Kazancımı görüntüle", "finans"]] }
    ];
    panels.forEach((cfg) => {
      const panel = el("section", "mt-card mt-panel");
      panel.dataset.panel = cfg.key;
      panel.hidden = true;
      panel.appendChild(el("p", "mt-card-eyebrow", cfg.key === "asistan" ? "ASİSTAN" : "ANA SAYFA"));
      const heading = el("h2", "", cfg.title);
      panel.appendChild(heading);
      if (cfg.text) panel.appendChild(el("p", "mt-card-text", cfg.text));
      if (cfg.buttons) {
        const grid = el("div", "mt-quick-grid");
        cfg.buttons.forEach(([label, target]) => {
          grid.appendChild(button(label, "mt-btn mt-btn-secondary", () => setView(target)));
        });
        panel.appendChild(grid);
      }
      if (cfg.assistant) {
        const status = el("p", "mt-toolbar-status");
        status.id = "mt-assistant-status";
        status.setAttribute("role", "status");
        const open = button("Asistanı aç", "mt-btn mt-btn-primary", () => {
          if (!clickTarget("mesai-ai-launcher")) {
            status.textContent = "Asistan şu anda açılamıyor. Sayfayı yenileyip tekrar deneyin.";
            return;
          }
          status.textContent = "";
        });
        open.id = "mt-open-assistant";
        panel.appendChild(open);
        panel.appendChild(status);
      }
      extra.appendChild(panel);
    });
    const root = document.getElementById("root");
    if (root && root.parentNode === document.body) document.body.insertBefore(extra, root);
    else document.body.appendChild(extra);
  }

  function toggleProfileMenu(force) {
    if (!profileMenu) return;
    profileOpen = typeof force === "boolean" ? force : !profileOpen;
    profileMenu.hidden = !profileOpen;
    const btn = document.getElementById("mt-profile-btn");
    if (btn) btn.setAttribute("aria-expanded", profileOpen ? "true" : "false");
  }

  function removeShell() {
    document.body.classList.remove("mt-shell-on");
    delete document.body.dataset.mtView;
    delete document.body.dataset.mtSub;
    toggleProfileMenu(false);
    if (shell) shell.remove();
    if (extra) extra.remove();
    shell = null;
    extra = null;
    toolbar = null;
    toolbarKey = "";
  }

  function tagSections() {
    const main = appMain();
    if (!main) return;
    [...main.children].forEach((node) => {
      if (node.matches('section[class*="_todayCard_"]')) {
        node.dataset.mtSec = "today";
        return;
      }
      if (node.classList.contains("mce-extra")) {
        node.dataset.mtSec = "duyuru";
        return;
      }
      if (node.tagName !== "SECTION") return;
      const eyebrow = node.querySelector('[class*="_eyebrow_"]');
      if (!eyebrow) return;
      const key = SECTION_BY_EYEBROW[eyebrow.textContent.replace(/\s+/g, " ").trim()];
      if (key) node.dataset.mtSec = key;
    });
  }

  function currentReactTab(main) {
    const nav = main.querySelector('nav[class*="_tabs_"]');
    if (!nav) return "";
    const active = [...nav.querySelectorAll("button")].find((b) =>
      String(b.className || "").includes("activeTab")
    );
    return active ? active.textContent.replace(/\s+/g, " ").trim() : "";
  }

  function clickReactTab(label) {
    const main = appMain();
    if (!main) return false;
    const nav = main.querySelector('nav[class*="_tabs_"]');
    if (!nav) return false;
    const target = [...nav.querySelectorAll("button")].find(
      (b) => b.textContent.replace(/\s+/g, " ").trim() === label
    );
    if (!target) return false;
    if (currentReactTab(main) === label) return true;
    target.click();
    return true;
  }

  function clickShiftTab(key) {
    const target = document.querySelector('#mt-shift-dashboard [data-shift-tab="' + key + '"]');
    if (!target) return false;
    if (target.getAttribute("aria-selected") !== "true") target.click();
    return true;
  }

  function ensureTabForView() {
    if (view === "vardiya") {
      clickShiftTab(vardiyaSub === "Mesai Kayıtları" ? "kayitlar" : "takvim");
    } else if (view === "izinler") {
      clickShiftTab("izinler");
    } else if (view === "finans" || view === "raporlar" || view === "ayarlar") {
      clickReactTab("Özet");
    }
  }

  function showHelpDialog() {
    let overlay = document.getElementById("mt-help-dialog");
    if (overlay) {
      overlay.hidden = false;
      const search = overlay.querySelector("#mt-help-search");
      if (search) search.focus();
      return;
    }
    if (!document.getElementById("mt-help-styles")) {
      const style = el("style");
      style.id = "mt-help-styles";
      style.textContent = [
        ".mt-help-overlay{position:fixed;inset:0;z-index:100080;background:#0f172a99;display:flex;align-items:center;justify-content:center;padding:14px}",
        ".mt-help-dialog{width:min(100%,760px);max-height:min(88dvh,900px);overflow:auto;background:#fff;color:#172033;border:1px solid #dbe3ee;border-radius:18px;padding:20px;box-shadow:0 22px 70px #0f172a40}",
        ".mt-help-head{position:sticky;top:-20px;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 0;background:#fff;border-bottom:1px solid #e5eaf0}",
        ".mt-help-head h2{margin:0;font-size:20px;line-height:1.3}",
        ".mt-help-close{border:1px solid #dbe3ee;border-radius:10px;background:#f8fafc;color:#334155;padding:8px 12px;font-weight:700}",
        ".mt-help-intro{color:#64748b;font-size:14px;line-height:1.55;margin:12px 0}",
        ".mt-help-controls{display:grid;grid-template-columns:minmax(0,1fr) minmax(170px,220px);gap:10px;margin:14px 0}",
        ".mt-help-controls input,.mt-help-controls select{width:100%;min-width:0;min-height:44px;padding:10px 12px;border:1px solid #cbd5e1;border-radius:11px;background:#fff;color:#172033;font:inherit}",
        ".mt-help-category{margin:18px 0 8px;font-size:13px;letter-spacing:.04em;font-weight:800;color:#0f766e}",
        ".mt-help-item{border:1px solid #e2e8f0;border-radius:12px;margin:8px 0;background:#fff;overflow:hidden}",
        ".mt-help-item summary{cursor:pointer;list-style:none;padding:13px 42px 13px 14px;font-weight:700;position:relative;line-height:1.45}",
        ".mt-help-item summary::-webkit-details-marker{display:none}",
        ".mt-help-item summary:after{content:'+';position:absolute;right:15px;top:10px;font-size:21px;color:#0f766e}",
        ".mt-help-item[open] summary:after{content:'−'}",
        ".mt-help-item p{margin:0;padding:0 14px 12px;color:#475569;font-size:14px;line-height:1.65}",
        ".mt-help-item a{color:#0f766e;font-weight:700;text-decoration:underline}",
        ".mt-help-empty{padding:18px;border:1px dashed #cbd5e1;border-radius:12px;color:#64748b;text-align:center}",
        ".mt-help-note{margin-top:18px;padding:12px;border-radius:12px;background:#f1f5f9;color:#475569;font-size:12px;line-height:1.6}",
        "@media(max-width:600px){.mt-help-overlay{padding:0;align-items:stretch}.mt-help-dialog{width:100%;max-height:100dvh;border-radius:0;padding:14px}.mt-help-head{top:-14px}.mt-help-head h2{font-size:18px}.mt-help-controls{grid-template-columns:1fr}.mt-help-category{margin-top:16px}}"
      ].join("");
      document.head.appendChild(style);
    }
    overlay = el("div", "mt-help-overlay");
    overlay.id = "mt-help-dialog";
    overlay.setAttribute("role", "presentation");
    const dialog = el("section", "mt-help-dialog");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "mt-help-title");
    const head = el("header", "mt-help-head");
    const title = el("h2", "", "Yardım Merkezi");
    title.id = "mt-help-title";
    const close = button("Kapat", "mt-help-close", () => { overlay.hidden = true; });
    close.setAttribute("aria-label", "Yardım penceresini kapat");
    head.append(title, close);
    dialog.appendChild(head);
    dialog.appendChild(el("p", "mt-help-intro", "Vardiya, mesai, ücret, izin ve uygulama kullanımı hakkında yanıtları ara. Hukuki açıklamalar genel bilgilendirmedir; sözleşme ve işkoluna göre farklılık olabilir."));
    const controls = el("div", "mt-help-controls");
    const search = el("input");
    search.id = "mt-help-search";
    search.type = "search";
    search.placeholder = "Sorunu ara: 180 saat, gece mesaisi, izin…";
    search.setAttribute("aria-label", "Yardım sorularında ara");
    const category = el("select");
    category.id = "mt-help-category-filter";
    category.setAttribute("aria-label", "Yardım kategorisi");
    [["all","Tüm kategoriler"],["Vardiya ve mesai","Vardiya ve mesai"],["İş kanunu ve haklar","İş kanunu ve haklar"],["Maaş ve yemek","Maaş ve yemek"],["Hesap ve güvenlik","Hesap ve güvenlik"]].forEach(([value,label]) => {
      const option=el("option","",label); option.value=value; category.appendChild(option);
    });
    controls.append(search,category);
    dialog.appendChild(controls);

    const law = "https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4857.htm";
    const helpItems = [
      ["Vardiya ve mesai","Mesai Takip nasıl çalışır?","Uygulama; vardiya planını, gerçekleşen çalışma kayıtlarını, izinleri, yemek hakedişlerini ve raporları hesabındaki kayıtlar üzerinden takip eder. Planlanan vardiya ile fiilen çalıştığın süre aynı olmayabilir; doğru rapor için gerçekleşen kayıtlarını güncel tut.",""],
      ["Vardiya ve mesai","2 gündüz, 2 gece, 2 izin döngüsü nasıl takip edilir?","Vardiya takvimini ve Ayarlar bölümündeki döngü başlangıç tarihini kontrol et. Döngünün başlangıç tarihi yanlışsa sonraki vardiyalar da kayabilir. Değişiklik yapmadan önce referans vardiya tarihini doğrula.",""],
      ["Vardiya ve mesai","12 saat işyerinde kalıyorsam kaç saat çalışmış sayılırım?","Ara dinlenmesi gerçekten kullandırılıyor ve çalışma süresinden sayılmıyorsa, 12 saatlik işyerinde bulunma süresinden mola düşülerek fiilî çalışma bulunur. Örneğin 1 saat ara dinlenmesi kullanıldıysa 11 saat çalışma çıkar. Mola sırasında çalışmaya devam ediyorsan veya dinlenme serbestçe kullanılamıyorsa değerlendirme değişebilir. (4857 sayılı Kanun m.68) ",law],
      ["Vardiya ve mesai","Aylık 180 saat ne anlama gelir?","180 saat, işyerinin veya uygulama ayarının kullandığı aylık hedef olabilir; 4857 sayılı Kanun'daki genel fazla çalışma eşiği doğrudan 180 saat değildir. Kanuni fazla çalışma genel olarak haftalık 45 saati aşan çalışmaya göre değerlendirilir. İş sözleşmesi, toplu iş sözleşmesi ve geçerli denkleştirme ayrıca incelenmelidir.",law],
      ["Vardiya ve mesai","180 saati aşan her saat otomatik olarak %50 zamlı mıdır?","Hayır, yalnızca aylık 180 saatin aşılması tek başına her saat için kanuni %50 fazla çalışma ücreti doğduğunu göstermez. İşyeriniz 180 saat üzerini daha avantajlı bir ücretlendirme kuralıyla ödüyor olabilir. Bordro, sözleşme ve haftalık çalışma kayıtları birlikte karşılaştırılmalıdır.",law],
      ["Vardiya ve mesai","Fazla mesai kanunen nasıl hesaplanır?","Genel kuralda haftalık 45 saati aşan çalışma fazla çalışmadır ve her saat için normal saatlik ücret %50 artırılır. Sözleşmeyle haftalık süre 45 saatin altında belirlenmişse, bu süreyi aşan ve 45 saate kadar olan çalışmalar fazla sürelerle çalışma sayılabilir; zam oranı %25'tir. Denkleştirme varsa bazı haftalardaki 45 saat aşımı tek başına fazla çalışma olmayabilir. (m.41, m.63)",law],
      ["Vardiya ve mesai","Denkleştirme nedir?","Tarafların anlaşmasıyla çalışma süresi bazı haftalarda daha uzun, bazı haftalarda daha kısa dağıtılabilir. Genel denkleştirme dönemi iki aydır; toplu iş sözleşmesiyle dört aya kadar uzatılabilir. Turizm sektöründe kanunda özel süreler bulunur. Dönem ortalaması ve günlük sınırlar birlikte değerlendirilir. (m.63)",law],
      ["Vardiya ve mesai","Günde 11 saat çalışmak yasal mı?","Genel günlük çalışma süresi 11 saati aşamaz. 11 saatlik fiilî çalışma bu genel üst sınıra dayanır; ancak haftalık süre, denkleştirme, gece çalışması ve ara dinlenmesi hükümleri ayrıca kontrol edilmelidir. (m.63)",law],
      ["Vardiya ve mesai","Gece vardiyasında 7,5 saat sınırı var mı?","Genel kural olarak gece çalışması 7,5 saati geçemez. Turizm, özel güvenlik, sağlık hizmetleri ve petrol faaliyetleri gibi kanunda sayılan bazı işlerde, işçinin yazılı onayıyla istisna uygulanabilir. İşkolu ve görev bilinmeden 11 saatlik gece vardiyasının hukuka uygun olduğu varsayılamaz. (m.69)",law],
      ["Vardiya ve mesai","Yıllık 270 saat fazla mesai sınırı nedir?","Kanuna göre fazla çalışma süresinin toplamı bir yılda 270 saati aşamaz. Fazla çalışma için işçinin onayı da gerekir. Bu sınır, işverenin her durumda 270 saat çalıştırabileceği anlamına gelmez; diğer günlük, haftalık ve sağlık-güvenlik kuralları da geçerlidir. (m.41)",law],
      ["Vardiya ve mesai","Mola süresi çalışma saatinden düşülür mü?","Ara dinlenmeleri çalışma süresinden sayılmaz. Günlük çalışma 7,5 saati aşıyorsa en az bir saat ara dinlenmesi verilmelidir. Ara dinlenmesinin fiilen kullandırılıp kullandırılmadığı önemlidir. (m.68)",law],
      ["Vardiya ve mesai","Haftalık dinlenme hakkım nedir?","Genel kural olarak yedi günlük zaman diliminde kesintisiz en az 24 saat hafta tatili verilmelidir. Vardiya döngüsündeki izin günleri ile kanuni hafta tatili hesabı aynı şey olmayabilir; çalışma günleri ve dinlenme aralıkları birlikte değerlendirilir. (m.46)",law],
      ["İş kanunu ve haklar","Resmî tatilde çalışırsam ne olur?","Ulusal bayram ve genel tatil gününde çalışmayan işçiye o günün ücreti tam ödenir; çalışırsa ayrıca çalışılan her gün için bir günlük ücret daha ödenir. Sözleşme ve işyeri uygulaması daha avantajlı haklar sağlayabilir. (m.44, m.47)",law],
      ["İş kanunu ve haklar","Fazla mesai yerine serbest zaman kullanabilir miyim?","İşçi isterse, fazla çalıştığı her saat için 1 saat 30 dakika; fazla sürelerle çalıştığı her saat için 1 saat 15 dakika serbest zaman kullanabilir. Serbest zaman altı ay içinde, çalışma süreleri içinde ve ücret kesintisi olmadan kullandırılır. (m.41)",law],
      ["İş kanunu ve haklar","Yıllık ücretli izin hakkı ne zaman başlar?","Deneme süresi dahil en az bir yıl çalışan işçi yıllık ücretli izne hak kazanır. Kanundaki asgari süreler hizmet süresine göre 14, 20 veya 26 gündür; 18 yaş ve altı ile 50 yaş ve üzerindekiler için asgari süre 20 gündür. İş sözleşmesi veya toplu iş sözleşmesi daha fazla izin verebilir. (m.53)",law],
      ["İş kanunu ve haklar","Ücretli izin, ücretsiz izin ve rapor aynı mı?","Hayır. Yıllık ücretli izin, ücretsiz izin ve sağlık raporu farklı hukuki kayıtlardır. Uygulamada izin türünü doğru seç; yıllık izin bakiyesinden düşülüp düşülmeyeceği izin türüne ve mevzuata göre belirlenir.",""],
      ["İş kanunu ve haklar","Gece vardiyasından gündüze geçerken dinlenme süresi var mı?","Postası değiştirilecek işçi, kesintisiz en az 11 saat dinlendirilmeden diğer postada çalıştırılamaz. Vardiya geçiş saatlerini ve fiilî dinlenme aralığını kontrol et. (m.69)",law],
      ["Maaş ve yemek","Maaş dönemi ile takvim ayı neden farklı?","Takvim ayı 1'inden son gününe kadar olan dönemi gösterir. Mesai Takip'te tanımlı maaş dönemi ise ayın 10'undan sonraki ayın 9'una kadar olabilir. Bu nedenle aynı kayıt iki farklı rapor döneminde farklı yerde görünebilir.",""],
      ["Maaş ve yemek","225 saat böleni nedir?","225 saati aylık ücretin saatlik karşılığını bulmak için kullanan bordro hesapları vardır; ancak her ücret kaleminde ve her işyerinde otomatik uygulanacak tek bir kural gibi düşünülmemelidir. Ücretin türü, sözleşme, bordro yöntemi ve ilgili yargı kararları kontrol edilmelidir. Bordronu görmeden kesin katsayı söylemek doğru olmaz.",""],
      ["Maaş ve yemek","180 saat üzerindeki mesai nasıl ücretlendirilir?","Mesai Takip'teki 180 saat hedefi, işyerinin uygulamasını takip etmek için kullanılabilir. Ödenecek tutar ise işverenin ücret politikası, sözleşme ve bordrodaki fazla çalışma tahakkukuna göre doğrulanmalıdır. Uygulamadaki tahmin, resmî bordronun yerine geçmez.",""],
      ["Maaş ve yemek","Yemek hakedişi nasıl hesaplanır?","Yemek tutarı kayıt tarihine, vardiya türüne ve uygulamadaki yemek kategorisi ayarlarına göre hesaplanır. Gündüz, gece ve hafta sonu tutarları değişebilir. Güncel tutarları Ayarlar ve ilgili yemek raporundan kontrol et.",""],
      ["Maaş ve yemek","Net ve brüt maaş tahmini kesin midir?","Hayır. Uygulamadaki net/brüt sonuçları tahmindir. Vergi matrahı, SGK kesintileri, istisnalar, ek ödemeler ve bordro dönemi nedeniyle gerçek bordro farklı çıkabilir.",""],
      ["Hesap ve güvenlik","Mesai kaydı ile planlanan vardiya arasındaki fark nedir?","Planlanan vardiya takvimdeki nöbet düzenini gösterir. Gerçek çalışma kaydı ise fiilen işe gidilen ve çalışılan süreyi belirtir. Fazla mesai ve raporların doğru olması için plan ile gerçekleşeni gerektiğinde ayrı ayrı güncelle.",""],
      ["Hesap ve güvenlik","Verilerimi nasıl yedeklerim?","Rapor ve Yedek bölümünden düzenli dışa aktarma al. Dosyayı güvenli bir yerde sakla; geri yükleme yapmadan önce doğru hesaba ve doğru döneme ait olduğunu kontrol et.",""],
      ["Hesap ve güvenlik","Hesabımı ve kayıtlarımı nasıl korurum?","Parolanı kimseyle paylaşma, başka cihazlarda oturumunu açık bırakma ve ortak cihazlardan çıkış yap. Yedek dosyalarını herkese açık bağlantılarda tutma. Şüpheli erişim fark edersen parolanı değiştir.",""],
      ["Hesap ve güvenlik","AI Asistan hangi bilgilere dayanarak cevap verir?","AI Asistan, uygulamanın erişimine izin verilen kayıtlarını ve bilgi tabanındaki açıklamaları kullanabilir. Yapay zekâ yanıtları hata içerebilir; özellikle ücret ve hukuki haklarda resmî mevzuatı, sözleşmeni ve bordronu kontrol et.",""]
    ];
    const list = el("div", "mt-help-list");
    function renderHelp() {
      list.textContent = "";
      const q = (search.value || "").trim().toLocaleLowerCase("tr-TR");
      const selected = category.value;
      const filtered = helpItems.filter(([group,question,answer]) =>
        (selected === "all" || selected === group) &&
        (!q || (group+" "+question+" "+answer).toLocaleLowerCase("tr-TR").includes(q))
      );
      if (!filtered.length) {
        list.appendChild(el("div","mt-help-empty","Aradığın ifadeyle eşleşen soru bulunamadı. Farklı bir kelime deneyebilirsin."));
        return;
      }
      const groups = [...new Set(filtered.map(item => item[0]))];
      groups.forEach(group => {
        list.appendChild(el("h3","mt-help-category",group+" ("+filtered.filter(item=>item[0]===group).length+")"));
        filtered.filter(item=>item[0]===group).forEach(([g,question,answer,source],index) => {
          const item=el("details","mt-help-item");
          const summary=el("summary","",question);
          item.appendChild(summary);
          const p=el("p","",answer);
          if(source) {
            p.appendChild(document.createTextNode(" "));
            const a=el("a","","Resmî mevzuat (4857 sayılı İş Kanunu)");
            a.href=source; a.target="_blank"; a.rel="noopener noreferrer";
            p.appendChild(a);
          }
          item.appendChild(p);
          list.appendChild(item);
        });
      });
    }
    search.addEventListener("input",renderHelp);
    category.addEventListener("change",renderHelp);
    renderHelp();
    dialog.appendChild(list);
    const note=el("div","mt-help-note","Bilgi notu: Bu bölüm genel bilgilendirme amaçlıdır; hukuki danışmanlık veya resmî bordro değildir. İşkolu istisnaları, sözleşme, toplu iş sözleşmesi ve güncel mevzuat sonucu değiştirebilir. Mevzuat bağlantısı: 4857 sayılı İş Kanunu.");
    dialog.appendChild(note);
    overlay.appendChild(dialog);
    overlay.addEventListener("click",event=>{if(event.target===overlay)overlay.hidden=true;});
    document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!overlay.hidden)overlay.hidden=true;});
    document.body.appendChild(overlay);
    search.focus();
  }

  function openNewRecordMenu() {
    document.getElementById("mt-new-record-overlay")?.remove();
    const overlay = el("div", "mt-new-record-overlay");
    overlay.id = "mt-new-record-overlay";
    overlay.style.cssText = "position:fixed;inset:0;z-index:100060;background:#0f172a66;display:flex;align-items:center;justify-content:center;padding:16px";
    const panel = el("section", "mt-new-record-panel");
    panel.style.cssText = "width:min(100%,440px);max-height:85vh;overflow:auto;background:#fff;color:#172033;border:1px solid #dbe3ee;border-radius:18px;padding:18px;box-shadow:0 18px 60px #0f172a33";
    const head = el("div", "mt-new-record-head");
    head.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:12px";
    head.appendChild(el("h2", "", "Yeni Kayıt"));
    const close = button("×", "mt-new-record-close", () => overlay.remove());
    close.setAttribute("aria-label", "Kapat");
    head.appendChild(close);
    panel.appendChild(head);
    panel.appendChild(el("p", "", "Eklemek istediğin kayıt türünü seç. Kayıt ekranı ilgili bölümde açılır."));
    const actions = [
      ["Mesai girişi", "shift", "mt-shift-m-start"],
      ["İzin", "leave"],
      ["Rapor", "report"],
      ["Yemek parası", "meal", "mt-shift-m-meal"],
      ["Ek vardiya", "extra", "mt-shift-m-extra-hours"],
      ["Vardiya değişikliği", "change", "mt-shift-m-type-group"],
      ["Gerçek çalışma kaydı", "actual", "mt-shift-m-start"],
      ["Vardiya kaydırma", "move", "mt-shift-m-date"],
      ["Gelir / Gider", "finance"],
      ["Mesai hesaplama", "overtime"],
      ["Vardiya ayarları", "settings"]
    ];
    actions.forEach(([label, key, focus]) => {
      const action = button(label, "mt-new-record-action", () => {
        overlay.remove();
        if (["shift", "meal", "extra", "change", "actual", "move"].includes(key)) {
          setView("vardiya");
          window.setTimeout(() => window.dispatchEvent(new CustomEvent("mesai:open-shift-modal", { detail: { date: new Date().toLocaleDateString("en-CA"), focus: focus || "mt-shift-m-date" } })), 180);
        } else if (key === "leave" || key === "report") {
          setView("izinler");
          window.setTimeout(() => {
            const target = document.querySelector("#mt-shift-dashboard .mt-shift-leave-form");
            const type = document.getElementById("mt-shift-leave-type");
            if (type) { type.value = key === "report" ? "sick" : "annual"; type.dispatchEvent(new Event("change", { bubbles: true })); }
            if (target) { target.scrollIntoView({ behavior: "smooth", block: "center" }); target.querySelector("input[type=date]")?.focus(); }
          }, 180);
        } else if (key === "finance") {
          setView("finans");
          window.setTimeout(() => clickTarget("income-expense-open"), 180);
        } else if (key === "overtime") {
          setView("finans");
          window.setTimeout(() => clickTarget("overtime-page-open"), 180);
        } else if (key === "settings") {
          setView("ayarlar");
          window.setTimeout(() => clickTarget("mt-shift-open"), 180);
        }
      });
      action.style.cssText = "display:flex;width:100%;justify-content:flex-start;margin:8px 0;padding:12px 14px;border:1px solid #dbe3ee;border-radius:11px;background:#f8fbff;color:#173b5e;font-weight:700;text-align:left";
      panel.appendChild(action);
    });
    overlay.appendChild(panel);
    overlay.addEventListener("click", event => { if (event.target === overlay) overlay.remove(); });
    document.body.appendChild(overlay);
    close.focus();
  }

  function buildToolbar() {
    if (!toolbar) return;
    const key = view + "|" + vardiyaSub;
    if (key === toolbarKey) return;
    toolbarKey = key;
    toolbar.textContent = "";
    let hasButtons = false;

    if (view === "vardiya") {
      [["Takvim", "Takvim"], ["Mesai Kayıtları", "Mesailer"]].forEach(([label, tab]) => {
        const b = button(label, "mt-btn mt-btn-secondary" + (vardiyaSub === label ? " mt-btn-active" : ""), () => {
          vardiyaSub = label;
          sync();
          window.scrollTo({ top: 0, behavior: "auto" });
        });
        b.setAttribute("aria-pressed", vardiyaSub === label ? "true" : "false");
        toolbar.appendChild(b);
      });
      hasButtons = true;
    } else if (view === "finans") {
      const income = button("Gelir – Gider", "mt-btn mt-btn-secondary", () => {
        if (!clickTarget("income-expense-open")) setToolbarStatus("Gelir – Gider ekranı şu anda açılamıyor.");
      });
      income.id = "mt-open-income";
      const overtime = button("Mesai Hesaplama", "mt-btn mt-btn-secondary", () => {
        if (!clickTarget("overtime-page-open")) setToolbarStatus("Mesai hesaplama ekranı şu anda açılamıyor.");
      });
      overtime.id = "mt-open-overtime";
      toolbar.appendChild(income);
      toolbar.appendChild(overtime);
      hasButtons = true;
    } else if (view === "ayarlar") {
      const shift = button("Vardiya Ayarları", "mt-btn mt-btn-primary", () => {
        if (!clickTarget("mt-shift-open")) setToolbarStatus("Vardiya ayarları yükleniyor. Bir an sonra tekrar deneyin.");
      });
      shift.id = "mt-open-shift-settings";
      toolbar.appendChild(shift);
      const notifications = button("Bildirim Yönetimi", "mt-btn mt-btn-secondary", () => {
        const target = document.querySelector('#root main [data-mt-sec="hatirlatma"]');
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        else setToolbarStatus("Bildirim yönetimi bu ekranda yükleniyor.");
      });
      notifications.id = "mt-open-notifications";
      toolbar.appendChild(notifications);
      const help = button("Yardım ve Sık Sorulan Sorular", "mt-btn mt-btn-secondary", showHelpDialog);
      help.id = "mt-open-help-settings";
      toolbar.appendChild(help);
      hasButtons = true;
    }

    toolbar.hidden = !hasButtons;
  }

  function syncPageIntro() {
    if (!extra) return;
    let intro = document.getElementById("mt-b12-page-intro");
    if (view === "home") {
      if (intro) intro.remove();
      return;
    }
    const configs = {
      vardiya: {
        eyebrow: "ÇALIŞMA DÜZENİN",
        title: "Vardiya takvimi",
        subtitle: "Dönüşümlü vardiyalarını planla ve haftanı önceden gör.",
        action: "Düzeni düzenle",
        run: () => clickTarget("mt-shift-open")
      },
      izinler: {
        eyebrow: "DİNLENME ZAMANI",
        title: "İzinlerim",
        subtitle: "İzin bakiyeni gör, yaklaşan izinlerini planla.",
        action: "İzin talebi oluştur",
        run: () => {
          const target = document.querySelector("#mt-shift-dashboard .mt-shift-leave-card");
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      },
      finans: {
        eyebrow: "MESAİDEN KAZANCA",
        title: "Kazancını hesapla",
        subtitle: "Maaşını, fazla mesaini ve yemek desteğini birlikte gör.",
        action: "Gelir – Gider",
        run: () => clickTarget("income-expense-open")
      },
      raporlar: {
        eyebrow: "ÇALIŞMA ÖZETİN",
        title: "Raporlar ve yedek",
        subtitle: "Maaş dönemlerini, çalışma saatlerini ve yemek hakedişlerini incele; verilerini dışa aktar.",
        action: "Rapor özetine git",
        run: () => {
          const target = document.getElementById("mt-report-dashboard");
          if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      },
      asistan: {
        eyebrow: "AKILLI YARDIM",
        title: "AI Asistan",
        subtitle: "Vardiya, mesai, izin ve kazanç kayıtların hakkında soru sor.",
        action: "Asistanı aç",
        run: () => clickTarget("mesai-ai-launcher")
      },
      ayarlar: {
        eyebrow: "HESAP VE BİLDİRİMLER",
        title: "Ayarlar",
        subtitle: "Vardiya döngünü, hatırlatmalarını ve hesap tercihlerini düzenle.",
        action: "Vardiya ayarları",
        run: () => clickTarget("mt-shift-open")
      }
    };
    const config = configs[view];
    if (!config) {
      if (intro) intro.remove();
      return;
    }
    if (intro && intro.dataset.view === view) return;
    if (!intro) {
      intro = el("div", "welcome-row page-intro mt-b12-page-intro mt-home-welcome");
      intro.id = "mt-b12-page-intro";
    }
    intro.dataset.view = view;
    intro.textContent = "";
    const copy = el("div");
    copy.appendChild(el("div", "eyebrow", config.eyebrow));
    copy.appendChild(el("h1", "", config.title));
    copy.appendChild(el("p", "page-subtitle", config.subtitle));
    intro.appendChild(copy);
    if (config.action && typeof config.run === "function") {
      const action = button(config.action, "button button-secondary", config.run);
      intro.appendChild(action);
    }
    extra.insertBefore(intro, toolbar || extra.firstChild);
  }

  function sync() {
    scheduled = false;
    if (isAuthPage()) {
      removeShell();
      return;
    }
    const main = appMain();
    if (!main) {
      if (shell) removeShell();
      return;
    }
    buildShell();
    document.body.classList.add("mt-shell-on");
    if (document.body.dataset.mtView !== view) document.body.dataset.mtView = view;
    if (document.body.dataset.mtSub !== vardiyaSub) document.body.dataset.mtSub = vardiyaSub;

    tagSections();
    ensureTabForView();
    tagSections();
    buildToolbar();
    syncPageIntro();

    const title = document.getElementById("mt-topbar-title");
    if (title) title.textContent = TITLES[view];
    const dateLabel = document.querySelector("#mt-date-chip .mt-date-label");
    if (dateLabel) dateLabel.textContent = new Date().toLocaleDateString("tr-TR", {day:"numeric",month:"long",weekday:"long"});

    const email = getEmail();
    const emailEl = document.getElementById("mt-profile-email");
    if (emailEl) emailEl.textContent = email || "Hesabım";
    const menuEmail = document.getElementById("mt-menu-email");
    if (menuEmail) menuEmail.textContent = email || "Oturum açık";
    const avatar = shell ? shell.querySelector(".mt-profile-btn .mt-avatar") : null;
    if (avatar) avatar.textContent = email ? email.slice(0, 1).toUpperCase() : "MT";
    const sideCopy = shell ? shell.querySelector(".mt-sidebar-user-copy strong") : null;
    const sideAvatar = shell ? shell.querySelector(".mt-sidebar-avatar") : null;
    if (sideCopy) sideCopy.textContent = email || "Hesabım";
    if (sideAvatar) sideAvatar.textContent = email ? email.slice(0, 1).toUpperCase() : "MT";

    if (shell) {
      shell.querySelectorAll("[data-view]").forEach((b) => {
        const active = b.dataset.view === view;
        b.classList.toggle("is-active", active);
        if (active) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });
    }

    if (extra) {
      extra.querySelectorAll("[data-panel]").forEach((panel) => {
        panel.hidden = panel.dataset.panel !== view;
      });
    }
  }

  function scheduleSync() {
    if (scheduled) return;
    scheduled = true;
    window.setTimeout(sync, 50);
  }

  function setView(next) {
    if (!VIEWS.includes(next)) return;
    view = next;
    toggleProfileMenu(false);
    document.body.classList.remove("mt-mobile-menu-open");
    sync();
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  document.addEventListener("click", (event) => {
    if (!profileOpen) return;
    if (event.target.closest(".mt-profile-wrap, #mt-profile-menu, #mt-profile-btn")) return;
    toggleProfileMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && profileOpen) toggleProfileMenu(false);
  });

  function start() {
    sync();
    new MutationObserver(scheduleSync).observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  if (document.body) start();
  else document.addEventListener("DOMContentLoaded", start, { once: true });
})();
