(() => {
  "use strict";
  if (window.__mesaiShellLoaded) return;
  window.__mesaiShellLoaded = true;

  const VIEWS = ["home", "vardiya", "finans", "raporlar", "asistan", "ayarlar"];
  const TITLES = {
    home: "Ana Sayfa",
    vardiya: "Vardiya",
    finans: "Finans",
    raporlar: "Raporlar",
    asistan: "Asistan",
    ayarlar: "Ayarlar"
  };
  const ICONS = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3Z"/></svg>',
    vardiya: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
    finans: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7a2 2 0 0 1 2-2h13a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M16 12h4"/><circle cx="16" cy="12" r="1"/></svg>',
    raporlar: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20V11M12 20V4M19 20v-6"/></svg>',
    asistan: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 3v4M9 12h.01M15 12h.01M9 16h6"/></svg>',
    ayarlar: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14.2 3h-4.1l-.4 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5.3 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1a7 7 0 0 0 2 1.2l.4 2.7h4.1l.4-2.7a7 7 0 0 0 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2Z"/></svg>',
    collapse: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>'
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
  const BOTTOM_VIEWS = ["home", "vardiya", "finans", "raporlar", "asistan"];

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
    const main = document.querySelector('#root main[class*="_page_"]');
    if (!main) return null;
    if (!main.querySelector('header[class*="_header_"]')) return null;
    return main;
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
    const brand = el("div", "mt-brand");
    const brandMark = el("span", "mt-brand-mark", "MT");
    brand.appendChild(brandMark);
    brand.appendChild(el("span", "mt-brand-name", "Mesai Takip"));
    sidebar.appendChild(brand);

    const nav = el("nav", "mt-side-nav");
    VIEWS.forEach((key) => {
      const b = button(TITLES[key], "mt-nav-btn" + (key === "ayarlar" ? " mt-nav-settings" : ""), () => setView(key), key);
      b.dataset.view = key;
      b.setAttribute("aria-label", TITLES[key]);
      nav.appendChild(b);
    });
    sidebar.appendChild(nav);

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
    const title = el("h1", "mt-topbar-title", TITLES.home);
    title.id = "mt-topbar-title";
    topbar.appendChild(title);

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

    const settingsItem = button("Ayarlar", "mt-profile-item", () => {
      toggleProfileMenu(false);
      setView("ayarlar");
    }, "ayarlar");
    settingsItem.setAttribute("role", "menuitem");
    profileMenu.appendChild(settingsItem);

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
    topbar.appendChild(profileWrap);
    shell.appendChild(topbar);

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
      { key: "home", title: "Hızlı erişim", buttons: [["Vardiya takvimini aç", "vardiya"], ["Finans sayfasını aç", "finans"], ["Raporları aç", "raporlar"]] },
      { key: "finans", placeholder: true, title: "Birikim hedefi", text: "Birikim hedefi bu sürümde henüz eklenmedi. Mevcut gelir-gider kayıtları kullanılmaya hazır. Hedef takibi sonraki aşamada eklenecek." },
      { key: "raporlar", placeholder: true, title: "Grafikler ve işlem geçmişi", text: "Grafikler ve kullanıcı işlem geçmişi bu sürümde henüz eklenmedi. Tarih aralığı raporu, PDF, CSV ve yedekleme aşağıda çalışmaya devam ediyor." },
      { key: "asistan", assistant: true, title: "Mesai Takip Asistanı", text: "Asistan; takvim, mesai, izin ve gelir-gider işlemlerini onayınızla hazırlar. Sohbet geçmişi bu cihazda saklanır." }
    ];
    panels.forEach((cfg) => {
      const panel = el("section", "mt-card mt-panel");
      panel.dataset.panel = cfg.key;
      panel.hidden = true;
      panel.appendChild(el("p", "mt-card-eyebrow", cfg.key === "asistan" ? "ASİSTAN" : cfg.key === "home" ? "ANA SAYFA" : "SONRAKİ AŞAMA"));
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

  function ensureTabForView() {
    if (view === "vardiya") {
      clickReactTab(vardiyaSub === "Mesai Kayıtları" ? "Mesailer" : "Takvim");
    } else if (view === "finans" || view === "raporlar" || view === "ayarlar") {
      clickReactTab("Özet");
    }
  }

  function buildToolbar() {
    if (!toolbar) return;
    const key = view + "|" + vardiyaSub;
    if (key === toolbarKey) return;
    toolbarKey = key;
    toolbar.textContent = "";
    let hasButtons = false;

    if (view === "vardiya") {
      const group = el("div", "mt-segmented");
      group.setAttribute("role", "tablist");
      group.setAttribute("aria-label", "Vardiya görünümleri");
      ["Takvim", "Mesai Kayıtları"].forEach((label) => {
        const b = button(label, "mt-seg-btn" + (vardiyaSub === label ? " is-active" : ""), () => {
          vardiyaSub = label;
          view = "vardiya";
          sync();
          window.scrollTo({ top: 0, behavior: "auto" });
        });
        b.setAttribute("role", "tab");
        b.setAttribute("aria-selected", vardiyaSub === label ? "true" : "false");
        group.appendChild(b);
      });
      toolbar.appendChild(group);
      const leave = button("İzin Yönetimi", "mt-btn mt-btn-secondary", () => {
        if (!clickTarget("leave-page-open")) setToolbarStatus("İzin yönetimi şu anda açılamıyor.");
      });
      leave.id = "mt-open-leave";
      toolbar.appendChild(leave);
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
      hasButtons = true;
    }

    toolbar.hidden = !hasButtons;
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
    document.body.dataset.mtView = view;
    document.body.dataset.mtSub = vardiyaSub;

    tagSections();
    ensureTabForView();
    tagSections();
    buildToolbar();

    const title = document.getElementById("mt-topbar-title");
    if (title) title.textContent = TITLES[view];

    const email = getEmail();
    const emailEl = document.getElementById("mt-profile-email");
    if (emailEl) emailEl.textContent = email || "Hesabım";
    const menuEmail = document.getElementById("mt-menu-email");
    if (menuEmail) menuEmail.textContent = email || "Oturum açık";
    const avatar = shell ? shell.querySelector(".mt-avatar") : null;
    if (avatar) avatar.textContent = email ? email.slice(0, 1).toUpperCase() : "MT";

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
