(function () {
  "use strict";

  const SUPABASE_URL = "https://dtimfuvwzfuidyggnuxu.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide";
  const API_URL = SUPABASE_URL + "/functions/v1/shift-reminders";
  const AUTH_STORAGE_KEY = "supabase.auth.token";
  const VAPID_PUBLIC_KEY = "BDjDzbZSySfZ8RyxSnm4fIWo6cHKmgmb_nGmYZ9m8ZVJxtyRLmTKk-2ahy_Xvmb6eCdrpkZfs9lFZKHq9L-pfcU";
  const BOX_ID = "mesai-weekly-reminder-calendar";
  const STYLE_ID = "mesai-weekly-reminder-style";
  const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  let weekOffset = 0;
  let mounted = false;

  function getSession() {
    try {
      const keys = [AUTH_STORAGE_KEY];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.endsWith("-auth-token") && !keys.includes(key)) keys.push(key);
      }
      for (const key of keys) {
        const stored = localStorage.getItem(key);
        if (!stored) continue;
        let value = JSON.parse(stored);
        if (value && value.currentSession) value = value.currentSession;
        if (value && value.session) value = value.session;
        if (value && value.access_token) return value;
      }
      return null;
    } catch (_) {
      return null;
    }
  }

  async function api(action, payload) {
    const headers = { "Content-Type": "application/json", "apikey": SUPABASE_ANON_KEY };
    const session = getSession();
    if (session) headers.Authorization = "Bearer " + session.access_token;
    const controller = new AbortController();
    const timeout = setTimeout(function () { controller.abort(); }, 12000);
    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify(Object.assign({ action: action }, payload || {}))
      });
      const data = await response.json().catch(function () { return {}; });
      if (!response.ok) throw new Error(data.error || "İşlem tamamlanamadı.");
      return data;
    } catch (error) {
      if (error && error.name === "AbortError") {
        throw new Error("Sunucu 12 saniye içinde yanıt vermedi. Bağlantını kontrol edip yeniden dene.");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  function dateKey(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  }

  function mondayOf(date) {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
    return result;
  }

  function addDays(date, amount) {
    const result = new Date(date);
    result.setDate(result.getDate() + amount);
    return result;
  }

  function urlBase64ToUint8Array(value) {
    const padding = "=".repeat((4 - value.length % 4) % 4);
    const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(base64);
    return Uint8Array.from(raw, function (char) { return char.charCodeAt(0); });
  }

  async function ensurePush() {
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      throw new Error("Bu tarayıcı zamanlanmış telefon bildirimini desteklemiyor.");
    }
    if (Notification.permission === "denied") {
      throw new Error("Bildirim izni kapalı. Tarayıcı/site ayarlarından Mesai Takip bildirimlerine izin ver.");
    }
    if (Notification.permission !== "granted") {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Bildirim izni verilmedi.");
    }
    const registration = await navigator.serviceWorker.register("/mesai-reminder-sw.js");
    await navigator.serviceWorker.ready;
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

  function addStyles() {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = [
      ".mesai-weekly-box{margin:8px 0 0;padding:0;border:0;border-radius:0;background:transparent;color:var(--foreground,inherit);box-shadow:none;max-width:100%;}.mesai-notify-manager{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px;font-weight:750;font-size:16px}.mesai-notify-permission{font-size:12px;opacity:.8;margin:0 0 10px}.mesai-notify-refresh{border:1px solid rgba(120,130,145,.35);border-radius:8px;padding:6px 10px;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer;}",
      ".mesai-weekly-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px;font-weight:700;font-size:15px;}",
      ".mesai-weekly-controls{display:flex;align-items:center;gap:6px;}",
      ".mesai-weekly-controls button,.mesai-weekly-enable{border:1px solid rgba(120,130,145,.35);border-radius:9px;padding:7px 10px;background:transparent;color:inherit;font:inherit;cursor:pointer;}",
      ".mesai-weekly-range{font-size:11px;opacity:.7;font-weight:500;}",
      ".mesai-weekly-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;}",
      ".mesai-weekly-day{min-width:0;border:1px solid rgba(120,130,145,.3);border-radius:10px;padding:9px 2px;background:transparent;color:inherit;text-align:center;cursor:pointer;font:inherit;}",
      ".mesai-weekly-day[aria-pressed=true]{background:#e0f2fe;border-color:#0284c7;color:#075985;font-weight:700;}",
      ".mesai-weekly-day:disabled{opacity:.35;cursor:not-allowed;}",
      ".mesai-weekly-day small{display:block;font-size:11px;opacity:.8;margin-top:3px;}",
      ".mesai-weekly-actions{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:12px;}",
      ".mesai-weekly-status{font-size:12px;opacity:.82;min-height:18px;flex:1 1 100%;}",
      ".mesai-weekly-retry{margin-left:8px;border:0;background:transparent;color:#0284c7;text-decoration:underline;font:inherit;font-weight:700;cursor:pointer;padding:0;}",
      ".mesai-weekly-enable{background:#0f766e;color:#fff;border-color:#0f766e;font-weight:600;}",
      ".mesai-weekly-note{font-size:11px;opacity:.7;margin-top:8px;}",
      "@media(prefers-color-scheme:dark){.mesai-weekly-box{background:#18212d;color:#f3f4f6}.mesai-weekly-day[aria-pressed=true]{background:#123d55;color:#d9f2ff;border-color:#38bdf8}.mesai-weekly-enable{background:#0f766e;color:#fff}}"
    ].join("");
    document.head.appendChild(style);
  }

  function findAnchor() {
    const paragraphs = Array.from(document.querySelectorAll("p"));
    let anchor = paragraphs.find(function (el) {
      const text = (el.textContent || "").toLocaleLowerCase("tr-TR");
      return text.includes("uygulamayı açtığında") ||
        (text.includes("vardiya kaydını kontrol eder") && text.includes("zamanlanmış bildirim"));
    });
    if (anchor) return anchor;

    const blocks = Array.from(document.querySelectorAll("div,span"));
    anchor = blocks.find(function (el) {
      const text = (el.textContent || "").toLocaleLowerCase("tr-TR");
      return text.length < 500 && text.includes("uygulamayı açtığında") && text.includes("vardiya kaydını");
    });
    if (anchor) return anchor;

    const headings = Array.from(document.querySelectorAll("h1,h2,h3,h4,[role=heading]"));
    return headings.find(function (el) {
      const text = (el.textContent || "").toLocaleLowerCase("tr-TR");
      return text.includes("vardiya hatırlatması") || text.includes("vardiya hatırlatıcı");
    }) || null;
  }

  async function renderWeek(box, status) {
    status.replaceChildren();
    status.textContent = "Takvim yükleniyor…";
    const daysWrap = box.querySelector(".mesai-weekly-days");
    const range = box.querySelector(".mesai-weekly-range");
    const start = mondayOf(new Date());
    start.setDate(start.getDate() + weekOffset * 7);
    const end = addDays(start, 6);
    range.textContent = start.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) +
      " – " + end.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
    daysWrap.replaceChildren();

    let selected = new Set();
    try {
      const result = await api("list_days", { start: dateKey(start), end: dateKey(end) });
      selected = new Set(result.dates || []);
      status.textContent = "";
    } catch (error) {
      status.textContent = error.message || "Takvim kayıtları yüklenemedi.";
      const retry = document.createElement("button");
      retry.type = "button";
      retry.className = "mesai-weekly-retry";
      retry.textContent = "Yeniden dene";
      retry.addEventListener("click", function () { renderWeek(box, status); });
      status.appendChild(retry);
    }

    const todayKey = dateKey(new Date());
    for (let i = 0; i < 7; i++) {
      const date = addDays(start, i);
      const key = dateKey(date);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "mesai-weekly-day";
      button.setAttribute("aria-pressed", selected.has(key) ? "true" : "false");
      button.disabled = key < todayKey;
      button.innerHTML = "<span>" + DAYS[i] + "</span><small>" + date.getDate() + "</small>";
      button.addEventListener("click", async function () {
        button.disabled = true;
        status.textContent = "Kaydediliyor…";
        try {
          if (selected.has(key)) {
            await api("remove_day", { work_date: key });
            selected.delete(key);
            button.setAttribute("aria-pressed", "false");
            status.textContent = "Gün takvimden kaldırıldı.";
          } else {
            await api("set_day", { work_date: key });
            selected.add(key);
            button.setAttribute("aria-pressed", "true");
            try {
              await ensurePush();
              status.textContent = "Ek takvim hatırlatması kaydedildi. Otomatik vardiya ve yıllık izin hatırlatmaları da açık.";
            } catch (pushError) {
              status.textContent = "Gün kaydedildi; bildirim kurulamadı: " + pushError.message;
            }
          }
        } catch (error) {
          status.textContent = error.message || "Gün kaydedilemedi.";
        } finally {
          button.disabled = key < todayKey;
        }
      });
      daysWrap.appendChild(button);
    }
  }

  function mount() {
    if (mounted || !document.body || document.getElementById(BOX_ID)) return;
    const anchor = findAnchor();
    if (!anchor) return;
    anchor.textContent = "Bildirimleri açtığında kayıtlı vardiya düzenine göre bir gün önce saat 09.00’da “Yarın vardiyan var” bildirimi gelir. Yıllık iznin başlamadan bir gün önce de ayrıca hatırlatılırsın. Takvimden ek hatırlatma günü de seçebilirsin.";
    const nativeCard = anchor.closest("section");
    const nativeTitle = nativeCard && nativeCard.querySelector("h2");
    if (nativeTitle) nativeTitle.textContent = "Bildirim Yönetimi";
    const oldButton = Array.from((anchor.parentElement || document).querySelectorAll("button")).find(function (button) {
      return (button.textContent || "").toLocaleLowerCase("tr-TR").includes("hatırlatmayı aç");
    });
    if (oldButton) oldButton.style.display = "none";
    mounted = true;
    addStyles();

    const box = document.createElement("section");
    box.id = BOX_ID;
    box.className = "mesai-weekly-box";
    box.setAttribute("aria-label", "Haftalık vardiya takvimi");

    const managerHead = document.createElement("div");
    managerHead.className = "mesai-notify-manager";
    const refresh = document.createElement("button");
    refresh.type = "button";
    refresh.className = "mesai-notify-refresh";
    refresh.textContent = "Yenile";
    managerHead.append(refresh);
    const permission = document.createElement("div");
    permission.className = "mesai-notify-permission";
    function updatePermission() {
      permission.textContent = "Telefon bildirimi izni: " +
        (!("Notification" in window) ? "Desteklenmiyor" : Notification.permission === "granted" ? "Açık" : Notification.permission === "denied" ? "Kapalı" : "Henüz verilmedi");
    }
    updatePermission();
    const header = document.createElement("div");
    header.className = "mesai-weekly-head";
    const title = document.createElement("span");
    title.textContent = "Haftalık Takvim";
    const range = document.createElement("span");
    range.className = "mesai-weekly-range";
    const controls = document.createElement("div");
    controls.className = "mesai-weekly-controls";
    const previous = document.createElement("button");
    previous.type = "button";
    previous.textContent = "‹";
    previous.setAttribute("aria-label", "Önceki hafta");
    const next = document.createElement("button");
    next.type = "button";
    next.textContent = "›";
    next.setAttribute("aria-label", "Sonraki hafta");
    controls.append(previous, range, next);
    header.append(title, controls);

    const days = document.createElement("div");
    days.className = "mesai-weekly-days";
    const actions = document.createElement("div");
    actions.className = "mesai-weekly-actions";
    const enable = document.createElement("button");
    enable.type = "button";
    enable.className = "mesai-weekly-enable";
    enable.textContent = "Telefon bildirimlerini etkinleştir";
    const status = document.createElement("div");
    status.className = "mesai-weekly-status";
    status.setAttribute("aria-live", "polite");
    const note = document.createElement("div");
    note.className = "mesai-weekly-note";
    note.textContent = "İşaretlediğin vardiya gününden bir gün önce, saat 09.00'da bildirim gönderilir. Bildirim için telefonunda site bildirim izni açık olmalı.";
    actions.append(enable);
    box.append(managerHead, permission, header, days, actions, status, note);
    anchor.insertAdjacentElement("afterend", box);

    refresh.addEventListener("click", function () { updatePermission(); renderWeek(box, status); });
    previous.addEventListener("click", function () {
      weekOffset--;
      renderWeek(box, status);
    });
    next.addEventListener("click", function () {
      weekOffset++;
      renderWeek(box, status);
    });
    enable.addEventListener("click", async function () {
      enable.disabled = true;
      status.textContent = "Bildirim izni ayarlanıyor…";
      try {
        await ensurePush();
        updatePermission();
        status.textContent = "Bildirimler açık. İşaretlediğin vardiyadan bir gün önce saat 09.00'da bildirim alacaksın.";
      } catch (error) {
        status.textContent = error.message || "Bildirimler açılamadı.";
      } finally {
        updatePermission();
        enable.disabled = false;
      }
    });

    status.textContent = "Takvim yükleniyor…";
    renderWeek(box, status);
  }

  let mountTimer = null;
  const observer = new MutationObserver(function () {
    if (mountTimer !== null) return;
    mountTimer = setTimeout(function () {
      mountTimer = null;
      if (!document.getElementById(BOX_ID)) {
        mounted = false;
        mount();
      }
    }, 150);
  });
  if (document.documentElement) observer.observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
  setTimeout(mount, 900);
})();