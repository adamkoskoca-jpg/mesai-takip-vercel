(() => {
  "use strict";
  if (window.__mesaiNotifyViewLoaded) return;
  window.__mesaiNotifyViewLoaded = true;
  if (!window.supabase?.createClient) return;

  const SUPABASE_URL = "https://dtimfuvwzfuidyggnuxu.supabase.co";
  const SUPABASE_KEY = "sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide";
  const API_URL = SUPABASE_URL + "/functions/v1/shift-reminders";
  const VAPID_PUBLIC_KEY =
    "BDjDzbZSySfZ8RyxSnm4fIWo6cHKmgmb_nGmYZ9m8ZVJxtyRLmTKk-2ahy_Xvmb6eCdrpkZfs9lFZKHq9L-pfcU";
  const DEFAULT_PREFS = {
    pre_shift_enabled: false,
    pre_shift_minutes: 60,
    missed_mark_enabled: false,
    missed_mark_delay_minutes: 30,
    overtime_enabled: true,
    overtime_threshold_hours: 160
  };
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  let user = null;
  let root = null;
  let bodyEl = null;
  let state = "idle";
  let errorMsg = "";
  let prefs = { ...DEFAULT_PREFS };
  let loadedFor = null;
  let loadToken = 0;
  let mountTimer = null;
  let permissionCard = null;
  let enabledInput = null;
  let minutesInput = null;
  let saveBtn = null;
  let testBtn = null;
  let prefsStatus = null;
  let prefsHint = null;
  let saving = false;

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function button(label, className, type) {
    const b = el("button", className, label);
    b.type = type || "button";
    return b;
  }

  function getToken() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.endsWith("-auth-token")) continue;
        let value = JSON.parse(localStorage.getItem(key) || "{}");
        if (value && value.currentSession) value = value.currentSession;
        if (value && value.session) value = value.session;
        if (value && typeof value.access_token === "string") return value.access_token;
      }
    } catch (_) {}
    return "";
  }

  async function api(action, payload) {
    const token = getToken();
    if (!token) throw new Error("Oturum doğrulanamadı. Yeniden giriş yap.");
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: SUPABASE_KEY,
          Authorization: "Bearer " + token
        },
        signal: controller.signal,
        body: JSON.stringify(Object.assign({ action: action }, payload || {}))
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "İşlem tamamlanamadı.");
      return data;
    } catch (err) {
      if (err && err.name === "AbortError") {
        throw new Error("Sunucu 12 saniye içinde yanıt vermedi. Bağlantını kontrol edip yeniden dene.");
      }
      throw err;
    } finally {
      window.clearTimeout(timer);
    }
  }

  function urlBase64ToUint8Array(value) {
    const padding = "=".repeat((4 - (value.length % 4)) % 4);
    const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(base64);
    return Uint8Array.from(raw, (char) => char.charCodeAt(0));
  }

  function permissionState() {
    if (!("Notification" in window)) return "unsupported";
    return Notification.permission;
  }

  function permissionText(perm) {
    if (perm === "unsupported") {
      return "Bu tarayıcı telefon bildirimini desteklemiyor. Vardiya hatırlatma tercihini yine de kaydedebilirsin; ancak bu cihazda bildirim gösterilemez.";
    }
    if (perm === "denied") {
      return "Bildirim izni kapalı. Tarayıcı veya site ayarlarından Mesai Takip için bildirimlere izin ver. İzin açılana kadar telefon bildirimi gönderilemez.";
    }
    if (perm === "granted") {
      return "Bildirim izni açık. Hatırlatmalar bu cihaza kayıtlı site bildirimi üzerinden gönderilir.";
    }
    return "Bildirim izni henüz verilmedi. Hatırlatmaları almak için önce tarayıcı bildirim iznine izin vermen gerekir. İzin vermeden de hatırlatma tercihini kaydedebilirsin; ancak telefon bildirimi gelmez.";
  }

  async function ensureSubscription() {
    const perm = permissionState();
    if (perm === "unsupported") {
      throw new Error("Bu tarayıcı telefon bildirimini desteklemiyor.");
    }
    if (perm === "denied") {
      throw new Error("Bildirim izni kapalı. Tarayıcı veya site ayarlarından Mesai Takip bildirimlerine izin ver.");
    }
    if (perm !== "granted") {
      throw new Error("Bildirim izni verilmedi. Önce bildirim iznine izin ver.");
    }
    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      throw new Error("Bu tarayıcı telefon bildirim aboneliğini desteklemiyor.");
    }
    const registration = await navigator.serviceWorker.register("/mesai-reminder-sw.js");
    await Promise.race([
      navigator.serviceWorker.ready,
      new Promise((_, reject) =>
        window.setTimeout(
          () => reject(new Error("Bildirim servisi 15 saniye içinde hazır olmadı.")),
          15000
        )
      )
    ]);
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      });
    }
    await api("subscribe", { subscription: subscription.toJSON() });
    return true;
  }

  function setPrefsStatus(text, kind) {
    if (!prefsStatus) return;
    prefsStatus.textContent = text || "";
    prefsStatus.className =
      "mt-notify-status" + (kind === "error" ? " is-error" : kind === "warn" ? " is-warn" : kind === "ok" ? " is-ok" : "");
  }

  function syncMinutesDisabled() {
    if (minutesInput && enabledInput) minutesInput.disabled = !enabledInput.checked;
  }

  function renderPermissionCard() {
    if (!permissionCard) return;
    permissionCard.replaceChildren();
    const perm = permissionState();
    permissionCard.appendChild(el("p", "mt-card-eyebrow", "TARAYICI İZNİ"));
    permissionCard.appendChild(el("h3", "", "Telefon Bildirimi İzni"));
    const stateTag = el(
      "span",
      "mt-notify-permission-tag is-" + perm,
      perm === "granted"
        ? "Açık"
        : perm === "denied"
          ? "Kapalı"
          : perm === "unsupported"
            ? "Desteklenmiyor"
            : "Henüz verilmedi"
    );
    permissionCard.appendChild(stateTag);
    permissionCard.appendChild(el("p", "mt-notify-text", permissionText(perm)));

    const actions = el("div", "mt-notify-actions");
    if (perm === "default") {
      const request = button("Bildirim iznine izin ver", "mt-btn mt-btn-primary");
      request.id = "mt-notify-request";
      request.addEventListener("click", async () => {
        request.disabled = true;
        request.textContent = "İzin isteniyor…";
        try {
          const result = await Notification.requestPermission();
          renderPermissionCard();
          if (result === "granted") {
            setPrefsStatus("Bildirim izni verildi.");
            if (enabledInput && enabledInput.checked) {
              try {
                await ensureSubscription();
                setPrefsStatus("Bildirim izni verildi ve bu cihaz hatırlatmalara kaydedildi.", "ok");
              } catch (err) {
                setPrefsStatus(
                  "Bildirim izni verildi; ancak cihaz kaydı yapılamadı: " +
                    (err && err.message ? err.message : "bilinmeyen hata."),
                  "warn"
                );
              }
            }
          } else if (result === "denied") {
            setPrefsStatus("Bildirim izni verilmedi. Tarayıcı ayarlarından izin verebilirsin.", "warn");
          } else {
            setPrefsStatus("Bildirim izni henüz verilmedi.", "warn");
          }
        } catch (err) {
          setPrefsStatus(
            err && err.message ? err.message : "Bildirim izni istenirken hata oluştu.",
            "error"
          );
          renderPermissionCard();
        }
      });
      actions.appendChild(request);
    }
    const check = button("Durumu yenile", "mt-btn mt-btn-secondary");
    check.addEventListener("click", () => {
      renderPermissionCard();
      setPrefsStatus("");
    });
    actions.appendChild(check);
    permissionCard.appendChild(actions);
  }

  function render() {
    if (!bodyEl) return;
    if (state === "loading" || state === "idle") {
      const card = el("section", "mt-card mt-notify-card");
      card.appendChild(el("p", "mt-notify-text", "Bildirim ayarları yükleniyor…"));
      bodyEl.replaceChildren(card);
      return;
    }
    if (state === "error") {
      const card = el("section", "mt-card mt-notify-card");
      card.appendChild(el("h3", "", "Bildirim ayarları yüklenemedi"));
      card.appendChild(el("p", "mt-notify-text", errorMsg || "Bildirim ayarları yüklenemedi."));
      const retry = button("Tekrar dene", "mt-btn mt-btn-primary");
      retry.addEventListener("click", () => loadPreferences());
      card.appendChild(retry);
      bodyEl.replaceChildren(card);
      return;
    }

    permissionCard = el("section", "mt-card mt-notify-card mt-notify-permission-card");
    renderPermissionCard();

    const formCard = el("section", "mt-card mt-notify-card mt-notify-pref-card");
    formCard.appendChild(el("p", "mt-card-eyebrow", "VARDİYA HATIRLATMASI"));
    formCard.appendChild(el("h3", "", "Hatırlatma Tercihi"));

    const form = el("form", "mt-notify-form");
    form.noValidate = true;

    const toggleRow = el("label", "mt-notify-toggle-row");
    enabledInput = el("input", "mt-notify-checkbox");
    enabledInput.id = "mt-notify-enabled";
    enabledInput.type = "checkbox";
    enabledInput.checked = prefs.pre_shift_enabled === true;
    const toggleText = el("span", "mt-notify-toggle-text");
    toggleText.appendChild(el("strong", "", "Vardiya hatırlatması açık"));
    toggleText.appendChild(el("small", "", "Vardiya başlamadan önce bu cihaza hatırlatma gönderilsin."));
    toggleRow.append(enabledInput, toggleText);

    const minutesRow = el("label", "mt-notify-field");
    minutesRow.appendChild(el("span", "", "Kaç dakika önce?"));
    minutesInput = el("input", "mt-notify-input");
    minutesInput.id = "mt-notify-minutes";
    minutesInput.type = "number";
    minutesInput.min = "15";
    minutesInput.max = "360";
    minutesInput.step = "5";
    minutesInput.inputMode = "numeric";
    minutesInput.value = String(prefs.pre_shift_minutes ?? 60);
    minutesRow.appendChild(minutesInput);
    minutesRow.appendChild(
      el("small", "mt-notify-field-note", "15 ile 360 dakika arasında. Varsayılan 60 dakika önce.")
    );
    enabledInput.addEventListener("change", syncMinutesDisabled);
    syncMinutesDisabled();

    prefsHint = el(
      "p",
      "mt-notify-hint",
      "Hatırlatma tercihi mevcut bildirim altyapısında saklanır. Telefon bildirimi yalnızca tarayıcı izni açıksa ve bu cihaz bildirimlere kayıtlıysa gönderilir."
    );

    const actions = el("div", "mt-notify-actions");
    saveBtn = button("Ayarları kaydet", "mt-btn mt-btn-primary");
    saveBtn.type = "submit";
    saveBtn.id = "mt-notify-save";
    testBtn = button("Test bildirimi gönder", "mt-btn mt-btn-secondary");
    testBtn.id = "mt-notify-test";
    actions.append(saveBtn, testBtn);
    prefsStatus = el("p", "mt-notify-status");
    prefsStatus.id = "mt-notify-status";
    prefsStatus.setAttribute("role", "status");

    form.append(toggleRow, minutesRow, prefsHint, actions, prefsStatus);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (saving) return;
      setPrefsStatus("");
      const enabled = enabledInput.checked;
      const rawMinutes = Number(minutesInput.value);
      if (enabled && (!Number.isFinite(rawMinutes) || rawMinutes < 15 || rawMinutes > 360)) {
        setPrefsStatus("Dakika değeri 15 ile 360 arasında olmalı.", "error");
        minutesInput.focus();
        return;
      }
      const minutes = Number.isFinite(rawMinutes)
        ? Math.min(360, Math.max(15, Math.round(rawMinutes)))
        : Number(prefs.pre_shift_minutes) || 60;
      const next = Object.assign({}, DEFAULT_PREFS, prefs, {
        pre_shift_enabled: enabled,
        pre_shift_minutes: minutes
      });
      saving = true;
      saveBtn.disabled = true;
      testBtn.disabled = true;
      saveBtn.textContent = "Kaydediliyor…";
      setPrefsStatus("Tercih kaydediliyor…");
      try {
        const result = await api("save_preferences", { preferences: next });
        prefs = Object.assign({}, next, result.preferences || {});
        enabledInput.checked = prefs.pre_shift_enabled === true;
        minutesInput.value = String(prefs.pre_shift_minutes ?? 60);
        syncMinutesDisabled();
        if (!enabled) {
          setPrefsStatus("Vardiya hatırlatması kapatıldı.", "ok");
        } else {
          const perm = permissionState();
          if (perm === "unsupported") {
            setPrefsStatus("Tercih kaydedildi; ancak bu tarayıcı telefon bildirimini desteklemiyor.", "warn");
          } else if (perm === "denied") {
            setPrefsStatus("Tercih kaydedildi; ancak bildirim izni kapalı. Telefon bildirimi gönderilemez.", "warn");
          } else if (perm !== "granted") {
            setPrefsStatus("Tercih kaydedildi. Telefon bildirimi için önce bildirim iznine izin vermen gerekir.", "warn");
          } else {
            try {
              await ensureSubscription();
              setPrefsStatus(
                "Tercih kaydedildi ve bu cihaz hatırlatmalara kaydedildi: vardiyadan " +
                  prefs.pre_shift_minutes +
                  " dakika önce.",
                "ok"
              );
            } catch (err) {
              setPrefsStatus(
                "Tercih kaydedildi; ancak bu cihaz bildirimlere kaydedilemedi: " +
                  (err && err.message ? err.message : "bilinmeyen hata."),
                "warn"
              );
            }
          }
        }
      } catch (err) {
        setPrefsStatus(err && err.message ? err.message : "Ayarlar kaydedilemedi.", "error");
      } finally {
        saving = false;
        saveBtn.disabled = false;
        testBtn.disabled = false;
        saveBtn.textContent = "Ayarları kaydet";
      }
    });

    testBtn.addEventListener("click", async () => {
      if (saving) return;
      testBtn.disabled = true;
      testBtn.textContent = "Gönderiliyor…";
      setPrefsStatus("Test bildirimi hazırlanıyor…");
      try {
        await ensureSubscription();
        const result = await api("test_push");
        if (!result.ok || !result.sent) {
          throw new Error(
            "Test bildirimi gönderilemedi. Bildirim iznini ve bağlantıyı kontrol et."
          );
        }
        setPrefsStatus("Test bildirimi bu cihaza gönderildi.", "ok");
        renderPermissionCard();
      } catch (err) {
        setPrefsStatus(err && err.message ? err.message : "Test bildirimi gönderilemedi.", "error");
      } finally {
        testBtn.disabled = false;
        testBtn.textContent = "Test bildirimi gönder";
      }
    });

    formCard.appendChild(form);

    const infoCard = el("section", "mt-card mt-notify-card mt-notify-info-card");
    infoCard.appendChild(el("p", "mt-card-eyebrow", "NASIL ÇALIŞIR?"));
    infoCard.appendChild(el("h3", "", "Bildirim Hakkında"));
    infoCard.appendChild(
      el(
        "p",
        "mt-notify-text",
        "Vardiya hatırlatması açıkken, vardiya başlangıcından seçtiğin dakika kadar önce bu cihaza telefon bildirimi gönderilmeye çalışılır. Bildirimin gelmesi için tarayıcı bildirim izni açık olmalı ve cihaz mevcut bildirim altyapısına kayıtlı olmalıdır."
      )
    );
    infoCard.appendChild(
      el(
        "p",
        "mt-notify-text",
        "Bu ekran yeni bir bildirim servisi kurmaz. Mevcut vardiya hatırlatma altyapısını kullanır; tarayıcı izni yoksa telefon bildirimi gönderilemez."
      )
    );

    bodyEl.replaceChildren(permissionCard, formCard, infoCard);
    window.setTimeout(() => renderPermissionCard(), 0);
  }

  async function loadPreferences() {
    if (!user) return;
    loadedFor = user.id;
    const token = ++loadToken;
    state = "loading";
    errorMsg = "";
    render();
    try {
      const result = await api("get_preferences");
      if (token !== loadToken) return;
      prefs = Object.assign({}, DEFAULT_PREFS, result.preferences || {});
      state = "ready";
    } catch (err) {
      if (token !== loadToken) return;
      state = "error";
      errorMsg = err && err.message ? err.message : "Bildirim ayarları yüklenemedi.";
    }
    render();
  }

  function buildRoot(extra) {
    root = el("section", "mt-notify");
    root.id = "mt-notify-dashboard";
    root.dataset.panel = "ayarlar";
    const head = el("section", "mt-card mt-notify-card mt-notify-head");
    head.appendChild(el("p", "mt-card-eyebrow", "AYARLAR"));
    head.appendChild(el("h2", "", "Bildirim Yönetimi"));
    head.appendChild(
      el(
        "p",
        "mt-card-text",
        "Vardiya hatırlatmasını aç veya kapat, kaç dakika önce hatırlatılacağını seç ve tarayıcı bildirim iznini yönet."
      )
    );
    bodyEl = el("div", "mt-notify-body");
    bodyEl.id = "mt-notify-body";
    root.append(head, bodyEl);
    extra.appendChild(root);
    document.body.classList.add("mt-notify-dashboard-on");
    render();
    if (user && loadedFor !== user.id) loadPreferences();
  }

  function ensureMounted() {
    const extra = document.getElementById("mt-shell-extra");
    if (!user || !extra) {
      if (root && !root.isConnected) root = null;
      return false;
    }
    if (!root || !root.isConnected || root.parentElement !== extra) {
      root = null;
      bodyEl = null;
      permissionCard = null;
      enabledInput = null;
      minutesInput = null;
      saveBtn = null;
      testBtn = null;
      prefsStatus = null;
      buildRoot(extra);
    }
    root.hidden = document.body.dataset.mtView !== "ayarlar";
    return true;
  }

  function setUser(nextUser) {
    if (!nextUser) {
      user = null;
      loadedFor = null;
      state = "idle";
      errorMsg = "";
      prefs = { ...DEFAULT_PREFS };
      loadToken++;
      if (root) {
        root.remove();
        root = null;
        bodyEl = null;
        permissionCard = null;
        enabledInput = null;
        minutesInput = null;
        saveBtn = null;
        testBtn = null;
        prefsStatus = null;
      }
      document.body.classList.remove("mt-notify-dashboard-on");
      return;
    }
    const changed = !user || user.id !== nextUser.id;
    user = nextUser;
    if (changed) {
      loadedFor = null;
      state = "idle";
      errorMsg = "";
      prefs = { ...DEFAULT_PREFS };
      loadToken++;
    }
    ensureMounted();
  }

  function scheduleMount() {
    if (mountTimer) return;
    mountTimer = window.setTimeout(() => {
      mountTimer = null;
      if (user) ensureMounted();
    }, 80);
  }

  db.auth
    .getSession()
    .then(({ data }) => setUser(data.session?.user || null))
    .catch(() => {});
  db.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => setUser(session?.user || null), 0);
  });

  try {
    new MutationObserver(scheduleMount).observe(document.body, {
      childList: true,
      subtree: true
    });
    new MutationObserver(() => {
      if (!root) return;
      const isView = document.body.dataset.mtView === "ayarlar";
      root.hidden = !isView;
      if (user && isView) {
        ensureMounted();
        if (loadedFor !== user.id) loadPreferences();
        else if (state === "ready") renderPermissionCard();
      }
    }).observe(document.body, { attributes: true, attributeFilter: ["data-mt-view"] });
  } catch (_) {}

  window.addEventListener("focus", () => {
    if (root && root.isConnected && state === "ready") renderPermissionCard();
  });

  ensureMounted();
})();
