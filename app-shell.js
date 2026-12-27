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
      return;
    }
    overlay = el("div", "mt-help-overlay");
    overlay.id = "mt-help-dialog";
    overlay.setAttribute("role", "presentation");
    const dialog = el("section", "mt-help-dialog");
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", "mt-help-title");
    const head = el("header", "mt-help-head");
    const title = el("h2", "", "Yardım ve sık sorulan sorular");
    title.id = "mt-help-title";
    const close = button("Kapat", "mt-help-close", () => {
      overlay.hidden = true;
    });
    close.setAttribute("aria-label", "Yardım penceresini kapat");
    head.append(title, close);
    dialog.appendChild(head);
    dialog.appendChild(el("p", "mt-help-intro", "Mesai Takip özellikleri ve hesaplama kuralları hakkında kısa bilgiler."));
    const items = [
      ["Mesai Takip nasıl çalışır?", "Vardiya takvimini ve çalışma kayıtlarını hesabındaki gerçek verilerle takip eder. Mesai başlangıç/bitiş kayıtların, izinlerin, yemek hakedişlerin ve raporların ilgili ekranlarda birlikte değerlendirilir."],
      ["Vardiya döngümü nasıl takip ederim?", "Vardiya bölümündeki takvim ve vardiya döngüsü alanlarını kullan. Varsayılan düzen 2 gündüz, 2 gece ve 2 izin günüdür; başlangıç tarihi ve saatler Ayarlar bölümünden kontrol edilir."],
      ["Aylık hedef ve ücretli izin nasıl hesaplanır?", "Aylık çalışma hedefi ayarındaki hedefe göre izlenir. Hedefe dahil edilen ücretli izin günleri, planlı çalışma günlerinde 7 saat 30 dakika katkı sağlar; ücretsiz izin ve dinlenme günleri bu katkıya dahil edilmez."],
      ["Maaş dönemi ile takvim ayı raporu neden farklı?", "Takvim ayı raporu ayın 1'i ile son günü arasını gösterir. Maaş dönemi ise ayarlarına göre 10'undan sonraki ayın 9'una kadar olan dönemi esas alır; iki rapor farklı amaçlarla kullanılır."],
      ["Yemek ve fazla mesai tutarları nereden gelir?", "Yemek kategorileri ve tutarları, kayıtların ait olduğu gün ve vardiya türüne göre hesaplanır. Fazla mesai ve net/brüt tahminleri Finans ve Raporlar ekranlarında gösterilir; resmi bordronun yerine geçmez."],
      ["Verilerimi nasıl korurum ve yedeklerim?", "Hesabını başkalarıyla paylaşma. Rapor ve Yedek bölümünden düzenli dışa aktarma al; geri yükleme yapmadan önce dosyanın doğru hesaba ve doğru döneme ait olduğunu kontrol et."]
    ];
    const list = el("div", "mt-help-list");
    items.forEach(([question, answer], index) => {
      const item = el("details", "mt-help-item");
      if (index === 0) item.open = true;
      const summary = el("summary", "", question);
      item.appendChild(summary);
      item.appendChild(el("p", "", answer));
      list.appendChild(item);
    });
    dialog.appendChild(list);
    overlay.appendChild(dialog);
    overlay.addEventListener("click", event => {
      if (event.target === overlay) overlay.hidden = true;
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && !overlay.hidden) overlay.hidden = true;
    });
    document.body.appendChild(overlay);
    close.focus();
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
