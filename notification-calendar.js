(() => {
  "use strict";
  if (window.__mesaiReminderCalendarLoaded) return;
  window.__mesaiReminderCalendarLoaded = true;
  if (!window.supabase?.createClient) return;

  const SUPABASE_URL = "https://dtimfuvwzfuidyggnuxu.supabase.co";
  const SUPABASE_KEY = "sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide";
  const API_URL = SUPABASE_URL + "/functions/v1/shift-reminders";
  const VAPID_PUBLIC_KEY = "BDjDzbZSySfZ8RyxSnm4fIWo6cHKmgmb_nGmYZ9m8ZVJxtyRLmTKk-2ahy_Xvmb6eCdrpkZfs9lFZKHq9L-pfcU";
  const style = document.createElement("style");
  style.id = "mt-reminder-calendar-style";
  style.textContent = ".mt-reminder-calendar-card{margin-top:14px}.mt-reminder-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}.mt-reminder-heading h3{margin:0;font-size:17px}.mt-reminder-heading p{margin:4px 0 12px;color:var(--muted,#64748b);font-size:13px}.mt-reminder-month-nav{display:flex;align-items:center;gap:9px}.mt-reminder-month-nav button{width:34px;height:34px;border:1px solid var(--line,#dbe3ec);border-radius:9px;background:transparent;color:inherit;font-size:20px}.mt-reminder-month-nav strong{text-transform:capitalize;font-size:13px;min-width:110px;text-align:center}.mt-reminder-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.mt-reminder-weekday{text-align:center;font-size:11px;font-weight:700;color:var(--muted,#64748b);padding:6px 0}.mt-reminder-day{min-width:0;min-height:48px;border:1px solid var(--line,#dbe3ec);border-radius:9px;background:var(--surface,#fff);color:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 1px}.mt-reminder-day:disabled{opacity:.3}.mt-reminder-day.is-selected{outline:2px solid var(--accent,#0f766e);outline-offset:1px}.mt-reminder-day.has-alarm{background:rgba(15,118,110,.09);border-color:#0f766e}.mt-reminder-day-time{font-size:10px;color:#0f766e;font-weight:800}.mt-reminder-editor{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}.mt-reminder-editor .field{min-width:0}.mt-reminder-editor input{width:100%;min-height:42px}.mt-reminder-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}.mt-reminder-test{margin-top:8px}.mt-reminder-note{font-size:12px;line-height:1.5;margin:10px 0 4px}.mt-reminder-calendar-card #mt-reminder-calendar-status{font-size:12px;min-height:18px}.mt-reminder-calendar-card #mt-reminder-calendar-status.is-error{color:#b42318}@media(max-width:480px){.mt-reminder-grid{gap:3px}.mt-reminder-day{min-height:44px;border-radius:7px}.mt-reminder-day-number{font-size:13px}.mt-reminder-day-time{font-size:9px}.mt-reminder-editor{grid-template-columns:1fr}.mt-reminder-heading{align-items:flex-start;flex-direction:column}}";
  document.head.appendChild(style);
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  const DAYS = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  let panel = null;
  let month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  let selectedDate = "";
  let reminders = new Map();
  let busy = false;

  const pad = n => String(n).padStart(2, "0");
  const dateKey = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const firstDay = d => (d.getDay() + 6) % 7;
  const todayKey = () => dateKey(new Date());
  const tomorrowKey = () => { const d = new Date(); d.setDate(d.getDate() + 1); return dateKey(d); };
  const monthLabel = d => d.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });

  function node(tag, cls, text) {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  async function api(action, payload) {
    const sessionResult = await db.auth.getSession();
    const session = sessionResult.data?.session;
    if (!session?.access_token) throw new Error("Oturum bulunamadı. Yeniden giriş yap.");
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY, Authorization: "Bearer " + session.access_token },
      body: JSON.stringify(Object.assign({ action }, payload || {}))
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Hatırlatma işlemi tamamlanamadı.");
    return data;
  }

  function decodeVapidKey(value) {
    const padding = "=".repeat((4 - value.length % 4) % 4);
    const raw = atob((value + padding).replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, ch => ch.charCodeAt(0));
  }

  async function ensurePush() {
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      throw new Error("Bu tarayıcı telefon bildirimi desteği sunmuyor.");
    }
    let permission = Notification.permission;
    if (permission === "default") permission = await Notification.requestPermission();
    if (permission !== "granted") throw new Error("Bildirim izni verilmedi. Tarayıcı/site ayarlarından izin ver.");
    const registration = await navigator.serviceWorker.register("/mesai-reminder-sw.js");
    await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: decodeVapidKey(VAPID_PUBLIC_KEY)
      });
    }
    await api("subscribe", { subscription: subscription.toJSON() });
  }

  function setStatus(message, error) {
    const status = panel?.querySelector("#mt-reminder-calendar-status");
    if (!status) return;
    status.textContent = message || "";
    status.classList.toggle("is-error", !!error);
  }

  function renderEditor() {
    if (!panel) return;
    const dateInput = panel.querySelector("#mt-reminder-date");
    const timeInput = panel.querySelector("#mt-reminder-time");
    const remove = panel.querySelector("#mt-reminder-remove");
    const saved = reminders.get(selectedDate);
    dateInput.value = selectedDate;
    dateInput.min = tomorrowKey();
    timeInput.value = saved?.reminder_time ? String(saved.reminder_time).slice(0, 5) : "09:00";
    remove.hidden = !saved;
    const status = panel.querySelector("#mt-reminder-calendar-status");
    if (saved?.notified_at) status.textContent = "Bu vardiya için hatırlatma daha önce gönderilmiş.";
    else status.textContent = saved ? "Alarm kayıtlı. Saati değiştirirsen yeniden planlanır." : "Seçtiğin vardiya tarihinden bir gün önce, belirlediğin saatte bildirim gönderilir.";
    status.classList.remove("is-error");
  }

  function renderCalendar() {
    if (!panel) return;
    panel.querySelector("#mt-reminder-month").textContent = monthLabel(month);
    const now = new Date();
    const prevButton = panel.querySelector("#mt-reminder-prev");
    prevButton.disabled = month.getFullYear() === now.getFullYear() && month.getMonth() <= now.getMonth();
    const grid = panel.querySelector("#mt-reminder-grid");
    grid.replaceChildren();
    DAYS.forEach(day => grid.appendChild(node("div", "mt-reminder-weekday", day)));
    const offset = firstDay(month);
    for (let i = 0; i < offset; i++) grid.appendChild(node("div", "mt-reminder-blank"));
    const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
    for (let day = 1; day <= count; day++) {
      const date = new Date(month.getFullYear(), month.getMonth(), day);
      const key = dateKey(date);
      const saved = reminders.get(key);
      const b = node("button", "mt-reminder-day");
      b.type = "button";
      b.disabled = key < tomorrowKey();
      b.classList.toggle("is-selected", key === selectedDate);
      b.classList.toggle("has-alarm", !!saved);
      b.appendChild(node("span", "mt-reminder-day-number", String(day)));
      if (saved) b.appendChild(node("small", "mt-reminder-day-time", String(saved.reminder_time || "09:00").slice(0, 5)));
      b.setAttribute("aria-label", date.toLocaleDateString("tr-TR") + (saved ? ", alarm " + String(saved.reminder_time).slice(0, 5) : ""));
      b.addEventListener("click", () => {
        selectedDate = key;
        renderCalendar();
        renderEditor();
        setStatus("");
      });
      grid.appendChild(b);
    }
    renderEditor();
  }

  async function loadMonth() {
    if (busy || !panel) return;
    busy = true;
    setStatus("Takvim yükleniyor…");
    try {
      const start = dateKey(month);
      const end = dateKey(new Date(month.getFullYear(), month.getMonth() + 1, 0));
      const result = await api("list_days", { start, end });
      reminders = new Map((result.reminders || []).map(item => [item.work_date, item]));
      renderCalendar();
      setStatus("Bir gün seç, saatini belirle ve alarmı kaydet.");
    } catch (error) {
      setStatus(error.message || "Takvim yüklenemedi.", true);
    } finally {
      busy = false;
    }
  }

  function mount() {
    const enableButton = document.getElementById("enablePush");
    if (!enableButton) {
      panel?.remove();
      panel = null;
      return;
    }
    if (panel?.isConnected) return;
    const anchor = enableButton.closest(".card") || enableButton.parentElement;
    if (!anchor?.parentElement) return;

    panel = node("section", "card mt-reminder-calendar-card");
    panel.id = "mt-reminder-calendar-card";
    panel.innerHTML =
      '<div class="mt-reminder-heading"><div><h3>Hatırlatma Takvimi</h3><p>Vardiya gününü seç, alarm saatini kur.</p></div>' +
      '<div class="mt-reminder-month-nav"><button type="button" id="mt-reminder-prev" aria-label="Önceki ay">‹</button><strong id="mt-reminder-month"></strong><button type="button" id="mt-reminder-next" aria-label="Sonraki ay">›</button></div></div>' +
      '<div class="mt-reminder-grid" id="mt-reminder-grid"></div>' +
      '<div class="mt-reminder-editor"><div class="field"><label for="mt-reminder-date">Vardiya tarihi</label><input id="mt-reminder-date" type="date"></div>' +
      '<div class="field"><label for="mt-reminder-time">Alarm saati</label><input id="mt-reminder-time" type="time" step="60" value="09:00"></div></div>' +
      '<div class="mt-reminder-actions"><button class="btn" type="button" id="mt-reminder-save">Alarmı kaydet</button><button class="btn light" type="button" id="mt-reminder-remove" hidden>Takvimden kaldır</button><button class="btn light mt-reminder-test" type="button" id="mt-reminder-test">Test bildirimi gönder</button></div>' +
      '<p class="muted mt-reminder-note">Bildirim, seçtiğin vardiya tarihinden bir gün önce, Türkiye saatiyle belirlediğin saatte gönderilir. Telefon bildirim izni ve cihaz kaydı açık olmalıdır.</p>' +
      '<p id="mt-reminder-calendar-status" class="muted" role="status" aria-live="polite"></p>';
    anchor.insertAdjacentElement("afterend", panel);

    selectedDate = tomorrowKey();
    panel.querySelector("#mt-reminder-prev").addEventListener("click", () => {
      month = new Date(month.getFullYear(), month.getMonth() - 1, 1);
      loadMonth();
    });
    panel.querySelector("#mt-reminder-next").addEventListener("click", () => {
      month = new Date(month.getFullYear(), month.getMonth() + 1, 1);
      loadMonth();
    });
    panel.querySelector("#mt-reminder-date").addEventListener("change", event => {
      if (event.target.value) {
        selectedDate = event.target.value;
        month = new Date(Number(selectedDate.slice(0, 4)), Number(selectedDate.slice(5, 7)) - 1, 1);
        loadMonth();
      }
    });
    panel.querySelector("#mt-reminder-save").addEventListener("click", async () => {
      const date = panel.querySelector("#mt-reminder-date").value;
      const time = panel.querySelector("#mt-reminder-time").value;
      const button = panel.querySelector("#mt-reminder-save");
      if (!date || date < tomorrowKey()) return setStatus("Yarından sonraki bir vardiya tarihi seç.", true);
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return setStatus("Geçerli bir alarm saati seç.", true);
      button.disabled = true;
      setStatus("Alarm kaydediliyor…");
      try {
        await ensurePush();
        await api("set_day", { work_date: date, reminder_time: time });
        selectedDate = date;
        await loadMonth();
        setStatus("Alarm kaydedildi. " + date + " tarihli vardiyan için bir gün önce saat " + time + " bildirimin gelecek.");
      } catch (error) {
        setStatus(error.message || "Alarm kaydedilemedi.", true);
      } finally {
        button.disabled = false;
      }
    });
    panel.querySelector("#mt-reminder-test").addEventListener("click", async () => {
      const button = panel.querySelector("#mt-reminder-test");
      button.disabled = true;
      setStatus("Test bildirimi gönderiliyor…");
      try {
        await ensurePush();
        const result = await api("test_push");
        if (!result.ok || !result.sent) throw new Error("Test bildirimi gönderilemedi. Cihaz bildirim izinlerini kontrol et.");
        setStatus("Test bildirimi gönderildi. Telefonunun bildirim alanını kontrol et.");
      } catch (error) {
        setStatus(error.message || "Test bildirimi gönderilemedi.", true);
      } finally {
        button.disabled = false;
      }
    });
    panel.querySelector("#mt-reminder-remove").addEventListener("click", async () => {
      const button = panel.querySelector("#mt-reminder-remove");
      button.disabled = true;
      setStatus("Alarm kaldırılıyor…");
      try {
        await api("remove_day", { work_date: selectedDate });
        await loadMonth();
        setStatus("Alarm takvimden kaldırıldı.");
      } catch (error) {
        setStatus(error.message || "Alarm kaldırılamadı.", true);
      } finally {
        button.disabled = false;
      }
    });
    loadMonth();
  }

  const observer = new MutationObserver(() => {
    if (!panel?.isConnected) {
      panel = null;
      mount();
    }
  });
  if (document.documentElement) observer.observe(document.documentElement, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
  db.auth.onAuthStateChange(() => {
    panel?.remove();
    panel = null;
    setTimeout(mount, 100);
  });
})();