(() => {
  "use strict";
  if (window.__mesaiShiftLoaded) return;
  window.__mesaiShiftLoaded = true;
  if (!window.supabase?.createClient) return;

  const db = window.supabase.createClient(
    "https://dtimfuvwzfuidyggnuxu.supabase.co",
    "sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide"
  );
  const MS_DAY = 86400000;
  const LEAVE_TYPES = {
    annual: "Yıllık izin",
    excuse: "Mazeret izni",
    sick: "Raporlu",
    unpaid: "Ücretsiz izin",
    other: "Normal izin / Diğer izin"
  };

  let user = null;
  let state = "idle";
  let errorMsg = "";
  let records = [];
  let leaves = [];
  let holidays = [];
  let byDate = new Map();
  let settings = defaultSettings();
  let tab = "takvim";
  let viewMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1, 12);
  let modal = null;
  let notice = null;
  let noticeTimer = null;
  let root = null;
  let bodyEl = null;
  let tabsEl = null;
  let modalRoot = null;
  let requestedFor = null;
  let loadToken = 0;
  let mountTimer = null;
  let editingLeave = null;

  function defaultSettings() {
    return {
      payrollStartDay: 10,
      monthlyTargetHours: 180,
      defaultWorkHours: 11,
      scheduleModel: "2day_2night_2off",
      schedulePattern: [
        { type: "day", days: 1 },
        { type: "night", days: 2 },
        { type: "off", days: 2 },
        { type: "day", days: 1 }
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

  function todayStr() {
    return iso(new Date());
  }

  function trDate(value) {
    const d = parseDate(value);
    return d ? d.toLocaleDateString("tr-TR") : String(value || "—");
  }

  function longDate(value) {
    const d = parseDate(value);
    if (!d) return String(value || "—");
    return d.toLocaleDateString("tr-TR", {
      weekday: "short",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function monthLabel(d) {
    return d.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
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

  function typeClass(raw) {
    return raw === "night" ? "is-night" : raw === "off" ? "is-off" : "is-day";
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

  function timeToMinutes(value) {
    const match = String(value || "").match(/^(\d{1,2}):(\d{2})/);
    if (!match) return null;
    const h = Number(match[1]);
    const m = Number(match[2]);
    if (!Number.isFinite(h) || !Number.isFinite(m) || h < 0 || h > 23 || m < 0 || m > 59) {
      return null;
    }
    return h * 60 + m;
  }

  function minutesToTime(total) {
    const wrapped = ((Math.round(total) % 1440) + 1440) % 1440;
    return String(Math.floor(wrapped / 60)).padStart(2, "0") + ":" + String(wrapped % 60).padStart(2, "0");
  }

  function spanHours(start, end) {
    const a = timeToMinutes(start);
    const b = timeToMinutes(end);
    if (a === null || b === null) return null;
    let diff = b - a;
    if (diff <= 0) diff += 1440;
    return Math.round((diff / 60) * 100) / 100;
  }

  function timeRangeLabel(rec) {
    if (!rec || rec.shiftRaw === "off") return "";
    if (!rec.startTime || !rec.endTime) return "";
    return rec.startTime + " - " + rec.endTime;
  }

  function recordSubtitle(rec, includeNote) {
    const range = timeRangeLabel(rec);
    let text = shiftLabel(rec.shiftRaw);
    if (range) text += " · " + range;
    if (rec.shiftRaw !== "off") text += " · " + hours(rec.workHours);
    if (includeNote && rec.note) text += " · " + rec.note;
    return text;
  }

  function isMissingShiftTimeColumn(error) {
    if (!error) return false;
    const code = String(error.code || "");
    const text = [error.message, error.details, error.hint].filter(Boolean).join(" ").toLowerCase();
    const columnMentioned = ["start_time", "end_time", "crosses_midnight"].some((name) => text.includes(name));
    if (!columnMentioned) return false;
    return code === "42703" || code === "PGRST204" || text.includes("does not exist") || text.includes("schema cache");
  }

  function endFromDuration(start, duration) {
    const a = timeToMinutes(start);
    if (a === null || !Number.isFinite(duration) || duration <= 0 || duration > 24) return "";
    return minutesToTime(a + duration * 60);
  }

  function formatDuration(value) {
    if (!Number.isFinite(value)) return "";
    return String(Math.round(value * 100) / 100);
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
    const workHours =
      row.work_duration_hours === null || row.work_duration_hours === undefined
        ? shiftRaw === "off"
          ? 0
          : settings.defaultWorkHours
        : num(row.work_duration_hours, settings.defaultWorkHours);
    const startTime = normalizeTime(row.start_time, "");
    const endTime = normalizeTime(row.end_time, "");
    const startMin = timeToMinutes(startTime);
    const endMin = timeToMinutes(endTime);
    return {
      date: String(row.work_date || "").slice(0, 10),
      shiftRaw,
      workHours,
      startTime,
      endTime,
      crossesMidnight:
        row.crosses_midnight === true || (startMin !== null && endMin !== null && endMin < startMin),
      extraHours: num(row.extra_shift_hours, 0),
      extraShiftRaw:
        row.extra_shift_type === "day" ? "day" : row.extra_shift_type === "night" ? "night" : null,
      attended: !!row.attended,
      mealAllowance: num(row.meal_allowance, 0),
      note: row.note ? String(row.note) : ""
    };
  }

  function holidayAt(dateStr) {
    return (
      holidays.find((row) => String(row.holiday_date || "").slice(0, 10) === dateStr) || null
    );
  }

  function isArifeRow(row) {
    if (!row) return false;
    const title = String(row.title || "").toLocaleLowerCase("tr-TR");
    const deduction = num(row.deduction_hours, 0);
    return title.includes("arife") || (deduction > 0 && deduction < 7.5);
  }

  function holidayTitle(row) {
    if (!row) return "";
    const isArife = isArifeRow(row);
    const base = isArife ? "Arife günü" : "Resmî tatil";
    return row.title ? base + " · " + row.title : base;
  }

  function leaveAt(dateStr) {
    return (
      leaves.find(
        (item) =>
          String(item.start_date || "").slice(0, 10) <= dateStr &&
          dateStr <= String(item.end_date || "").slice(0, 10)
      ) || null
    );
  }

  function defaultShiftTimes(type) {
    if (type === "night") {
      return { start: settings.nightShiftStart, end: settings.nightShiftEnd };
    }
    return { start: settings.dayShiftStart, end: settings.dayShiftEnd };
  }

  function periodEffect() {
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

  function renderTabs() {
    if (!tabsEl) return;
    tabsEl.querySelectorAll("[data-shift-tab]").forEach((b) => {
      const active = b.dataset.shiftTab === tab;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
  }

  function noticeEl() {
    const p = el("p", "mt-shift-notice" + (notice && notice.isError ? " is-error" : ""), notice ? notice.text : "");
    p.setAttribute("role", "status");
    return p;
  }

  function emptyBox(text, actionLabel, action) {
    const box = el("div", "mt-shift-empty");
    box.appendChild(el("p", "", text));
    if (actionLabel && action) {
      const b = button(actionLabel, "mt-btn mt-btn-primary");
      b.addEventListener("click", action);
      box.appendChild(b);
    }
    return box;
  }

  function messageCard(title, text, retry) {
    const card = el("section", "mt-card mt-shift-card");
    card.appendChild(el("h3", "", title));
    card.appendChild(el("p", "mt-shift-note", text));
    if (retry) {
      const b = button("Tekrar dene", "mt-btn mt-btn-primary");
      b.addEventListener("click", () => refreshData());
      card.appendChild(b);
    }
    return card;
  }

  function renderAll() {
    if (!root) return;
    renderTabs();
    if (state === "loading" || state === "idle") {
      bodyEl.replaceChildren(messageCard("Vardiya verileri yükleniyor…", ""));
      return;
    }
    if (state === "error") {
      bodyEl.replaceChildren(
        messageCard(
          "Vardiya verileri yüklenemedi",
          errorMsg || "Vardiya verileri yüklenemedi.",
          true
        )
      );
      return;
    }
    renderBody();
  }

  function renderBody() {
    if (!bodyEl) return;
    if (tab === "kayitlar") renderRecordsTab();
    else if (tab === "izinler") renderLeavesTab();
    else renderCalendarTab();
  }

  function calendarCellInfo(dateStr, dateObj) {
    const rec = byDate.get(dateStr) || null;
    const hol = holidayAt(dateStr);
    const leave = leaveAt(dateStr);
    const weekday = dateObj.getDay();
    const weekend = weekday === 0 || weekday === 6;
    const planned = !rec && !hol && !leave && window.MesaiScheduleEngine
      ? window.MesaiScheduleEngine.resolveShiftForDate(settings, dateStr)
      : null;
    let cls = "mt-shift-day";
    if (hol) cls += " is-holiday";
    else if ((rec && rec.shiftRaw === "off") || leave) cls += " is-leave";
    else if (rec && rec.shiftRaw === "day") cls += " is-day";
    else if (rec && rec.shiftRaw === "night") cls += " is-night";
    else if (planned && planned.type === "day") cls += " is-planned-day";
    else if (planned && planned.type === "night") cls += " is-planned-night";
    else if (planned && planned.type === "off") cls += " is-planned-off";
    else if (weekend) cls += " is-weekend";
    else cls += " is-neutral";
    if (dateStr === todayStr()) cls += " is-today";

    let tag = "";
    let tagCls = "";
    if (rec) {
      tag = rec.shiftRaw === "day" ? "G" : rec.shiftRaw === "night" ? "N" : "İzin";
      tagCls = rec.shiftRaw === "off" ? "" : " is-" + rec.shiftRaw;
    } else if (leave) {
      tag = "İzin";
    } else if (hol) {
      tag = "Tatil";
    } else if (planned) {
      tag = planned.type === "day" ? "Plan G" : planned.type === "night" ? "Plan N" : "İzin";
      tagCls = planned.type === "off" ? " is-planned-off" : " is-planned";
    }
    return { rec, hol, leave, weekend, planned, cls, tag, tagCls };
  }

  function renderCalendarTab() {
    const frag = document.createDocumentFragment();
    if (notice) frag.appendChild(noticeEl());

    if (!records.length && !leaves.length) {
      const empty = el("section", "mt-card mt-shift-card mt-shift-empty-card");
      empty.appendChild(el("h3", "", "Henüz kayıt yok"));
      empty.appendChild(
        el(
          "p",
          "mt-shift-empty-note",
          "İlk vardiyanı eklemek için takvimden bir güne dokun veya aşağıdaki düğmeyi kullan."
        )
      );
      const add = button("Vardiya ekle", "mt-btn mt-btn-primary");
      add.addEventListener("click", () => openModal(todayStr(), null));
      empty.appendChild(add);
      frag.appendChild(empty);
    }

    const card = el("section", "mt-card mt-shift-card mt-shift-cal-card");
    const top = el("div", "mt-shift-cal-top");
    const prev = button("‹", "mt-shift-nav-btn");
    prev.setAttribute("aria-label", "Önceki ay");
    prev.addEventListener("click", () => {
      viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1, 12);
      renderAll();
    });
    const titleWrap = el("div", "mt-shift-cal-month");
    titleWrap.appendChild(el("p", "mt-card-eyebrow", "TAKVİM"));
    titleWrap.appendChild(el("h2", "", monthLabel(viewMonth)));
    const next = button("›", "mt-shift-nav-btn");
    next.setAttribute("aria-label", "Sonraki ay");
    next.addEventListener("click", () => {
      viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1, 12);
      renderAll();
    });
    top.append(prev, titleWrap, next);

    const tools = el("div", "mt-shift-cal-tools");
    const todayBtn = button("Bugün", "mt-btn mt-btn-secondary mt-shift-today-btn");
    todayBtn.addEventListener("click", () => {
      const now = new Date();
      viewMonth = new Date(now.getFullYear(), now.getMonth(), 1, 12);
      renderAll();
    });
    const addBtn = button("Vardiya ekle", "mt-btn mt-btn-primary");
    addBtn.addEventListener("click", () => openModal(todayStr(), null));
    tools.append(todayBtn, addBtn);
    card.append(top, tools);

    const weekdays = el("div", "mt-shift-weekdays");
    ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"].forEach((label) =>
      weekdays.appendChild(el("span", "", label))
    );
    card.appendChild(weekdays);

    const grid = el("div", "mt-shift-cal-grid");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", monthLabel(viewMonth) + " takvimi");
    const year = viewMonth.getFullYear();
    const month = viewMonth.getMonth();
    const offset = (new Date(year, month, 1, 12).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    for (let i = 0; i < offset; i++) {
      const blank = el("div", "mt-shift-day is-empty");
      blank.setAttribute("aria-hidden", "true");
      grid.appendChild(blank);
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const dateObj = new Date(year, month, day, 12);
      const key = iso(dateObj);
      const info = calendarCellInfo(key, dateObj);
      const btn = button("", info.cls);
      btn.setAttribute("aria-label", cellDescription(key, dateObj, info));
      btn.title = cellDescription(key, dateObj, info);
      btn.appendChild(el("span", "mt-shift-day-num", String(day)));
      if (info.tag) {
        btn.appendChild(el("span", "mt-shift-day-tag" + info.tagCls, info.tag));
      }
      const rangeLabel = timeRangeLabel(info.rec) || (info.planned && info.planned.type !== "off" ? info.planned.startTime + " - " + info.planned.endTime + (info.planned.crossesMidnight ? " (+1 gün)" : "") : "");
      if (rangeLabel) btn.appendChild(el("span", "mt-shift-day-time", rangeLabel));
      btn.addEventListener("click", () => openModal(key, info.rec));
      grid.appendChild(btn);
    }
    card.appendChild(grid);

    const legend = el("div", "mt-shift-legend");
    [
      ["is-day", "Gündüz"],
      ["is-night", "Gece"],
      ["is-planned-day", "Planlanan gündüz"],
      ["is-planned-night", "Planlanan gece"],
      ["is-weekend", "Hafta sonu"],
      ["is-leave", "İzin"],
      ["is-holiday", "Tatil"]
    ].forEach(([cls, label]) => {
      const span = el("span");
      span.appendChild(el("i", cls));
      span.appendChild(document.createTextNode(label));
      legend.appendChild(span);
    });
    card.appendChild(legend);
    card.appendChild(
      el(
        "p",
        "mt-shift-note",
        "Renkler gün türünü ve kayıtlı vardiyayı gösterir. Bir güne dokunarak vardiya ekleyebilir veya düzenleyebilirsin."
      )
    );
    frag.appendChild(card);
    frag.appendChild(renderFutureCard());
    bodyEl.replaceChildren(frag);
  }

  function cellDescription(dateStr, dateObj, info) {
    const parts = [longDate(dateStr)];
    if (info.hol) {
      parts.push(holidayTitle(info.hol));
    }
    if (info.leave) {
      parts.push("Planlı izin");
    }
    if (info.rec) {
      parts.push(recordSubtitle(info.rec, false));
    } else if (info.planned && info.planned.type !== "off") {
      parts.push("Planlanan " + shiftLabel(info.planned.type) + " vardiyası · " + info.planned.startTime + " – " + info.planned.endTime);
    } else if (info.planned && info.planned.type === "off") {
      parts.push("Planlanan izin günü");
    } else if (!info.hol && !info.leave) {
      parts.push(info.weekend ? "Hafta sonu" : "Kayıt yok");
    }
    return parts.join(", ");
  }

  function remainingDaysText(dateStr) {
    const target = parseDate(dateStr);
    const today = parseDate(todayStr());
    if (!target || !today) return "";
    const days = Math.round((target.getTime() - today.getTime()) / MS_DAY);
    if (days <= 0) return "Bugün";
    if (days === 1) return "Yarın";
    return days + " gün sonra";
  }

  function renderFutureCard() {
    const card = el("section", "mt-card mt-shift-card mt-shift-future-card");
    card.appendChild(el("p", "mt-card-eyebrow", "GELECEK VARDİYALAR"));
    card.appendChild(el("h3", "", "Bugünden Sonraki Kayıtlar"));
    const today = todayStr();
    const future = records
      .filter((r) => r.date > today)
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date));
    if (!future.length) {
      card.appendChild(
        el("div", "mt-shift-empty mt-shift-empty-plain", "Bugünden sonra planlanmış vardiya yok.")
      );
      return card;
    }
    const list = el("div", "mt-shift-list");
    future.forEach((rec) => {
      const row = el("div", "mt-shift-row");
      const main = el("div", "mt-shift-row-main");
      main.appendChild(el("strong", "", longDate(rec.date)));
      main.appendChild(
        el("span", "mt-shift-row-sub", recordSubtitle(rec, false))
      );
      const side = el("div", "mt-shift-row-side");
      side.appendChild(el("span", "mt-shift-pill " + typeClass(rec.shiftRaw), shiftLabel(rec.shiftRaw)));
      side.appendChild(el("b", "mt-shift-remaining", remainingDaysText(rec.date)));
      row.append(main, side);
      list.appendChild(row);
    });
    card.appendChild(list);
    return card;
  }

  function renderRecordsTab() {
    const frag = document.createDocumentFragment();
    if (notice) frag.appendChild(noticeEl());
    const card = el("section", "mt-card mt-shift-card mt-shift-list-card");
    const head = el("div", "mt-shift-list-head");
    const title = el("div", "mt-shift-list-title");
    title.appendChild(el("p", "mt-card-eyebrow", "MESAİ KAYITLARI"));
    title.appendChild(el("h3", "", "Kayıtlı Vardiyalar"));
    title.appendChild(
      el("p", "mt-shift-note", "Kayıtlı vardiyalarını düzenleyebilir veya silebilirsin.")
    );
    const add = button("Yeni kayıt", "mt-btn mt-btn-primary");
    add.addEventListener("click", () => openModal(todayStr(), null));
    head.append(title, add);
    card.appendChild(head);

    if (!records.length) {
      card.appendChild(
        emptyBox("Henüz mesai kaydı yok.", "İlk kaydı ekle", () => openModal(todayStr(), null))
      );
      frag.appendChild(card);
      bodyEl.replaceChildren(frag);
      return;
    }

    const list = el("div", "mt-shift-list");
    records
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .forEach((rec) => {
        const row = el("div", "mt-shift-row");
        const main = el("div", "mt-shift-row-main");
        main.appendChild(el("strong", "", longDate(rec.date)));
        main.appendChild(el("span", "mt-shift-row-sub", recordSubtitle(rec, true)));
        const side = el("div", "mt-shift-row-side mt-shift-row-actions");
        side.appendChild(el("span", "mt-shift-pill " + typeClass(rec.shiftRaw), shiftLabel(rec.shiftRaw)));
        const edit = button("Düzenle", "mt-btn mt-btn-secondary mt-shift-small-btn");
        edit.addEventListener("click", () => openModal(rec.date, rec));
        const del = button("Sil", "mt-btn mt-btn-danger mt-shift-small-btn");
        del.addEventListener("click", () => deleteRecord(rec.date));
        side.append(edit, del);
        row.append(main, side);
        list.appendChild(row);
      });
    card.appendChild(list);
    frag.appendChild(card);
    bodyEl.replaceChildren(frag);
  }

  function renderLeavesTab() {
    const frag = document.createDocumentFragment();
    if (notice) frag.appendChild(noticeEl());

    const card = el("section", "mt-card mt-shift-card mt-shift-leave-card");
    card.appendChild(el("p", "mt-card-eyebrow", "İZİN YÖNETİMİ"));
    card.appendChild(el("h3", "", "Planlı İzinler"));

    const effect = periodEffect();
    if (effect) {
      const m = effect.metrics;
      const summary = el("div", "mt-shift-leave-summary");
      summary.appendChild(
        statBox("Bu dönem", effect.period.label, "Maaş dönemi", "is-period")
      );
      summary.appendChild(
        statBox("Ücretli izin katkısı", hours(m.leaveHours), "Hedefe eklenen izin saati")
      );
      summary.appendChild(
        statBox(
          "Toplam saat (izin dahil)",
          hours(m.totalHours + m.leaveHours),
          "Çalışılan + ek + ücretli izin"
        )
      );
      card.appendChild(summary);
    }
    card.appendChild(
      el(
        "p",
        "mt-shift-note",
        "Kural: Yıllık izin mevcut yıllık izin hesabına göre; mazeret ve diğer ücretli izinler vardiya döngüsünde çalışma günü olan her gün için 7 saat 30 dakika hedefe eklenir. Ücretsiz izin ve dinlenme günleri hedefe eklenmez. İşe gidildi olarak işaretlenmiş günler ikinci kez sayılmaz."
      )
    );

    const form = el("form", "mt-shift-leave-form");
    form.noValidate = true;
    const grid = el("div", "mt-shift-form-grid");
    const startInput = dateField("Başlangıç tarihi", editingLeave?.start_date || todayStr());
    const endInput = dateField("Bitiş tarihi", editingLeave?.end_date || todayStr());
    const startLabel = el("label", "", "Başlangıç tarihi");
    startLabel.appendChild(startInput);
    const endLabel = el("label", "", "Bitiş tarihi");
    endLabel.appendChild(endInput);
    const typeLabel = el("label", "", "İzin türü");
    const typeSelect = el("select", "mt-shift-input");
    typeSelect.id = "mt-shift-leave-type";
    Object.entries(LEAVE_TYPES).forEach(([value, label]) => {
      const option = el("option", "", label);
      option.value = value;
      typeSelect.appendChild(option);
    });
    typeSelect.value = editingLeave?.leave_type || "annual";
    typeLabel.appendChild(typeSelect);
    const noteLabel = el("label", "", "Not (isteğe bağlı)");
    const noteInput = el("input", "mt-shift-input");
    noteInput.type = "text";
    noteInput.maxLength = 200;
    noteInput.placeholder = "İsteğe bağlı not";
    noteInput.value = editingLeave?.note || "";
    noteLabel.appendChild(noteInput);
    grid.append(startLabel, endLabel, typeLabel, noteLabel);
    form.appendChild(grid);
    const error = el("p", "mt-shift-error");
    error.setAttribute("role", "alert");
    form.appendChild(error);
    const save = button(editingLeave ? "Değişiklikleri kaydet" : "İzni kaydet", "mt-btn mt-btn-primary");
    save.type = "submit";
    form.appendChild(save);
    if (editingLeave) {
      const cancelEdit = button("Düzenlemeyi iptal et", "mt-btn mt-btn-secondary");
      cancelEdit.addEventListener("click", () => { editingLeave = null; renderAll(); });
      form.appendChild(cancelEdit);
    }
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      error.textContent = "";
      const start = startInput.value;
      const end = endInput.value;
      if (!start || !end || end < start) {
        error.textContent = "Başlangıç ve bitiş tarihlerini kontrol et.";
        return;
      }
      const leaveSummary = [
        editingLeave ? "İzin kaydı güncellenecek:" : "Yeni izin kaydı oluşturulacak:",
        "Başlangıç: " + trDate(start),
        "Bitiş: " + trDate(end),
        "Tür: " + leaveTypeLabel(typeSelect.value),
        noteInput.value.trim() ? "Not: " + noteInput.value.trim() : ""
      ].filter(Boolean).join("\n");
      if (!window.confirm(leaveSummary + "\n\nBu izin kaydını kaydetmek istiyor musun?")) return;
      save.disabled = true;
      save.textContent = "Kaydediliyor…";
      try {
        const payload = {
          start_date: start,
          end_date: end,
          leave_type: typeSelect.value,
          note: noteInput.value.trim() || null,
          updated_at: new Date().toISOString()
        };
        const result = editingLeave
          ? await db.from("planned_leaves").update(payload).eq("id", editingLeave.id).eq("user_id", user.id)
          : await db.from("planned_leaves").insert({ ...payload, user_id: user.id });
        if (result.error) throw result.error;
        editingLeave = null;
        await refreshData();
        window.dispatchEvent(new Event("mesai:leaves-updated"));
        setNotice("İzin kaydedildi.");
      } catch (err) {
        error.textContent = err && err.message ? err.message : "İzin kaydedilemedi.";
        save.disabled = false;
        save.textContent = editingLeave ? "Değişiklikleri kaydet" : "İzni kaydet";
      }
    });
    card.appendChild(itemTitle("Yeni izin ekle"));
    card.appendChild(form);
    frag.appendChild(card);

    const listCard = el("section", "mt-card mt-shift-card mt-shift-list-card");
    listCard.appendChild(el("p", "mt-card-eyebrow", "İZİN KAYITLARIM"));
    listCard.appendChild(el("h3", "", "Planlanmış İzinler"));
    if (!leaves.length) {
      listCard.appendChild(
        el("div", "mt-shift-empty mt-shift-empty-plain", "Henüz planlanmış izin yok.")
      );
    } else {
      const list = el("div", "mt-shift-list");
      leaves
        .slice()
        .sort((a, b) => String(b.start_date).localeCompare(String(a.start_date)))
        .forEach((item) => {
          const row = el("div", "mt-shift-row");
          const main = el("div", "mt-shift-row-main");
          main.appendChild(el("strong", "", trDate(item.start_date) + " – " + trDate(item.end_date)));
          main.appendChild(
            el(
              "span",
              "mt-shift-row-sub",
              leaveTypeLabel(item.leave_type) + (item.note ? " · " + item.note : "")
            )
          );
          const side = el("div", "mt-shift-row-side mt-shift-row-actions");
          side.appendChild(
            el("span", "mt-shift-pill is-off", leaveTypeLabel(item.leave_type))
          );
          const edit = button("Düzenle", "mt-btn mt-btn-secondary mt-shift-small-btn");
          edit.addEventListener("click", () => { editingLeave = item; renderAll(); });
          const del = button("Sil", "mt-btn mt-btn-danger mt-shift-small-btn");
          del.addEventListener("click", () => deleteLeave(item));
          side.append(edit, del);
          row.append(main, side);
          list.appendChild(row);
        });
      listCard.appendChild(list);
    }
    listCard.appendChild(
      el(
        "p",
        "mt-shift-note",
        "Yıllık, mazeret ve diğer ücretli izinler hedef hesabına eklenir. Mazeret ve diğer izinlerde vardiya döngüsündeki çalışma günleri 7 saat 30 dakika sayılır. Ücretsiz izin hedefe eklenmez."
      )
    );
    frag.appendChild(listCard);
    bodyEl.replaceChildren(frag);
  }

  function dateField(labelText, value) {
    const input = el("input", "mt-shift-input");
    input.type = "date";
    input.value = value;
    return input;
  }

  function statBox(label, value, note, extraCls) {
    const box = el("div", "mt-shift-leave-stat" + (extraCls ? " " + extraCls : ""));
    box.appendChild(el("small", "", label));
    box.appendChild(el("b", "", value));
    if (note) box.appendChild(el("span", "", note));
    return box;
  }

  function itemTitle(text) {
    return el("h4", "mt-shift-form-title", text);
  }

  function openModal(dateStr, record) {
    notice = null;
    if (noticeTimer) {
      clearTimeout(noticeTimer);
      noticeTimer = null;
    }
    if (record) {
      modal = {
        mode: "edit",
        originalDate: record.date,
        date: record.date,
        type: record.shiftRaw,
        start: record.shiftRaw === "off" ? "" : record.startTime || "",
        end: record.shiftRaw === "off" ? "" : record.endTime || "",
        duration: record.shiftRaw === "off" ? 0 : record.workHours,
        durationManual: false,
        extraHours: record.extraHours || 0,
        extraShiftRaw: record.extraShiftRaw || "day",
        mealAllowance: record.mealAllowance || 0,
        note: record.note || ""
      };
    } else {
      const date = dateStr || todayStr();
      const existing = byDate.get(date);
      if (existing) { openModal(date, existing); return; }
      const times = defaultShiftTimes("day");
      modal = {
        mode: "new",
        originalDate: null,
        date,
        type: "day",
        start: times.start,
        end: times.end,
        duration: settings.defaultWorkHours,
        durationManual: false,
        extraHours: 0,
        extraShiftRaw: "day",
        mealAllowance: 0,
        note: ""
      };
    }
    renderModal();
    const dateInput = modalRoot.querySelector("#mt-shift-m-date");
    if (dateInput) dateInput.focus();
  }

  function openRequestedShiftModal(detail, attempt) {
    if (!modalRoot) {
      if ((attempt || 0) < 12) window.setTimeout(() => openRequestedShiftModal(detail, (attempt || 0) + 1), 100);
      return;
    }
    openModal(detail && detail.date ? detail.date : todayStr(), null);
    if (detail && detail.focus) {
      window.setTimeout(() => modalRoot?.querySelector("#" + detail.focus)?.focus(), 40);
    }
  }

  window.addEventListener("mesai:open-shift-modal", (event) => {
    openRequestedShiftModal(event.detail || {}, 0);
  });

  function closeModal() {
    modal = null;
    if (modalRoot) modalRoot.replaceChildren();
  }

  function renderModal() {
    if (!modalRoot) return;
    modalRoot.replaceChildren();
    if (!modal) return;

    const backdrop = el("div", "mt-shift-modal-backdrop");
    const panel = el("div", "mt-shift-modal");
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "mt-shift-modal-title");

    const head = el("div", "mt-shift-modal-head");
    const heading = el("div", "mt-shift-modal-heading");
    heading.appendChild(
      el("p", "mt-card-eyebrow", modal.mode === "edit" ? "KAYDI DÜZENLE" : "YENİ KAYIT")
    );
    const title = el(
      "h3",
      "",
      modal.mode === "edit" ? "Vardiyayı düzenle" : "Vardiya ekle"
    );
    title.id = "mt-shift-modal-title";
    heading.appendChild(title);
    const closeBtn = button("×", "mt-shift-icon-btn");
    closeBtn.setAttribute("aria-label", "Formu kapat");
    closeBtn.addEventListener("click", closeModal);
    head.append(heading, closeBtn);
    panel.appendChild(head);

    const form = el("form", "mt-shift-form");
    form.noValidate = true;

    const dateLabel = el("label", "", "Tarih");
    const dateInput = el("input", "mt-shift-input");
    dateInput.type = "date";
    dateInput.id = "mt-shift-m-date";
    dateInput.value = modal.date;
    dateLabel.appendChild(dateInput);

    const typeLabel = el("div", "mt-shift-field-label", "Vardiya tipi");
    const typeGroup = el("div", "mt-shift-type-group");
    typeGroup.id = "mt-shift-m-type-group";
    typeGroup.tabIndex = -1;
    typeGroup.setAttribute("role", "group");
    typeGroup.setAttribute("aria-label", "Vardiya tipi");
    const typeButtons = {};
    [
      ["day", "Gündüz"],
      ["night", "Gece"],
      ["off", "İzin"]
    ].forEach(([value, label]) => {
      const b = button(label, "mt-shift-type-btn");
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => {
        if (!modal || modal.type === value) return;
        modal.type = value;
        if (value === "off") {
          modal.duration = 0;
        } else {
          const times = defaultShiftTimes(value);
          modal.start = times.start;
          modal.end = times.end;
          modal.duration = settings.defaultWorkHours;
        }
        modal.durationManual = false;
        syncTypeUi();
        updateModalInfo();
      });
      typeButtons[value] = b;
      typeGroup.appendChild(b);
    });

    const timeGrid = el("div", "mt-shift-form-grid mt-shift-time-grid");
    const startLabel = el("label", "", "Başlangıç saati (isteğe bağlı)");
    const startInput = el("input", "mt-shift-input");
    startInput.type = "time";
    startInput.id = "mt-shift-m-start";
    startInput.value = modal.start;
    startLabel.appendChild(startInput);
    const endLabel = el("label", "", "Bitiş saati (isteğe bağlı)");
    const endInput = el("input", "mt-shift-input");
    endInput.type = "time";
    endInput.id = "mt-shift-m-end";
    endInput.value = modal.end;
    endLabel.appendChild(endInput);
    timeGrid.append(startLabel, endLabel);

    const durationLabel = el("label", "", "Süre (saat)");
    const durationInput = el("input", "mt-shift-input");
    durationInput.type = "number";
    durationInput.min = "0";
    durationInput.max = "24";
    durationInput.step = "0.5";
    durationInput.inputMode = "decimal";
    durationInput.id = "mt-shift-m-duration";
    durationInput.value = formatDuration(modal.duration || 0);
    durationLabel.appendChild(durationInput);
    const durationHelp = el(
      "p",
      "mt-shift-help",
      "Saat aralığı girersen süre otomatik hesaplanır; süreyi elle de değiştirebilirsin. Saatleri boş bırakırsan yalnızca süre kaydedilir."
    );

    const holidayBox = el("div", "mt-shift-modal-info");
    const conflictBox = el("div", "mt-shift-modal-info");
    const errorBox = el("p", "mt-shift-error");
    errorBox.id = "mt-shift-modal-error";
    errorBox.setAttribute("role", "alert");

    const noteLabel = el("label", "", "Not (isteğe bağlı)");
    const noteInput = el("input", "mt-shift-input");
    noteInput.type = "text";
    noteInput.maxLength = 200;
    noteInput.placeholder = "İsteğe bağlı not";
    noteInput.value = modal.note;
    noteLabel.appendChild(noteInput);

    const extraGrid = el("div", "mt-shift-form-grid mt-shift-time-grid");
    const extraHoursLabel = el("label", "", "Ek vardiya saati (isteğe bağlı)");
    const extraHoursInput = el("input", "mt-shift-input");
    extraHoursInput.type = "number";
    extraHoursInput.min = "0";
    extraHoursInput.max = "24";
    extraHoursInput.step = "0.5";
    extraHoursInput.value = formatDuration(modal.extraHours || 0);
    extraHoursInput.id = "mt-shift-m-extra-hours";
    extraHoursLabel.appendChild(extraHoursInput);
    const extraTypeLabel = el("label", "", "Ek vardiya türü");
    const extraTypeInput = el("select", "mt-shift-input");
    [["day","Gündüz"],["night","Gece"]].forEach(([value,label])=>{const option=el("option","",label);option.value=value;extraTypeInput.appendChild(option)});
    extraTypeInput.value = modal.extraShiftRaw || "day";
    extraTypeLabel.appendChild(extraTypeInput);
    extraGrid.append(extraHoursLabel,extraTypeLabel);

    const mealLabel = el("label", "", "Yemek hakedişi (TL, isteğe bağlı)");
    const mealInput = el("input", "mt-shift-input");
    mealInput.type = "number";
    mealInput.min = "0";
    mealInput.step = "0.01";
    mealInput.id = "mt-shift-m-meal";
    mealInput.value = String(modal.mealAllowance || 0);
    mealLabel.appendChild(mealInput);

    const actions = el("div", "mt-shift-form-actions");
    const save = button(modal.mode === "edit" ? "Değişiklikleri kaydet" : "Vardiyayı kaydet", "mt-btn mt-btn-primary");
    save.type = "submit";
    actions.appendChild(save);
    const cancel = button("Vazgeç", "mt-btn mt-btn-secondary");
    cancel.addEventListener("click", closeModal);
    actions.appendChild(cancel);
    if (modal.mode === "edit" && modal.originalDate && byDate.has(modal.originalDate)) {
      const del = button("Kaydı sil", "mt-btn mt-btn-danger");
      del.addEventListener("click", deleteFromModal);
      actions.appendChild(del);
    }

    form.append(
      dateLabel,
      typeLabel,
      typeGroup,
      timeGrid,
      durationLabel,
      durationHelp,
      holidayBox,
      conflictBox,
      noteLabel,
      extraGrid,
      mealLabel,
      errorBox,
      actions
    );
    panel.appendChild(form);
    backdrop.appendChild(panel);
    modalRoot.appendChild(backdrop);

    function syncTypeUi() {
      Object.entries(typeButtons).forEach(([value, b]) => {
        const active = modal.type === value;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      const off = modal.type === "off";
      startInput.disabled = off;
      endInput.disabled = off;
      durationInput.disabled = off;
      if (!off) {
        startInput.value = modal.start;
        endInput.value = modal.end;
        durationInput.value = formatDuration(modal.duration || 0);
      } else {
        durationInput.value = "0";
      }
      durationHelp.textContent = off
        ? "İzin gününde çalışma süresi 0 saat olarak kaydedilir."
        : "Saat aralığı girersen süre otomatik hesaplanır; süreyi elle de değiştirebilirsin. Saatleri boş bırakırsan yalnızca süre kaydedilir.";
    }

    function updateModalInfo() {
      holidayBox.replaceChildren();
      conflictBox.replaceChildren();
      if (!modal || !modal.date) return;
      const hol = holidayAt(modal.date);
      if (hol) {
        const arife = isArifeRow(hol);
        const box = el("div", "mt-shift-info " + (arife ? "is-arife" : "is-holiday"));
        box.appendChild(el("strong", "", arife ? "Arife günü" : "Resmî tatil"));
        box.appendChild(
          el(
            "span",
            "",
            (hol.title ? hol.title + " · " : "") +
              "Hedef kesintisi " +
              hours(num(hol.deduction_hours, 0)) +
              ". Mevcut tatil motoru kullanılır; kural değişmez."
          )
        );
        holidayBox.appendChild(box);
      }
      const existing = byDate.get(modal.date);
      if (existing) {
        const info = recordSubtitle(existing, false);
        if (modal.mode === "edit" && modal.originalDate === modal.date) {
          const box = el("div", "mt-shift-info is-neutral");
          box.appendChild(el("strong", "", "Bu günde kayıt var"));
          box.appendChild(el("span", "", "Düzenleme modundasın: " + info));
          conflictBox.appendChild(box);
        } else if (modal.mode === "edit") {
          const box = el("div", "mt-shift-info is-warning");
          box.appendChild(el("strong", "", "Seçtiğin tarihte kayıt var"));
          box.appendChild(
            el(
              "span",
              "",
              info +
                ". Kaydedersen bu kayıt güncellenir ve eski tarihteki kayıt yeni tarihe taşınır."
            )
          );
          conflictBox.appendChild(box);
        } else {
          const box = el("div", "mt-shift-info is-warning");
          box.appendChild(el("strong", "", "Bu günde zaten kayıt var"));
          box.appendChild(
            el(
              "span",
              "",
              info +
                ". Aynı güne ikinci kayıt eklenmez; kaydedersen bu kaydın üzerine yazılır."
            )
          );
          conflictBox.appendChild(box);
        }
      }
      if (modal.mode === "edit" && modal.originalDate && modal.originalDate !== modal.date) {
        const box = el("div", "mt-shift-info is-info");
        box.appendChild(el("strong", "", "Tarih değişiyor"));
        box.appendChild(
          el(
            "span",
            "",
            "Kayıt " + trDate(modal.originalDate) + " tarihinden " + trDate(modal.date) + " tarihine taşınacak."
          )
        );
        conflictBox.appendChild(box);
      }
      const leave = leaveAt(modal.date);
      if (leave) {
        const box = el("div", "mt-shift-info is-info");
        box.appendChild(el("strong", "", "Planlı izin kapsamında"));
        box.appendChild(
          el(
            "span",
            "",
            trDate(leave.start_date) +
              " – " +
              trDate(leave.end_date) +
              " (" +
              leaveTypeLabel(leave.leave_type) +
              "). Vardiya kaydı yine de eklenebilir."
          )
        );
        conflictBox.appendChild(box);
      }
    }

    dateInput.addEventListener("change", () => {
      if (!modal) return;
      modal.date = dateInput.value;
      updateModalInfo();
    });
    function applyTimeInputs() {
      if (!modal || modal.type === "off") return;
      const startValue = normalizeTime(startInput.value, "");
      const endValue = normalizeTime(endInput.value, "");
      modal.start = startValue;
      modal.end = endValue;
      if (startValue && endValue) {
        const span = spanHours(startValue, endValue);
        if (span !== null) {
          modal.duration = span;
          modal.durationManual = false;
          durationInput.value = formatDuration(modal.duration);
        }
        const startMin = timeToMinutes(startValue);
        const endMin = timeToMinutes(endValue);
        if (startMin !== null && endMin !== null && endMin < startMin) {
          modal.type = "night";
        }
      }
      syncTypeUi();
      updateModalInfo();
    }
    startInput.addEventListener("change", applyTimeInputs);
    endInput.addEventListener("change", applyTimeInputs);
    durationInput.addEventListener("input", () => {
      if (!modal) return;
      const value = num(durationInput.value, 0);
      modal.duration = value;
      modal.durationManual = true;
      if (modal.start) {
        const end = endFromDuration(modal.start, value);
        if (end) {
          modal.end = end;
          endInput.value = end;
        }
      }
    });
    noteInput.addEventListener("input", () => {
      if (modal) modal.note = noteInput.value;
    });
    extraHoursInput.addEventListener("input", () => { if (modal) modal.extraHours = num(extraHoursInput.value, 0); });
    extraTypeInput.addEventListener("change", () => { if (modal) modal.extraShiftRaw = extraTypeInput.value; });
    mealInput.addEventListener("input", () => { if (modal) modal.mealAllowance = num(mealInput.value, 0); });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!modal || !user) return;
      errorBox.textContent = "";
      const date = dateInput.value;
      if (!date) {
        errorBox.textContent = "Tarih seç.";
        return;
      }
      if (!modal.type) {
        errorBox.textContent = "Vardiya tipi seç.";
        return;
      }
      const isOff = modal.type === "off";
      let duration = 0;
      let startTime = "";
      let endTime = "";
      let effectiveType = modal.type;
      if (!isOff) {
        startTime = normalizeTime(startInput.value, "");
        endTime = normalizeTime(endInput.value, "");
        if (!!startTime !== !!endTime) {
          errorBox.textContent = "Başlangıç ve bitiş saatini birlikte gir veya ikisini de boş bırak.";
          return;
        }
        if (startTime && endTime) {
          const inputsChanged = startTime !== modal.start || endTime !== modal.end;
          if (inputsChanged && !modal.durationManual) {
            const span = spanHours(startTime, endTime);
            if (span !== null) {
              modal.duration = span;
              durationInput.value = formatDuration(span);
            }
          }
          modal.start = startTime;
          modal.end = endTime;
          const startMin = timeToMinutes(startTime);
          const endMin = timeToMinutes(endTime);
          if (startMin !== null && endMin !== null && endMin < startMin) effectiveType = "night";
        } else {
          modal.start = "";
          modal.end = "";
        }
        const value = num(durationInput.value, NaN);
        if (!Number.isFinite(value) || value <= 0 || value > 24) {
          errorBox.textContent = "Süre 0'dan büyük, en fazla 24 saat olmalı.";
          return;
        }
        duration = Math.round(value * 100) / 100;
      }
      const wasEdit = modal.mode === "edit";
      const originalDate = modal.originalDate;
      const targetExisting = byDate.get(date);
      const editingSame = wasEdit && originalDate === date;
      if (targetExisting && !editingSame) {
        const message =
          wasEdit && originalDate && originalDate !== date
            ? trDate(date) +
              " tarihinde zaten bir kayıt var. Kaydedersen bu kayıt güncellenir ve " +
              trDate(originalDate) +
              " tarihindeki kayıt taşınır. Devam etmek istiyor musun?"
            : trDate(date) +
              " tarihinde zaten bir kayıt var. Kaydetmek mevcut kaydın üzerine yazar. Devam etmek istiyor musun?";
        if (!window.confirm(message)) return;
      }
      const refExisting = targetExisting || (wasEdit && originalDate ? byDate.get(originalDate) || null : null);
      const startMin = startTime ? timeToMinutes(startTime) : null;
      const endMin = endTime ? timeToMinutes(endTime) : null;
      const crossesMidnight = !isOff && startMin !== null && endMin !== null && endMin < startMin;
      const basePayload = {
        user_id: user.id,
        work_date: date,
        shift_type: effectiveType,
        work_duration_hours: isOff ? 0 : duration,
        extra_shift_hours: Math.max(0, Math.min(24, Number(modal.extraHours) || 0)),
        extra_shift_type: Number(modal.extraHours) > 0 ? (modal.extraShiftRaw === "night" ? "night" : "day") : null,
        attended: isOff ? false : refExisting ? refExisting.attended === true : true,
        meal_allowance: Math.max(0, Number(modal.mealAllowance) || 0),
        note: modal.note.trim() ? modal.note.trim() : null
      };
      const payload = {
        ...basePayload,
        start_time: !isOff && startTime ? startTime : null,
        end_time: !isOff && endTime ? endTime : null,
        crosses_midnight: crossesMidnight === true
      };
      const actionSummary = [
        wasEdit ? "Vardiya kaydını güncellemek üzeresin:" : "Yeni vardiya kaydı oluşturulacak:",
        "Tarih: " + trDate(date),
        "Tür: " + (isOff ? "İzin" : effectiveType === "night" ? "Gece" : "Gündüz"),
        !isOff ? "Saat: " + (startTime && endTime ? startTime + "–" + endTime : duration + " saat") : "Çalışma: 0 saat",
        !isOff ? "Süre: " + hours(duration) : "",
        Number(modal.extraHours) > 0 ? "Ek vardiya: " + hours(Number(modal.extraHours)) : "",
        Number(modal.mealAllowance) > 0 ? "Yemek hakedişi: " + Number(modal.mealAllowance).toLocaleString("tr-TR") + " TL" : "",
        modal.note.trim() ? "Not: " + modal.note.trim() : ""
      ].filter(Boolean).join("\n");
      if (!window.confirm(actionSummary + "\n\nBu kaydı kaydetmek istiyor musun?")) return;
      save.disabled = true;
      save.textContent = "Kaydediliyor…";
      let timeColumnsUnsupported = false;
      try {
        let { error: upsertError } = await db
          .from("shift_days")
          .upsert(payload, { onConflict: "user_id,work_date" });
        if (upsertError && isMissingShiftTimeColumn(upsertError)) {
          timeColumnsUnsupported = true;
          const retry = await db
            .from("shift_days")
            .upsert(basePayload, { onConflict: "user_id,work_date" });
          upsertError = retry.error;
        }
        if (upsertError) throw upsertError;
        if (wasEdit && originalDate && originalDate !== date) {
          const { error: deleteError } = await db
            .from("shift_days")
            .delete()
            .eq("user_id", user.id)
            .eq("work_date", originalDate);
          if (deleteError) throw deleteError;
        }
        closeModal();
        await refreshData();
        window.dispatchEvent(new Event("mesai:shifts-updated"));
        setNotice(
          timeColumnsUnsupported
            ? "Vardiya kaydedildi; ancak saat aralığı bu ortamda kaydedilemedi. Supabase saat kolonlarını ekleyin."
            : wasEdit
              ? "Vardiya güncellendi."
              : "Vardiya kaydedildi."
        );
      } catch (err) {
        errorBox.textContent = err && err.message ? err.message : "Vardiya kaydedilemedi.";
        save.disabled = false;
        save.textContent = wasEdit ? "Değişiklikleri kaydet" : "Vardiyayı kaydet";
      }
    });

    syncTypeUi();
    updateModalInfo();
    backdrop.addEventListener("click", (event) => {
      if (event.target === backdrop) closeModal();
    });
  }

  async function deleteFromModal() {
    if (!modal) return;
    if (modal.mode === "edit" && modal.originalDate) {
      const dateToDelete = modal.originalDate;
      if (!window.confirm(trDate(dateToDelete) + " tarihindeki vardiya kaydını silmek istiyor musun?")) {
        return;
      }
      const errorBox = modalRoot ? modalRoot.querySelector("#mt-shift-modal-error") : null;
      try {
        const { error } = await db
          .from("shift_days")
          .delete()
          .eq("user_id", user.id)
          .eq("work_date", dateToDelete);
        if (error) throw error;
        closeModal();
        await refreshData();
        window.dispatchEvent(new Event("mesai:shifts-updated"));
        setNotice("Vardiya kaydı silindi.");
      } catch (err) {
        if (errorBox) {
          errorBox.textContent = err && err.message ? err.message : "Vardiya kaydı silinemedi.";
        }
      }
    } else if (modal.date && byDate.has(modal.date)) {
      await deleteRecord(modal.date, true);
    }
  }

  async function deleteRecord(dateStr, fromModal) {
    if (!dateStr || !user) return;
    if (!window.confirm(trDate(dateStr) + " tarihindeki vardiya kaydını silmek istiyor musun?")) {
      return;
    }
    try {
      const { error } = await db
        .from("shift_days")
        .delete()
        .eq("user_id", user.id)
        .eq("work_date", dateStr);
      if (error) throw error;
      if (fromModal) closeModal();
      await refreshData();
      window.dispatchEvent(new Event("mesai:shifts-updated"));
      setNotice("Vardiya kaydı silindi.");
    } catch (err) {
      if (fromModal) {
        const errorBox = modalRoot ? modalRoot.querySelector("#mt-shift-modal-error") : null;
        if (errorBox) {
          errorBox.textContent = err && err.message ? err.message : "Vardiya kaydı silinemedi.";
        }
      } else {
        setNotice(err && err.message ? err.message : "Vardiya kaydı silinemedi.", true);
      }
    }
  }

  async function deleteLeave(item) {
    if (!item || !item.id || !user) return;
    if (!window.confirm("Bu izin kaydını silmek istiyor musun?")) return;
    try {
      const { error } = await db
        .from("planned_leaves")
        .delete()
        .eq("id", item.id)
        .eq("user_id", user.id);
      if (error) throw error;
      if (editingLeave?.id === item.id) editingLeave = null;
      await refreshData();
      window.dispatchEvent(new Event("mesai:leaves-updated"));
      setNotice("İzin kaydı silindi.");
    } catch (err) {
      setNotice(err && err.message ? err.message : "İzin kaydı silinemedi.", true);
    }
  }

  function setNotice(text, isError) {
    notice = { text: text, isError: !!isError };
    if (noticeTimer) clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => {
      noticeTimer = null;
      if (notice && notice.text === text) {
        notice = null;
        if (root && root.isConnected) renderBody();
      }
    }, 5000);
    if (root && root.isConnected) {
      if (modal && isError) {
        const errorBox = modalRoot ? modalRoot.querySelector("#mt-shift-modal-error") : null;
        if (errorBox) errorBox.textContent = text;
      } else {
        renderBody();
      }
    }
  }

  function buildRoot(extra) {
    root = el("section", "mt-shift");
    root.id = "mt-shift-dashboard";
    root.dataset.panel = "vardiya";
    const head = el("section", "mt-card mt-shift-card mt-shift-head");
    head.appendChild(el("p", "mt-card-eyebrow", "VARDİYA"));
    head.appendChild(el("h2", "", "Vardiya Yönetimi"));
    head.appendChild(
      el(
        "p",
        "mt-card-text",
        "Takvimden bir güne dokun; vardiyanı ekle veya düzenle. Gelecek vardiyalarını ve izinlerini burada yönet."
      )
    );
    tabsEl = el("div", "mt-shift-tabs");
    tabsEl.setAttribute("role", "tablist");
    tabsEl.setAttribute("aria-label", "Vardiya bölümleri");
    [
      ["takvim", "Takvim"],
      ["kayitlar", "Mesai Kayıtları"],
      ["izinler", "İzin Yönetimi"]
    ].forEach(([key, label]) => {
      const b = button(label, "mt-shift-tab");
      b.dataset.shiftTab = key;
      b.setAttribute("role", "tab");
      b.addEventListener("click", () => {
        tab = key;
        notice = null;
        renderAll();
      });
      tabsEl.appendChild(b);
    });
    head.appendChild(tabsEl);
    bodyEl = el("div", "mt-shift-body");
    bodyEl.id = "mt-shift-body";
    modalRoot = el("div");
    modalRoot.id = "mt-shift-modal-root";
    root.append(head, bodyEl, modalRoot);
    extra.appendChild(root);
    document.body.classList.add("mt-shift-dashboard-on");
    renderAll();
    if (requestedFor !== user.id) refreshData();
  }

  function ensureMounted() {
    const extra = document.getElementById("mt-shell-extra");
    if (!user || !extra) {
      if (root && !root.isConnected) root = null;
      return false;
    }
    if (!root || !root.isConnected || root.parentElement !== extra) {
      buildRoot(extra);
    }
    const currentView = document.body.dataset.mtView;
    if (currentView === "home" && tab !== "takvim") {
      tab = "takvim";
      renderAll();
    }
    root.hidden = !["home", "vardiya", "izinler"].includes(currentView);
    return true;
  }

  async function refreshData() {
    if (!user) return;
    requestedFor = user.id;
    const token = ++loadToken;
    if (state !== "ready") {
      state = "loading";
      renderAll();
    }
    try {
      const [settingsRes, shiftsRes, leavesRes, holidaysRes] = await Promise.all([
        db
          .from("user_settings")
          .select(
            "payroll_start_day,monthly_target_hours,default_work_hours,cycle_anchor_date,cycle_anchor_shift,schedule_model,schedule_pattern,schedule_start_date,schedule_workdays,day_shift_start,day_shift_end,night_shift_start,night_shift_end"
          )
          .eq("user_id", user.id)
          .maybeSingle(),
        db
          .from("shift_days")
          .select("*")
          .eq("user_id", user.id)
          .order("work_date", { ascending: true }),
        db
          .from("planned_leaves")
          .select("*")
          .eq("user_id", user.id)
          .order("start_date", { ascending: true }),
        db
          .from("public_holidays")
          .select("holiday_date,title,deduction_hours")
          .order("holiday_date", { ascending: true })
      ]);
      if (token !== loadToken) return;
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
      byDate = new Map(records.map((row) => [row.date, row]));
      state = "ready";
      errorMsg = "";
    } catch (err) {
      if (token !== loadToken) return;
      state = "error";
      errorMsg = err && err.message ? err.message : "Vardiya verileri yüklenemedi.";
    }
    renderAll();
  }

  function setUser(nextUser) {
    if (!nextUser) {
      user = null;
      editingLeave = null;
      requestedFor = null;
      records = [];
      leaves = [];
      holidays = [];
      byDate = new Map();
      settings = defaultSettings();
      state = "idle";
      errorMsg = "";
      loadToken++;
      closeModal();
      if (root) {
        root.remove();
        root = null;
        bodyEl = null;
        tabsEl = null;
        modalRoot = null;
      }
      document.body.classList.remove("mt-shift-dashboard-on");
      return;
    }
    const changed = !user || user.id !== nextUser.id;
    user = nextUser;
    if (changed) {
      editingLeave = null;
      records = [];
      leaves = [];
      holidays = [];
      byDate = new Map();
      settings = defaultSettings();
      state = "idle";
      errorMsg = "";
      requestedFor = null;
      closeModal();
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

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && modal) closeModal();
  });

  db.auth
    .getSession()
    .then(({ data }) => setUser(data.session?.user || null))
    .catch(() => {});
  db.auth.onAuthStateChange((_event, session) => {
    window.setTimeout(() => setUser(session?.user || null), 0);
  });

  window.addEventListener("annual-leave-loaded", () => {
    if (user && root && root.isConnected && state === "ready") renderAll();
  });

  window.addEventListener("mesai:leaves-updated", () => {
    if (user && root && root.isConnected) refreshData();
  });

  try {
    new MutationObserver(scheduleMount).observe(document.body, {
      childList: true,
      subtree: true
    });
    new MutationObserver(() => {
      if (!root) return;
      const currentView = document.body.dataset.mtView;
      const isShiftVisible = ["home", "vardiya", "izinler"].includes(currentView);
      root.hidden = !isShiftVisible;
      if (user && isShiftVisible) {
        ensureMounted();
        refreshData();
      }
    }).observe(document.body, { attributes: true, attributeFilter: ["data-mt-view"] });
  } catch (_) {}

  ensureMounted();
})();
