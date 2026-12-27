(() => {
  "use strict";
  if (window.__mesaiAssistantViewLoaded) return;
  window.__mesaiAssistantViewLoaded = true;
  if (!window.supabase?.createClient) return;

  const SUPABASE_URL = "https://dtimfuvwzfuidyggnuxu.supabase.co";
  const SUPABASE_KEY = "sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide";
  const FUNCTIONS_URL = SUPABASE_URL + "/functions/v1/ai-assistant";
  const HISTORY_PREFIX = "mesai-asistan-gorunum-sohbet-v1:";
  const MS_DAY = 86400000;
  const SUGGESTIONS = [
    "Bu ay ne kadar kazandım?",
    "Kaç saat fazla mesaim var?",
    "Yarın vardiyam var mı?",
    "İzin günüm ne kadar?"
  ];
  // Bu dört hazır soru Edge Function'a gönderilmez; her zaman yerel hesapla yanıtlanır.
  const LOCAL_COMMANDS = new Map(
    SUGGESTIONS.map((text) => [normalizeQuestion(text), text])
  );

  function normalizeQuestion(value) {
    return String(value || "")
      .replace(/\s+/g, " ")
      .trim()
      .toLocaleLowerCase("tr-TR")
      .replace(/[?!.]+$/g, "");
  }

  function localCommandFor(question) {
    return LOCAL_COMMANDS.get(normalizeQuestion(question)) || "";
  }
  const LEAVE_TYPES = {
    annual: "Yıllık izin",
    excuse: "Mazeret izni",
    sick: "Raporlu",
    unpaid: "Ücretsiz izin",
    other: "Normal izin / Diğer izin"
  };
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  let user = null;
  let root = null;
  let chatEl = null;
  let suggestionsEl = null;
  let inputEl = null;
  let sendEl = null;
  let messages = [];
  let busy = false;
  let dataState = "idle";
  let dataRequestedFor = null;
  let loadToken = 0;
  let records = [];
  let leaves = [];
  let holidays = [];
  let settings = defaultSettings();
  let mountTimer = null;

  function defaultSettings() {
    return {
      payrollStartDay: 10,
      monthlyTargetHours: 180,
      defaultWorkHours: 11,
      scheduleModel: "2day_2night_2off",
      schedulePattern: [
        { type: "day", days: 2 },
        { type: "night", days: 2 },
        { type: "off", days: 2 }
      ],
      scheduleStartDate: "2026-11-10",
      scheduleWorkdays: [1, 2, 3, 4, 5],
      dayShiftStart: "08:00",
      dayShiftEnd: "20:00",
      nightShiftStart: "20:00",
      nightShiftEnd: "08:00"
    };
  }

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

  function num(value, fallback) {
    if (value === null || value === undefined || value === "") return fallback;
    const n = Number(String(value).replace(",", "."));
    return Number.isFinite(n) ? n : fallback;
  }

  function iso(d) {
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }

  function parseDate(value) {
    const text = String(value || "").slice(0, 10);
    if (!text) return null;
    const d = new Date(text + "T12:00:00");
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function addDays(d, count) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate() + count, 12);
  }

  function longDate(value) {
    const d = parseDate(value);
    if (!d) return String(value || "—");
    return d.toLocaleDateString("tr-TR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function money(value) {
    return (
      Number(value || 0).toLocaleString("tr-TR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }) + " TL"
    );
  }

  function hours(value) {
    return (
      Number(value || 0).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + " sa"
    );
  }

  function shiftLabel(raw) {
    if (raw === "night") return "Gece";
    if (raw === "off") return "İzin";
    return "Gündüz";
  }

  function leaveTypeLabel(type) {
    return LEAVE_TYPES[type] || "Diğer izin";
  }

  function normalizeTime(value, fallback) {
    const match = String(value || "").trim().match(/^(\d{1,2}):(\d{2})/);
    if (!match) return fallback;
    const h = Math.min(23, Math.max(0, Number(match[1])));
    const m = Math.min(59, Math.max(0, Number(match[2])));
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  }

  function normalizePattern(value) {
    let pattern = value;
    if (typeof pattern === "string") {
      try {
        pattern = JSON.parse(pattern);
      } catch (_) {
        pattern = null;
      }
    }
    if (!Array.isArray(pattern) || !pattern.length) return defaultSettings().schedulePattern;
    const clean = pattern
      .map((item) => ({
        type: item && item.type === "night" ? "night" : item && item.type === "off" ? "off" : "day",
        days: Math.max(0, Math.round(num(item && item.days, 0)))
      }))
      .filter((item) => item.days > 0);
    return clean.length ? clean : defaultSettings().schedulePattern;
  }

  function normalizeWorkdays(value) {
    let days = value;
    if (typeof days === "string") {
      try {
        days = JSON.parse(days);
      } catch (_) {
        days = null;
      }
    }
    if (!Array.isArray(days) || !days.length) return [1, 2, 3, 4, 5];
    const clean = days.map(Number).filter((n) => n >= 1 && n <= 7);
    return clean.length ? clean : [1, 2, 3, 4, 5];
  }

  function normalizeSettings(row) {
    const startDayRaw = num(row.payroll_start_day, 10);
    const targetRaw = num(row.monthly_target_hours, 180);
    const defaultRaw = num(row.default_work_hours, 11);
    return {
      payrollStartDay: Math.min(28, Math.max(1, Math.trunc(startDayRaw) || 10)),
      monthlyTargetHours: targetRaw > 0 ? targetRaw : 180,
      defaultWorkHours: defaultRaw > 0 ? defaultRaw : 11,
      scheduleModel: row.schedule_model === "weekdays" ? "weekdays" : row.schedule_model || "2day_2night_2off",
      schedulePattern: normalizePattern(row.schedule_pattern),
      scheduleStartDate: String(row.schedule_start_date || row.cycle_anchor_date || "2026-11-10").slice(0, 10),
      scheduleWorkdays: normalizeWorkdays(row.schedule_workdays),
      dayShiftStart: normalizeTime(row.day_shift_start, "08:00"),
      dayShiftEnd: normalizeTime(row.day_shift_end, "20:00"),
      nightShiftStart: normalizeTime(row.night_shift_start, "20:00"),
      nightShiftEnd: normalizeTime(row.night_shift_end, "08:00")
    };
  }

  function normalizeRecord(row) {
    const shiftRaw = row.shift_type === "night" ? "night" : row.shift_type === "off" ? "off" : "day";
    return {
      date: String(row.work_date || "").slice(0, 10),
      shiftRaw,
      workHours:
        row.work_duration_hours === null || row.work_duration_hours === undefined
          ? shiftRaw === "off"
            ? 0
            : settings.defaultWorkHours
          : num(row.work_duration_hours, settings.defaultWorkHours),
      extraHours: num(row.extra_shift_hours, 0),
      mealAllowance: num(row.meal_allowance, 0),
      attended: !!row.attended,
      note: row.note ? String(row.note) : ""
    };
  }

  function accessToken() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (!key || !key.endsWith("-auth-token")) continue;
        let session = JSON.parse(localStorage.getItem(key) || "{}");
        if (session && session.currentSession) session = session.currentSession;
        if (session && session.session) session = session.session;
        if (session && typeof session.access_token === "string") return session.access_token;
      }
    } catch (_) {}
    return "";
  }

  function historyKey() {
    return HISTORY_PREFIX + (user ? user.id : "anon");
  }

  function loadHistory() {
    messages = [];
    if (!user) return;
    try {
      const saved = JSON.parse(localStorage.getItem(historyKey()) || "[]");
      if (Array.isArray(saved)) {
        messages = saved
          .filter(
            (m) =>
              m &&
              (m.role === "user" || m.role === "assistant") &&
              typeof m.content === "string"
          )
          .map((m) => ({
            role: m.role,
            content: m.content,
            pendingAction:
              m.pendingAction && m.pendingAction.id ? m.pendingAction : null
          }))
          .slice(-20);
      }
    } catch (_) {
      messages = [];
    }
  }

  function saveHistory() {
    if (!user) return;
    try {
      localStorage.setItem(historyKey(), JSON.stringify(messages.slice(-20)));
    } catch (_) {}
  }

  async function loadLocalData() {
    if (!user) return false;
    const token = ++loadToken;
    dataRequestedFor = user.id;
    dataState = "loading";
    try {
      const [settingsRes, shiftsRes, leavesRes, holidaysRes] = await Promise.all([
        db
          .from("user_settings")
          .select(
            "payroll_start_day,monthly_target_hours,default_work_hours,cycle_anchor_date,schedule_model,schedule_pattern,schedule_start_date,schedule_workdays,day_shift_start,day_shift_end,night_shift_start,night_shift_end"
          )
          .eq("user_id", user.id)
          .maybeSingle(),
        db
          .from("shift_days")
          .select("work_date,shift_type,work_duration_hours,extra_shift_hours,extra_shift_type,attended,meal_allowance,note")
          .eq("user_id", user.id)
          .order("work_date", { ascending: true }),
        db
          .from("planned_leaves")
          .select("start_date,end_date,leave_type,note")
          .eq("user_id", user.id)
          .order("start_date", { ascending: true }),
        db
          .from("public_holidays")
          .select("holiday_date,title,deduction_hours")
          .order("holiday_date", { ascending: true })
      ]);
      if (token !== loadToken) return false;
      if (settingsRes.error) throw settingsRes.error;
      if (shiftsRes.error) throw shiftsRes.error;
      if (leavesRes.error) throw leavesRes.error;
      if (holidaysRes.error) throw holidaysRes.error;
      settings = normalizeSettings(settingsRes.data || {});
      records = (shiftsRes.data || []).map(normalizeRecord).filter((row) => row.date);
      leaves = (leavesRes.data || [])
        .map((row) => ({
          ...row,
          start_date: String(row.start_date || "").slice(0, 10),
          end_date: String(row.end_date || "").slice(0, 10)
        }))
        .filter((row) => row.start_date && row.end_date);
      holidays = (holidaysRes.data || [])
        .map((row) => ({
          ...row,
          holiday_date: String(row.holiday_date || "").slice(0, 10)
        }))
        .filter((row) => row.holiday_date);
      dataState = "ready";
      return true;
    } catch (_) {
      if (token !== loadToken) return false;
      dataState = "error";
      return false;
    }
  }

  function scheduledShift(dateStr) {
    const anchor = parseDate(settings.scheduleStartDate);
    const d = parseDate(dateStr);
    if (!anchor || !d) return "İzin";
    const diff = Math.round((d.getTime() - anchor.getTime()) / MS_DAY);
    const pattern = settings.schedulePattern;
    if (settings.scheduleModel === "weekdays") {
      const wd = d.getDay() || 7;
      const works = settings.scheduleWorkdays.includes(wd);
      const target = (pattern || []).find((item) => item.type === "day" || item.type === "night");
      return works ? (target && target.type === "night" ? "Gece" : "Gündüz") : "İzin";
    }
    if (Array.isArray(pattern) && pattern.length) {
      const total = pattern.reduce((sum, item) => sum + Number(item.days || 0), 0);
      if (total > 0) {
        let pos = ((diff % total) + total) % total;
        for (const item of pattern) {
          const count = Number(item.days || 0);
          if (pos < count) {
            return item.type === "night" ? "Gece" : item.type === "day" ? "Gündüz" : "İzin";
          }
          pos -= count;
        }
      }
    }
    return "İzin";
  }

  function currentPeriodEffect() {
    const engine = window.__mesaiReportEngine;
    if (!engine || typeof engine.calculatePeriod !== "function") return null;
    try {
      const periods = engine.buildPeriods(settings.payrollStartDay);
      const period = periods[periods.length - 1];
      const metrics = engine.calculatePeriod(period, {
        records,
        leaves,
        holidays,
        settings,
        salary: engine.readSalary()
      });
      return { period, metrics };
    } catch (_) {
      return null;
    }
  }

  function leaveDayCountInPeriod(period) {
    let count = 0;
    leaves.forEach((leave) => {
      const start = String(leave.start_date || "").slice(0, 10);
      const end = String(leave.end_date || "").slice(0, 10);
      if (!start || !end || end < period.startStr || start > period.endStr) return;
      let d = parseDate(start > period.startStr ? start : period.startStr);
      const last = parseDate(end < period.endStr ? end : period.endStr);
      if (!d || !last) return;
      while (d <= last) {
        count++;
        d = addDays(d, 1);
      }
    });
    return count;
  }

  async function localFallback(question) {
    if (!user) return "";
    if (dataState !== "ready" || dataRequestedFor !== user.id) {
      const ok = await loadLocalData();
      if (!ok) {
        return "Yerel kayıtlar yüklenemedi. Asistan sunucusu da yanıt vermedi; lütfen biraz sonra tekrar dene.";
      }
    }
    const q = String(question || "").toLocaleLowerCase("tr-TR");
    const has = (...words) => words.some((word) => q.includes(word));

    if (has("yarın") && has("vardiya", "çalış", "iş", "mesai")) {
      const tomorrow = iso(addDays(new Date(), 1));
      const rec = records.find((r) => r.date === tomorrow) || null;
      const hol = holidays.find((h) => String(h.holiday_date).slice(0, 10) === tomorrow) || null;
      const leave = leaves.find(
        (l) =>
          String(l.start_date).slice(0, 10) <= tomorrow &&
          tomorrow <= String(l.end_date).slice(0, 10)
      ) || null;
      const dateText = longDate(tomorrow);
      const extras = [];
      if (hol) extras.push("Resmî tatil: " + (hol.title || "Tatil"));
      if (leave) extras.push("Planlı izin: " + leaveTypeLabel(leave.leave_type));
      if (rec) {
        return (
          "Yarın (" +
          dateText +
          ") kaydında " +
          shiftLabel(rec.shiftRaw) +
          " var" +
          (rec.shiftRaw === "off" ? "" : " · " + hours(rec.workHours)) +
          "." +
          (extras.length ? " Ayrıca " + extras.join("; ") + "." : "")
        );
      }
      if (leave) {
        return "Yarın (" + dateText + ") planlı izin kapsamında (" + leaveTypeLabel(leave.leave_type) + "). Kayıtlı vardiya yok.";
      }
      if (hol) {
        return (
          "Yarın (" +
          dateText +
          ") resmî tatil (" +
          (hol.title || "Tatil") +
          "). Kayıtlı vardiya yok; ayarlardaki plan: " +
          scheduledShift(tomorrow) +
          "."
        );
      }
      const plan = scheduledShift(tomorrow);
      if (plan === "Gündüz") {
        return "Yarın (" + dateText + ") ayarlardaki vardiya planında Gündüz görünüyor (" + settings.dayShiftStart + "–" + settings.dayShiftEnd + "). Kayıtlı vardiya yok.";
      }
      if (plan === "Gece") {
        return "Yarın (" + dateText + ") ayarlardaki vardiya planında Gece görünüyor (" + settings.nightShiftStart + "–" + settings.nightShiftEnd + "). Kayıtlı vardiya yok.";
      }
      return "Yarın (" + dateText + ") için kayıtlı vardiya yok; ayarlardaki planında izin günü görünüyor.";
    }

    if (has("fazla mesai", "fazla mesaim", "mesaim var", "kaç saat mesai", "kaç saat fazla")) {
      const effect = currentPeriodEffect();
      if (!effect) return "Hesaplama motoru şu anda yüklenemedi; lütfen tekrar dene.";
      const m = effect.metrics;
      const base =
        "Bu dönemde (" +
        effect.period.label +
        ") toplam " +
        hours(m.totalHours) +
        ", ücretli izin " +
        hours(m.leaveHours) +
        ", hedef " +
        hours(m.target) +
        (m.holidayDed > 0 ? " (tatil kesintisi " + hours(m.holidayDed) + ")" : "") +
        ".";
      if (m.balance >= 0) {
        return "Bu dönemde (" + effect.period.label + ") " + hours(m.overtime) + " fazla mesain var. " + base;
      }
      return "Bu dönemde (" + effect.period.label + ") fazla mesain yok; hedefe " + hours(m.remaining) + " kaldı. " + base;
    }

    // Maaş/kazanç niyeti izin niyetinden önce gelir. "ne kadar" tek başına maaş sayılmaz;
    // böylece "İzin günüm ne kadar?" izin dalına gider.
    if (has("kazan", "maaş", "maas", "ücret", "ucret", "hakediş", "hak ediş", "ne kadar para")) {
      const effect = currentPeriodEffect();
      if (!effect) return "Hesaplama motoru şu anda yüklenemedi; lütfen tekrar dene.";
      const m = effect.metrics;
      if (m.estimatedSalary === null || m.totalEarnings === null) {
        return (
          "Bu dönemde (" +
          effect.period.label +
          ") maaş bilgisi tanımlı değil. Çalışılan " +
          hours(m.workHours) +
          " + ek " +
          hours(m.extraHours) +
          ", yemek " +
          money(m.mealTotal) +
          " görünüyor. Maaşını Ayarlar'dan ekleyince tahmini kazancı hesaplarım."
        );
      }
      return (
        "Bu dönemde (" +
        effect.period.label +
        ") tahmini kazancın " +
        money(m.totalEarnings) +
        ". Maaş " +
        money(m.salary.salary) +
        ", fazla mesai " +
        money(m.overtimePay) +
        ", yemek " +
        money(m.mealTotal) +
        "."
      );
    }

    if (has("izin")) {
      const effect = currentPeriodEffect();
      if (!effect) return "Hesaplama motoru şu anda yüklenemedi; lütfen tekrar dene.";
      const m = effect.metrics;
      const leaveDays = leaveDayCountInPeriod(effect.period);
      if (m.leaveHours > 0 || leaveDays > 0) {
        return (
          "Bu dönemde (" +
          effect.period.label +
          ") ücretli izin katkısı " +
          hours(m.leaveHours) +
          ". Planlı izin kayıtlarında bu döneme " +
          leaveDays +
          " gün giriyor. Kural: yıllık izin mevcut yıllık izin hesabına göre; mazeret ve diğer ücretli izinler vardiya döngüsündeki çalışma günlerinde 7 sa 30 dk sayılır. Ücretsiz izin hedefe eklenmez."
        );
      }
      return (
        "Bu dönemde (" +
        effect.period.label +
        ") planlı izin kaydın yok; ücretli izin katkısı 0 sa. Yeni izin eklemek için Vardiya > İzin Yönetimi bölümünü kullanabilirsin."
      );
    }

    return "";
  }

  function scrollChat() {
    if (!chatEl) return;
    chatEl.scrollTop = chatEl.scrollHeight;
  }

  function renderPendingCard(pending, container) {
    const card = el("div", "mt-asistan-pending");
    card.appendChild(el("strong", "", "Kaydedilecek işlem"));
    card.appendChild(el("p", "", pending.description || "İşlem ayrıntısı"));
    card.appendChild(el("small", "", "Henüz kaydedilmedi. Onaylarsan uygulamaya işlenir."));
    const actions = el("div", "mt-asistan-pending-actions");
    const approve = button(
      ["leave_delete", "shift_delete", "income_expense_delete"].includes(pending.type)
        ? "Onayla ve kaldır"
        : "Onayla ve kaydet",
      "mt-btn mt-btn-primary mt-asistan-small-btn"
    );
    const cancel = button("İptal", "mt-btn mt-btn-secondary mt-asistan-small-btn");
    const error = el("p", "mt-asistan-error");
    actions.append(approve, cancel);
    card.append(actions, error);

    async function resolve(confirm) {
      approve.disabled = true;
      cancel.disabled = true;
      error.textContent = "";
      try {
        const response = await fetch(FUNCTIONS_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_KEY,
            Authorization: "Bearer " + accessToken()
          },
          body: JSON.stringify({
            action: confirm ? "confirm" : "cancel",
            pendingId: pending.id
          })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error || "İşlem tamamlanamadı.");
        pending._resolved = true;
        const original = messages.find((m) => m.pendingAction === pending);
        if (original) original.pendingAction = null;
        saveHistory();
        card.remove();
        pushMessage({
          role: "assistant",
          content: String(data.answer || (confirm ? "İşlem tamamlandı." : "İşlem iptal edildi."))
        });
        if (confirm) {
          window.dispatchEvent(new Event("mesai:shifts-updated"));
          window.dispatchEvent(new Event("mesai:leaves-updated"));
        }
      } catch (err) {
        error.textContent = err && err.message ? err.message : "İşlem sırasında hata oluştu.";
        approve.disabled = false;
        cancel.disabled = false;
      }
    }
    approve.addEventListener("click", () => resolve(true));
    cancel.addEventListener("click", () => resolve(false));
    container.appendChild(card);
  }

  function messageNode(message) {
    const wrap = el("div", "mt-asistan-msg-wrap " + (message.role === "user" ? "is-user" : "is-bot"));
    const bubble = el(
      "div",
      "mt-asistan-msg " + (message.role === "user" ? "is-user" : "is-bot"),
      message.content
    );
    wrap.appendChild(bubble);
    if (message.role === "assistant" && message.pendingAction && !message.pendingAction._resolved) {
      renderPendingCard(message.pendingAction, wrap);
    }
    return wrap;
  }

  function renderMessages() {
    if (!chatEl) return;
    chatEl.replaceChildren();
    if (!messages.length) {
      const welcome = el("div", "mt-asistan-msg-wrap is-bot");
      welcome.appendChild(
        el(
          "div",
          "mt-asistan-msg is-bot",
          "Merhaba! Vardiya, izin, fazla mesai ve kazanç sorularını sorabilirsin. Kayıt ekleme, değiştirme veya silme isteklerinde önce onayını isterim. Aşağıdaki kısa sorulardan birini seçebilir veya kendi sorunu yazabilirsin."
        )
      );
      chatEl.appendChild(welcome);
    } else {
      messages.forEach((message) => chatEl.appendChild(messageNode(message)));
    }
    scrollChat();
  }

  function typingNode() {
    const wrap = el("div", "mt-asistan-msg-wrap is-bot mt-asistan-typing-wrap");
    const bubble = el("div", "mt-asistan-msg is-bot mt-asistan-typing");
    bubble.appendChild(el("span", "mt-asistan-dot"));
    bubble.appendChild(el("span", "mt-asistan-dot"));
    bubble.appendChild(el("span", "mt-asistan-dot"));
    bubble.appendChild(el("span", "mt-asistan-typing-text", "Yanıt hazırlanıyor…"));
    wrap.appendChild(bubble);
    return wrap;
  }

  function setBusy(next) {
    busy = next;
    if (inputEl) inputEl.disabled = next;
    if (sendEl) {
      sendEl.disabled = next;
      sendEl.textContent = next ? "Bekliyor…" : "Gönder";
    }
    if (suggestionsEl) {
      suggestionsEl.querySelectorAll("button").forEach((b) => {
        b.disabled = next;
      });
    }
  }

  function pushMessage(message) {
    messages.push(message);
    saveHistory();
    if (!chatEl) return;
    if (!messages.slice(0, -1).length) {
      chatEl.replaceChildren();
    }
    chatEl.appendChild(messageNode(message));
    scrollChat();
  }

  async function sendQuestion(raw) {
    if (busy) return;
    const question = String(raw || "").trim();
    if (!question) return;
    if (!accessToken()) {
      pushMessage({
        role: "assistant",
        content: "Oturum doğrulanamadı. Lütfen uygulamaya yeniden giriş yap."
      });
      return;
    }
    if (inputEl) inputEl.value = "";
    pushMessage({ role: "user", content: question });
    setBusy(true);
    const typing = typingNode();
    chatEl.appendChild(typing);
    scrollChat();

    const localQuestion = localCommandFor(question);
    if (localQuestion) {
      let answer = "";
      try {
        answer = await localFallback(localQuestion);
      } catch (_) {
        answer = "";
      }
      typing.remove();
      pushMessage({
        role: "assistant",
        content:
          answer ||
          "Bu soruyu şu anda yerel hesaplama motoruyla yanıtlayamadım. Lütfen biraz sonra tekrar dene."
      });
      setBusy(false);
      if (inputEl) inputEl.focus();
      return;
    }

    const payloadMessages = messages
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({ role: m.role, content: m.content }))
      .slice(-8);

    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 30000);
      let response;
      try {
        response = await fetch(FUNCTIONS_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            apikey: SUPABASE_KEY,
            Authorization: "Bearer " + accessToken()
          },
          signal: controller.signal,
          body: JSON.stringify({ messages: payloadMessages })
        });
      } finally {
        window.clearTimeout(timer);
      }
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error || "Asistan şu anda yanıt veremedi.");
      }
      const answer = String(data.answer || "").trim();
      if (!answer) throw new Error("Asistan boş yanıt döndürdü.");
      typing.remove();
      pushMessage({
        role: "assistant",
        content: answer,
        pendingAction:
          data.pendingAction && data.pendingAction.id ? data.pendingAction : null
      });
    } catch (err) {
      typing.remove();
      const reason =
        err && err.name === "AbortError"
          ? "Asistan sunucusu 30 saniye içinde yanıt vermedi."
          : "Asistan sunucusuna ulaşılamadı: " +
            (err && err.message ? err.message : "bağlantı hatası.");
      let fallback = "";
      try {
        fallback = await localFallback(question);
      } catch (_) {
        fallback = "";
      }
      if (fallback) {
        pushMessage({
          role: "assistant",
          content:
            reason +
            " Yedek hesaplama motoruyla yanıtladım:\n\n" +
            fallback
        });
      } else {
        pushMessage({
          role: "assistant",
          content:
            reason +
            " Yedek motor bu soruyu yanıtlayamadı. Lütfen biraz sonra tekrar dene."
        });
      }
    } finally {
      setBusy(false);
      if (inputEl) inputEl.focus();
    }
  }

  function clearHistory() {
    if (!window.confirm("Bu tarayıcıdaki asistan sohbeti silinsin mi?")) return;
    messages = [];
    try {
      localStorage.removeItem(historyKey());
    } catch (_) {}
    renderMessages();
    if (inputEl) inputEl.focus();
  }

  function buildRoot(extra) {
    root = el("section", "mt-asistan");
    root.id = "mt-assistant-dashboard";
    root.dataset.panel = "asistan";

    const head = el("section", "mt-card mt-asistan-card mt-asistan-head");
    const headText = el("div", "mt-asistan-head-text");
    headText.appendChild(el("p", "mt-card-eyebrow", "ASİSTAN"));
    headText.appendChild(el("h2", "", "Mesai Takip Asistanı"));
    headText.appendChild(
      el(
        "p",
        "mt-card-text",
        "Vardiya, izin, fazla mesai ve kazanç sorularını sor. Yanıtlar mevcut hesaplardan gelir; kayıt değişikliği onayın olmadan uygulanmaz."
      )
    );
    const headActions = el("div", "mt-asistan-head-actions");
    const clear = button("Sohbeti temizle", "mt-btn mt-btn-secondary");
    clear.addEventListener("click", clearHistory);
    headActions.appendChild(clear);
    head.append(headText, headActions);

    const chatCard = el("section", "mt-card mt-asistan-card mt-asistan-chat-card");
    chatEl = el("div", "mt-asistan-messages");
    chatEl.id = "mt-asistan-messages";
    chatEl.setAttribute("role", "log");
    chatEl.setAttribute("aria-live", "polite");
    chatEl.setAttribute("aria-label", "Asistan sohbeti");

    suggestionsEl = el("div", "mt-asistan-suggestions");
    suggestionsEl.id = "mt-asistan-suggestions";
    suggestionsEl.setAttribute("aria-label", "Hazır sorular");
    SUGGESTIONS.forEach((text) => {
      const b = button(text, "mt-asistan-suggestion");
      b.addEventListener("click", () => sendQuestion(text));
      suggestionsEl.appendChild(b);
    });

    const form = el("form", "mt-asistan-form");
    form.id = "mt-asistan-form";
    form.noValidate = true;
    inputEl = el("input", "mt-asistan-input");
    inputEl.id = "mt-asistan-input";
    inputEl.type = "text";
    inputEl.maxLength = 800;
    inputEl.autocomplete = "off";
    inputEl.placeholder = "Sorunu yaz…";
    inputEl.setAttribute("aria-label", "Asistana sorunuzu yazın");
    sendEl = button("Gönder", "mt-btn mt-btn-primary mt-asistan-send");
    sendEl.type = "submit";
    sendEl.id = "mt-asistan-send";
    form.append(inputEl, sendEl);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      sendQuestion(inputEl.value);
    });

    const note = el(
      "p",
      "mt-asistan-note",
      "Sohbet son mesajlarınla birlikte bu tarayıcıda saklanır. Dört hazır soru asistan sunucusuna gönderilmeden bu cihazda hesaplanır. Diğer sorularda sunucuya ulaşılamazsa kısa sorular yedek hesaplama motoruyla yanıtlanır."
    );
    chatCard.append(chatEl, suggestionsEl, form, note);
    root.append(head, chatCard);
    extra.appendChild(root);
    document.body.classList.add("mt-asistan-dashboard-on");
    renderMessages();
    if (user && dataRequestedFor !== user.id) loadLocalData();
  }

  function ensureMounted() {
    const extra = document.getElementById("mt-shell-extra");
    if (!user || !extra) {
      if (root && !root.isConnected) root = null;
      return false;
    }
    if (!root || !root.isConnected || root.parentElement !== extra) {
      root = null;
      chatEl = null;
      suggestionsEl = null;
      inputEl = null;
      sendEl = null;
      buildRoot(extra);
    }
    root.hidden = document.body.dataset.mtView !== "asistan";
    return true;
  }

  function setUser(nextUser) {
    if (!nextUser) {
      user = null;
      messages = [];
      dataState = "idle";
      dataRequestedFor = null;
      records = [];
      leaves = [];
      holidays = [];
      loadToken++;
      if (root) {
        root.remove();
        root = null;
        chatEl = null;
        suggestionsEl = null;
        inputEl = null;
        sendEl = null;
      }
      document.body.classList.remove("mt-asistan-dashboard-on");
      return;
    }
    const changed = !user || user.id !== nextUser.id;
    user = nextUser;
    if (changed) {
      dataState = "idle";
      dataRequestedFor = null;
      records = [];
      leaves = [];
      holidays = [];
      settings = defaultSettings();
      loadHistory();
      if (chatEl) renderMessages();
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

  function refreshLocalData() {
    if (!user) return;
    dataRequestedFor = null;
    loadLocalData();
  }

  window.addEventListener("mesai:shifts-updated", refreshLocalData);
  window.addEventListener("mesai:leaves-updated", refreshLocalData);

  try {
    new MutationObserver(scheduleMount).observe(document.body, {
      childList: true,
      subtree: true
    });
    new MutationObserver(() => {
      if (!root) return;
      const isView = document.body.dataset.mtView === "asistan";
      root.hidden = !isView;
      if (user && isView) ensureMounted();
    }).observe(document.body, { attributes: true, attributeFilter: ["data-mt-view"] });
  } catch (_) {}

  ensureMounted();
})();
