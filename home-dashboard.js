(() => {
  "use strict";
  if (window.__mesaiHomeLoaded) return;
  window.__mesaiHomeLoaded = true;
  if (!window.supabase?.createClient) return;

  const db = window.supabase.createClient(
    "https://dtimfuvwzfuidyggnuxu.supabase.co",
    "sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide"
  );

  const MS_DAY = 86400000;

  let user = null;
  let state = "idle";
  let errorMsg = "";
  let records = [];
  let leaves = [];
  let holidays = [];
  let settings = {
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
  let root = null;
  let requestedFor = null;
  let loadToken = 0;
  let mountTimer = null;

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

  function shortDate(d) {
    return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
  }

  function longDate(d) {
    return d.toLocaleDateString("tr-TR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function trDate(value) {
    const d = parseDate(value);
    return d ? d.toLocaleDateString("tr-TR") : String(value || "—");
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
      Number(value || 0).toLocaleString("tr-TR", {
        maximumFractionDigits: 2
      }) + " sa"
    );
  }

  function signedHours(value) {
    const sign = value > 0 ? "+" : value < 0 ? "-" : "";
    return sign + hours(Math.abs(value));
  }

  function signedMoney(value) {
    const sign = value > 0 ? "+" : value < 0 ? "-" : "";
    return sign + money(Math.abs(value));
  }

  function normalizeTime(value, fallback) {
    const match = String(value || "").trim().match(/^(\d{1,2}):(\d{2})/);
    if (!match) return fallback;
    const h = Math.min(23, Math.max(0, Number(match[1])));
    const m = Math.min(59, Math.max(0, Number(match[2])));
    return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
  }

  function timeToMinutes(value, fallback) {
    const match = String(value || "").match(/^(\d{1,2}):(\d{2})/);
    if (!match) return fallback;
    return Math.min(23, Math.max(0, Number(match[1]))) * 60 + Math.min(59, Math.max(0, Number(match[2])));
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
    if (!Array.isArray(pattern) || !pattern.length) {
      return [
        { type: "day", days: 2 },
        { type: "night", days: 2 },
        { type: "off", days: 2 }
      ];
    }
    const clean = pattern
      .map((item) => ({
        type: item && item.type === "night" ? "night" : item && item.type === "off" ? "off" : "day",
        days: Math.max(0, Math.round(num(item && item.days, 0)))
      }))
      .filter((item) => item.days > 0);
    return clean.length
      ? clean
      : [
          { type: "day", days: 2 },
          { type: "night", days: 2 },
          { type: "off", days: 2 }
        ];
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

  function scheduledShift(dateStr) {
    if (window.MesaiScheduleEngine && typeof window.MesaiScheduleEngine.resolveShiftForDate === "function") {
      const planned = window.MesaiScheduleEngine.resolveShiftForDate(settings, dateStr);
      if (planned) return planned.type === "night" ? "Gece" : planned.type === "day" ? "Gündüz" : "İzin";
    }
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

  function isPlannedLeave(dateStr) {
    return leaves.some((leave) => {
      const start = String(leave.start_date || "").slice(0, 10);
      const end = String(leave.end_date || "").slice(0, 10);
      return start && end && start <= dateStr && dateStr <= end;
    });
  }

  function isPublicHoliday(dateStr) {
    return holidays.some(
      (row) => String(row.holiday_date || "").slice(0, 10) === dateStr
    );
  }

  function resolveDay(dateStr, byDate) {
    const saved = byDate.get(dateStr);
    if (saved && saved.shiftRaw === "night") {
      return { kind: "night", label: "Gece", saved: true };
    }
    if (saved && saved.shiftRaw === "day") {
      return { kind: "day", label: "Gündüz", saved: true };
    }
    if (isPublicHoliday(dateStr)) {
      return { kind: "holiday", label: "Tatil", holiday: true, saved: !!saved };
    }
    if (saved && saved.shiftRaw === "off") {
      return { kind: "off", label: "İzin", saved: true };
    }
    if (isPlannedLeave(dateStr)) {
      return { kind: "off", label: "İzin", leave: true };
    }
    const scheduled = scheduledShift(dateStr);
    if (scheduled === "Gece") return { kind: "night", label: "Gece" };
    if (scheduled === "Gündüz") return { kind: "day", label: "Gündüz" };
    return { kind: "off", label: "İzin" };
  }

  function shiftRange(info) {
    if (info.kind === "day") return settings.dayShiftStart + " – " + settings.dayShiftEnd;
    if (info.kind === "night") return settings.nightShiftStart + " – " + settings.nightShiftEnd;
    if (info.kind === "holiday") return "Resmî tatil";
    return "İzin günü";
  }

  function findNextShift(now, byDate) {
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    for (let i = 0; i <= 60; i++) {
      const d = addDays(today, i);
      const dateStr = iso(d);
      const info = resolveDay(dateStr, byDate);
      if (info.kind !== "day" && info.kind !== "night") continue;
      const time = info.kind === "day" ? settings.dayShiftStart : settings.nightShiftStart;
      const minutes = timeToMinutes(time, info.kind === "day" ? 8 * 60 : 20 * 60);
      const start = new Date(
        d.getFullYear(),
        d.getMonth(),
        d.getDate(),
        Math.floor(minutes / 60),
        minutes % 60,
        0,
        0
      );
      if (start.getTime() > now.getTime()) {
        return {
          date: d,
          dateStr,
          info,
          start,
          time,
          diffMs: start.getTime() - now.getTime()
        };
      }
    }
    return null;
  }

  function formatCountdown(ms) {
    const totalMinutes = Math.max(0, Math.floor(ms / 60000));
    if (totalMinutes < 1) return "1 dakikadan az";
    const days = Math.floor(totalMinutes / 1440);
    const hrs = Math.floor((totalMinutes % 1440) / 60);
    const mins = totalMinutes % 60;
    if (days > 0) return days + " gün" + (hrs > 0 ? " " + hrs + " sa" : "");
    if (hrs > 0) return hrs + " sa" + (mins > 0 ? " " + mins + " dk" : "");
    return mins + " dk";
  }

  function goToView(view) {
    const target = document.querySelector('#mt-shell [data-view="' + view + '"]');
    if (target) {
      target.click();
      return true;
    }
    return false;
  }

  function homeStat(label, value, valueClass, note, extraClass) {
    const box = el("div", "mt-home-stat" + (extraClass ? " " + extraClass : ""));
    box.appendChild(el("small", "", label));
    box.appendChild(el("b", valueClass || "", value));
    if (note) box.appendChild(el("span", "mt-home-stat-note", note));
    return box;
  }

  function emptyBox(text, note, buttonLabel) {
    const box = el("div", "mt-home-empty");
    box.appendChild(el("p", "", text));
    if (note) box.appendChild(el("p", "mt-home-empty-note", note));
    if (buttonLabel) {
      const add = button(buttonLabel, "mt-btn mt-btn-primary");
      add.addEventListener("click", () => goToView("vardiya"));
      box.appendChild(add);
    }
    return box;
  }

  function renderPeriodCard(container, current) {
    const card = el("section", "month-card mt-home-month-card");
    const header = el("div", "month-header");
    const titleBox = el("div");
    titleBox.appendChild(el("span", "mini-title", "VARDİYA ÖZETİ"));
    titleBox.appendChild(el("h3", "", current.period.label));
    header.appendChild(titleBox);
    card.appendChild(header);

    const stats = el("div", "month-stats");
    const worked = el("div");
    worked.appendChild(el("span", "", "Çalışılan"));
    const workedValue = el("b", "", Number(current.totalHours || 0).toLocaleString("tr-TR", { maximumFractionDigits: 1 }));
    workedValue.appendChild(el("small", "", " sa."));
    worked.appendChild(workedValue);
    const overtime = el("div");
    overtime.appendChild(el("span", "", "Fazla mesai"));
    const overtimeValue = el("b", "blue-text", Number(current.overtime || 0).toLocaleString("tr-TR", { maximumFractionDigits: 1 }));
    overtimeValue.appendChild(el("small", "", " sa."));
    overtime.appendChild(overtimeValue);
    stats.append(worked, overtime);
    card.appendChild(stats);

    const goalBase = Math.max(0, Number(current.target || 0) - Number(current.holidayDed || 0));
    const credited = Number(current.totalHours || 0) + Number(current.leaveHours || 0);
    const percent = goalBase > 0 ? Math.max(0, Math.min(100, Math.round(credited / goalBase * 100))) : 0;
    const progressLabel = el("div", "progress-label");
    progressLabel.appendChild(el("span", "", "Aylık hedef"));
    progressLabel.appendChild(el("b", "", "%" + percent));
    card.appendChild(progressLabel);
    const progress = el("div", "progress-bar");
    const fill = el("span");
    fill.style.width = percent + "%";
    progress.appendChild(fill);
    card.appendChild(progress);
    const foot = el("div", "goal-foot");
    foot.appendChild(el("span", "", hours(credited)));
    foot.appendChild(el("span", "", hours(goalBase) + " hedef"));
    card.appendChild(foot);

    const tip = el("div", "month-tip");
    tip.appendChild(el("span", "tip-icon", "✦"));
    const tipCopy = el("span");
    tipCopy.appendChild(el("b", "", percent >= 100 ? "Hedef tamamlandı!" : "Güzel gidiyorsun!"));
    const remainingText = current.remaining > 0
      ? "Hedefe ulaşmana " + hours(current.remaining) + " kaldı."
      : current.overtime > 0
        ? hours(current.overtime) + " fazla mesai birikti."
        : "Bu dönem için henüz çalışma hedefi tanımlı değil.";
    tipCopy.appendChild(el("small", "", remainingText));
    tip.appendChild(tipCopy);
    card.appendChild(tip);
    container.appendChild(card);
  }

  function renderEarningsCard(container, current, previous) {
    const card = el("section", "earnings-card mt-home-earnings-card");
    const top = el("div", "earnings-top");
    top.appendChild(el("span", "mini-title", "TAHMİNİ BU DÖNEM KAZANCIN"));
    top.appendChild(el("span", "earnings-icon", "₺"));
    card.appendChild(top);
    card.appendChild(el("div", "earnings-amount", current.totalEarnings === null ? "Maaş bilgisi yok" : money(current.totalEarnings)));

    if (current.totalEarnings !== null && previous && previous.totalEarnings !== null) {
      const diff = current.totalEarnings - previous.totalEarnings;
      const change = el("div", "earnings-change");
      const sign = diff > 0 ? "+" : "";
      change.appendChild(el("span", "", sign + Number(diff).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL"));
      change.appendChild(document.createTextNode(" önceki döneme göre"));
      card.appendChild(change);
    } else {
      card.appendChild(el("div", "earnings-change", current.salary.hasSalary ? "Dönem tahmini" : "Maaş bilgisi eklenmeli"));
    }

    card.appendChild(el("div", "earnings-divider"));
    const salaryLine = el("div", "earning-line");
    salaryLine.appendChild(el("span", "", "Tanımlı maaş"));
    salaryLine.appendChild(el("b", "", current.salary.hasSalary ? money(current.salary.salary) : "—"));
    card.appendChild(salaryLine);
    const overtimeLine = el("div", "earning-line");
    const overtimeLabel = el("span", "", "Fazla mesai");
    overtimeLabel.appendChild(el("i", "", hours(current.overtime)));
    overtimeLine.append(overtimeLabel, el("b", "", current.salary.hasSalary ? money(current.overtimePay) : "—"));
    card.appendChild(overtimeLine);
    const mealLine = el("div", "earning-line");
    mealLine.append(el("span", "", "Yemek desteği"), el("b", "", money(current.mealTotal)));
    card.appendChild(mealLine);
    const detail = button("Hesaplama detayları", "earnings-link");
    detail.addEventListener("click", () => goToView("finans"));
    card.appendChild(detail);
    container.appendChild(card);
  }

  function renderAllowanceCard(container, current) {
    const card = el("section", "allowance-card");
    card.appendChild(el("span", "allowance-icon", "₺"));
    const copy = el("div");
    copy.appendChild(el("b", "", "Yemek desteğin"));
    const mealDays = current.inRange.filter((row) => row.attended && Number(row.mealAllowance || 0) > 0).length;
    const sentence = el("p");
    sentence.appendChild(document.createTextNode("Bu dönemde "));
    sentence.appendChild(el("strong", "", money(current.mealTotal)));
    sentence.appendChild(document.createTextNode(" birikti · " + mealDays + " gün"));
    copy.appendChild(sentence);
    card.appendChild(copy);
    const open = button("Detayları aç", "mt-home-allowance-open");
    open.setAttribute("aria-label", "Yemek desteği detaylarını aç");
    open.addEventListener("click", () => goToView("raporlar"));
    card.appendChild(open);
    container.appendChild(card);
  }

  function renderLeaveReminder(container, now) {
    const today = iso(now);
    const upcoming = leaves
      .filter((leave) => String(leave.end_date || "").slice(0, 10) >= today)
      .slice()
      .sort((a, b) => String(a.start_date || "").localeCompare(String(b.start_date || "")))[0] || null;
    const card = el("section", "leave-reminder mt-home-leave-reminder");
    const head = el("div", "leave-head");
    head.appendChild(el("span", "leave-icon", "◷"));
    head.appendChild(el("span", "mini-title", "YAKLAŞAN İZİN"));
    card.appendChild(head);
    if (upcoming) {
      const start = String(upcoming.start_date || "").slice(0, 10);
      const end = String(upcoming.end_date || "").slice(0, 10);
      const startDate = parseDate(start);
      const endDate = parseDate(end);
      const days = startDate && endDate ? Math.max(1, Math.round((endDate - startDate) / MS_DAY) + 1) : 1;
      card.appendChild(el("div", "leave-days", days + " gün"));
      card.appendChild(el("p", "", trDate(start) + (end && end !== start ? " – " + trDate(end) : "") + " · " + String(upcoming.leave_type || "Planlı izin")));
    } else {
      card.appendChild(el("div", "leave-days", "—"));
      card.appendChild(el("p", "", "Henüz yaklaşan planlı izin bulunmuyor."));
    }
    const open = button("İzinlerini görüntüle", "text-link");
    open.addEventListener("click", () => goToView("izinler"));
    card.appendChild(open);
    container.appendChild(card);
  }

  function renderTodayCard(container, now, byDate, displayName) {
    const todayStr = iso(now);
    const info = resolveDay(todayStr, byDate);
    const record = byDate.get(todayStr);
    const hasShift = info.kind === "day" || info.kind === "night";
    const attended = !!(record && record.attended);
    const plannedHours = hasShift ? Number(settings.defaultWorkHours || 11) : 0;
    const actualHours = attended ? Number(record.workHours || 0) + Number(record.extraHours || 0) : 0;
    const progressPercent = plannedHours > 0 ? Math.max(0, Math.min(100, Math.round(actualHours / plannedHours * 100))) : 0;
    const card = el("section", "mt-home-clock-card clock-card");
    const head = el("div", "clock-card-heading");
    const copy = el("div");
    const pill = el("span", "live-pill");
    pill.appendChild(el("i"));
    pill.appendChild(document.createTextNode(" BUGÜNKÜ MESAİ"));
    copy.appendChild(pill);
    copy.appendChild(el("h2", "", "Günaydın" + (displayName ? ", " + displayName.split(/\s+/)[0] : "")));
    copy.appendChild(el("p", "", info.label + " · " + shiftRange(info)));
    head.append(copy, el("span", "clock-symbol", "◷"));
    card.appendChild(head);

    const readout = el("div", "clock-readout");
    readout.appendChild(el("span", "", attended ? hours(actualHours) : hasShift ? hours(plannedHours) : "İzin"));
    readout.appendChild(el("small", "", attended ? "Bugünkü kayıtlı çalışma süren" : hasShift ? "Bugün için planlanan çalışma süren" : "Bugün için planlı vardiya bulunmuyor"));
    card.appendChild(readout);
    const track = el("div", "clock-track");
    const fill = el("span");
    fill.style.width = (attended ? progressPercent : 0) + "%";
    track.appendChild(fill);
    card.appendChild(track);

    const meta = el("div", "clock-meta");
    const metaItems = [
      ["Vardiya", info.label],
      ["Hedef", hasShift ? hours(plannedHours) : "—"],
      ["Durum", attended ? "İşe gidildi" : hasShift ? "Planlandı" : "Dinlenme"]
    ];
    metaItems.forEach(([label, value], index) => {
      const item = el("span");
      item.appendChild(el("i", "meta-dot " + (index === 0 ? "dot-blue" : index === 1 ? "dot-muted" : "dot-green")));
      item.appendChild(document.createTextNode(" " + label + " "));
      item.appendChild(el("b", "", value));
      meta.appendChild(item);
    });
    card.appendChild(meta);
    const open = button("Vardiya kaydını aç", "button clock-action");
    open.addEventListener("click", () => goToView("vardiya"));
    card.appendChild(open);
    card.appendChild(el("p", "preview-note", "Bu özet, hesabındaki gerçek vardiya ve katılım kayıtlarından oluşturulur."));
    container.appendChild(card);
  }

  function changeBox(label, diff, value, note, extraNote) {
    const box = el("div", "mt-home-change-box");
    box.appendChild(el("small", "", label));
    const line = el("div", "mt-home-change-value");
    const arrow = diff === null || diff === undefined ? "–" : diff > 0 ? "▲" : diff < 0 ? "▼" : "–";
    const colorClass =
      diff === null || diff === undefined
        ? "is-neutral"
        : diff > 0
          ? "is-good"
          : diff < 0
            ? "is-warn"
            : "is-neutral";
    line.classList.add(colorClass);
    const arrowEl = el("span", "mt-home-change-arrow " + colorClass, arrow);
    arrowEl.setAttribute("aria-hidden", "true");
    line.appendChild(arrowEl);
    line.appendChild(el("strong", "", value));
    box.appendChild(line);
    if (note) box.appendChild(el("span", "mt-home-change-note", note));
    if (extraNote) box.appendChild(el("span", "mt-home-change-note", extraNote));
    return box;
  }

  function renderChangeCard(container, current, previous) {
    const card = el("section", "mt-card mt-home-card");
    card.appendChild(el("p", "mt-card-eyebrow", "DEĞİŞİM"));
    card.appendChild(el("h2", "", "Önceki Döneme Göre"));

    if (!previous || !previous.hasData) {
      card.appendChild(emptyBox("Önceki dönemde kayıt yok.", "Karşılaştırma için önceki dönem verisi gerekiyor.", ""));
      container.appendChild(card);
      return;
    }

    card.appendChild(el("p", "mt-home-period-label", "Önceki dönem: " + previous.period.label));
    const grid = el("div", "mt-home-change-grid");

    const hoursDiff = current.totalHours - previous.totalHours;
    grid.appendChild(
      changeBox(
        "Saat farkı",
        hoursDiff,
        signedHours(hoursDiff),
        "Önceki dönem: " + hours(previous.totalHours)
      )
    );

    if (current.totalEarnings !== null && previous.totalEarnings !== null) {
      const earningsDiff = current.totalEarnings - previous.totalEarnings;
      grid.appendChild(
        changeBox(
          "Kazanç farkı",
          earningsDiff,
          signedMoney(earningsDiff),
          "Önceki dönem: " + money(previous.totalEarnings)
        )
      );
    } else {
      grid.appendChild(
        changeBox(
          "Kazanç farkı",
          null,
          "—",
          "Önceki dönem: " +
            (previous.totalEarnings === null ? "Maaş bilgisi yok" : money(previous.totalEarnings)),
          "Kazanç farkı için iki dönemde de maaş bilgisi gerekli."
        )
      );
    }

    card.appendChild(grid);
    container.appendChild(card);
  }

  function renderWeekSchedule(container, now, byDate) {
    const section = el("section", "mt-home-week-section");
    const heading = el("div", "section-heading");
    const headingCopy = el("div");
    headingCopy.appendChild(el("h2", "", "Bu haftaki vardiyalar"));
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    const mondayOffset = (today.getDay() + 6) % 7;
    const monday = addDays(today, -mondayOffset);
    const sunday = addDays(monday, 6);
    headingCopy.appendChild(el("p", "", shortDate(monday) + " – " + shortDate(sunday)));
    heading.appendChild(headingCopy);
    const all = button("Tüm takvim", "text-link");
    all.addEventListener("click", () => goToView("vardiya"));
    heading.appendChild(all);
    section.appendChild(heading);

    const weekCard = el("div", "week-card");
    for (let i = 0; i < 7; i++) {
      const date = addDays(monday, i);
      const dateStr = iso(date);
      const info = resolveDay(dateStr, byDate);
      const saved = byDate.get(dateStr);
      const isToday = dateStr === iso(today);
      const day = el("div", "week-day" + (isToday ? " day-today" : ""));
      day.appendChild(el("span", "day-name", date.toLocaleDateString("tr-TR", { weekday: "short" }).replace(".", "")));
      day.appendChild(el("span", "day-number", String(date.getDate())));
      const tone = info.kind === "day" ? "blue" : info.kind === "night" ? "navy" : info.kind === "holiday" ? "violet" : "muted";
      const label = info.kind === "off" ? "İzin" : info.label;
      day.appendChild(el("span", "shift-label shift-" + tone, label));
      day.appendChild(el("span", "shift-hours", shiftRange(info)));
      if (saved && saved.attended) day.title = "İşe gidildi · " + hours(saved.workHours + saved.extraHours);
      weekCard.appendChild(day);
    }
    section.appendChild(weekCard);
    container.appendChild(section);
  }

  function renderRecentRecords(container, now) {
    const section = el("section", "mt-home-recent-section");
    const heading = el("div", "section-heading recent-heading");
    const headingCopy = el("div");
    headingCopy.appendChild(el("h2", "", "Son çalışma kayıtları"));
    headingCopy.appendChild(el("p", "", "Bu dönemde kaydettiğin mesailer"));
    heading.appendChild(headingCopy);
    const all = button("Tüm kayıtlar", "text-link");
    all.addEventListener("click", () => {
      goToView("vardiya");
      window.setTimeout(() => {
        const recordsTab = document.querySelector('#mt-shift-dashboard [data-shift-tab="kayitlar"]');
        if (recordsTab) recordsTab.click();
      }, 100);
    });
    heading.appendChild(all);
    section.appendChild(heading);

    const recent = records
      .filter((record) => record.attended || record.extraHours > 0)
      .slice()
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 4);
    const list = el("div", "records-card");
    const header = el("div", "record-row record-head");
    ["TARİH", "VARDİYA", "SÜRE", "DURUM"].forEach((label) => header.appendChild(el("span", "", label)));
    list.appendChild(header);
    if (!recent.length) {
      const empty = el("div", "record-row mt-home-record-empty");
      empty.appendChild(el("span", "", "Henüz çalışma kaydı yok."));
      empty.appendChild(el("span", "", "—"));
      empty.appendChild(el("span", "", "—"));
      empty.appendChild(el("span", "", "—"));
      list.appendChild(empty);
    } else {
      recent.forEach((record) => {
        const row = el("div", "record-row");
        const dateBox = el("span");
        const date = new Date(record.date + "T12:00:00");
        dateBox.appendChild(el("b", "", date.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "short" })));
        dateBox.appendChild(el("small", "", record.note || "Kayıtlı çalışma"));
        row.appendChild(dateBox);
        const shiftBox = el("span");
        const tone = record.shiftRaw === "night" ? "marker-cyan" : "marker-blue";
        shiftBox.appendChild(el("i", "record-marker " + tone));
        shiftBox.appendChild(document.createTextNode(" " + (record.shiftRaw === "night" ? "Gece" : record.shiftRaw === "off" ? "İzin" : "Gündüz")));
        row.appendChild(shiftBox);
        row.appendChild(el("span", "record-duration", hours(Number(record.workHours || 0) + Number(record.extraHours || 0))));
        const status = el("span");
        const badge = el("em", record.attended ? "status-done" : "status-live", record.attended ? "Tamamlandı" : "Ek mesai");
        status.appendChild(badge);
        row.appendChild(status);
        list.appendChild(row);
      });
    }
    section.appendChild(list);
    container.appendChild(section);
  }

  function renderWeekChart(container, now, byDate) {
    const card = el("section", "mt-card mt-home-card");
    card.appendChild(el("p", "mt-card-eyebrow", "SON 7 GÜN"));
    card.appendChild(el("h2", "", "Son 7 Gün"));

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    const todayStr = iso(today);
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = addDays(today, -i);
      const dateStr = iso(d);
      const rec = byDate.get(dateStr);
      const dayHours = rec && rec.attended ? rec.workHours + rec.extraHours : 0;
      days.push({ date: d, dateStr, rec, hours: dayHours });
    }

    const anyRecord = days.some((day) => !!day.rec);
    if (!anyRecord) {
      card.appendChild(
        emptyBox(
          "Son 7 günde henüz kayıt yok.",
          "Vardiya sayfasından yeni bir kayıt ekleyebilirsin.",
          "Vardiya kaydı ekle"
        )
      );
      container.appendChild(card);
      return;
    }

    const maxHours = Math.max(1, ...days.map((day) => day.hours));
    const chart = el("div", "mt-home-chart");
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", "Son 7 günün günlük çalışma saatleri çubuk grafiği");
    days.forEach((day) => {
      const col = el("div", "mt-home-chart-col" + (day.dateStr === todayStr ? " is-today" : ""));
      col.appendChild(
        el(
          "span",
          "mt-home-chart-val",
          day.hours > 0
            ? Number(day.hours).toLocaleString("tr-TR", { maximumFractionDigits: 1 })
            : "0"
        )
      );
      const track = el("div", "mt-home-chart-track");
      if (day.hours > 0) {
        const bar = el("span", "mt-home-chart-bar");
        bar.style.height = Math.max(8, Math.round((day.hours / maxHours) * 100)) + "%";
        bar.title = trDate(day.dateStr) + ": " + hours(day.hours);
        bar.setAttribute("aria-label", bar.title);
        track.appendChild(bar);
      } else {
        track.appendChild(el("span", "mt-home-chart-zero"));
      }
      col.appendChild(track);
      col.appendChild(
        el("span", "mt-home-chart-day", day.date.toLocaleDateString("tr-TR", { weekday: "short" }))
      );
      col.appendChild(el("span", "mt-home-chart-date", String(day.date.getDate())));
      chart.appendChild(col);
    });
    card.appendChild(chart);
    card.appendChild(el("p", "mt-home-note", "Değerler günlük toplam çalışma saatidir. Bugün için kayıt yoksa 0 görünür."));
    container.appendChild(card);
  }

  function renderAll() {
    if (!root) return;
    const body = root.querySelector("#mt-home-body");
    if (!body) return;
    body.textContent = "";

    if (state === "loading" || state === "idle") {
      const card = el("section", "mt-card mt-home-card");
      card.appendChild(el("p", "mt-card-text", "Ana sayfa yükleniyor…"));
      body.appendChild(card);
      return;
    }

    if (state === "error") {
      const card = el("section", "mt-card mt-home-card");
      card.appendChild(el("p", "mt-card-eyebrow", "ANA SAYFA"));
      card.appendChild(el("h2", "", "Ana sayfa verileri yüklenemedi"));
      card.appendChild(el("p", "mt-card-text mt-home-error", errorMsg || "Ana sayfa verileri yüklenemedi."));
      const retry = button("Tekrar dene", "mt-btn mt-btn-primary");
      retry.addEventListener("click", () => refreshData());
      card.appendChild(retry);
      body.appendChild(card);
      return;
    }

    const engine = window.__mesaiReportEngine;
    if (!engine) {
      const card = el("section", "mt-card mt-home-card");
      card.appendChild(el("p", "mt-card-eyebrow", "ANA SAYFA"));
      card.appendChild(el("h2", "", "Ana sayfa hesaplanamadı"));
      card.appendChild(el("p", "mt-card-text mt-home-error", "Rapor hesap motoru yüklenemedi. Sayfayı yenileyip tekrar dene."));
      body.appendChild(card);
      return;
    }

    const periodsNow = engine.buildPeriods(settings.payrollStartDay);
    const currentPeriod = periodsNow[periodsNow.length - 1];
    const previousPeriod = periodsNow.length > 1 ? periodsNow[periodsNow.length - 2] : null;
    const dataset = { records, leaves, holidays, settings, salary: engine.readSalary() };
    const current = engine.calculatePeriod(currentPeriod, dataset);
    const previous = previousPeriod ? engine.calculatePeriod(previousPeriod, dataset) : null;
    const now = new Date();
    const byDate = new Map(records.map((r) => [r.date, r]));

    const metadataName = user && user.user_metadata
      ? String(user.user_metadata.full_name || user.user_metadata.name || "").trim()
      : "";
    const emailName = user && user.email ? String(user.email).split("@")[0].replace(/[._-]+/g, " ").trim() : "";
    const displayName = metadataName || emailName || "";
    const welcome = el("div", "welcome-row mt-home-welcome");
    const welcomeCopy = el("div", "mt-home-welcome-copy");
    const eyebrow = el("div", "eyebrow");
    eyebrow.appendChild(el("span", "", now.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })));
    eyebrow.appendChild(el("span", "eyebrow-dot"));
    eyebrow.appendChild(document.createTextNode(" İyi gidiyorsun!"));
    welcomeCopy.appendChild(eyebrow);
    const greeting = displayName ? "Merhaba " + displayName : "Merhaba";
    const heading = el("h1", "", greeting);
    heading.appendChild(el("span", "wave", " ✳"));
    welcomeCopy.appendChild(heading);
    welcomeCopy.appendChild(el("p", "page-subtitle", "Vardiyanı ve çalışma saatlerini tek bakışta takip et."));
    welcome.appendChild(welcomeCopy);
    const calendarButton = button("Takvimim", "button button-secondary");
    calendarButton.addEventListener("click", () => goToView("vardiya"));
    welcome.appendChild(calendarButton);

    const grid = el("div", "mt-home-dashboard-grid");
    const mainColumn = el("div", "mt-home-main-column");
    const sideColumn = el("aside", "mt-home-side-column");
    renderTodayCard(mainColumn, now, byDate, displayName);
    renderWeekSchedule(mainColumn, now, byDate);
    renderRecentRecords(mainColumn, now);
    renderPeriodCard(sideColumn, current);
    renderEarningsCard(sideColumn, current, previous);
    renderAllowanceCard(sideColumn, current);
    renderLeaveReminder(sideColumn, now);
    grid.append(mainColumn, sideColumn);
    body.append(welcome, grid);
  }

  function ensureMounted() {
    const extra = document.getElementById("mt-shell-extra");
    if (!user || !extra) {
      if (root && !root.isConnected) root = null;
      return false;
    }
    if (!root || !root.isConnected || root.parentElement !== extra) {
      root = el("section", "mt-home");
      root.id = "mt-home-dashboard";
      root.dataset.panel = "home";
      root.hidden = document.body.dataset.mtView !== "home";
      const body = el("div");
      body.id = "mt-home-body";
      root.appendChild(body);
      const oldHome = extra.querySelector('.mt-panel[data-panel="home"]');
      if (oldHome && oldHome.parentElement === extra) extra.insertBefore(root, oldHome);
      else extra.appendChild(root);
      document.body.classList.add("mt-home-dashboard-on");
      renderAll();
      if (requestedFor !== user.id) refreshData();
    }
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
      if (!window.__mesaiReportEngine) {
        throw new Error("Rapor hesap motoru yüklenemedi. Sayfayı yenileyip tekrar dene.");
      }
      const now = new Date();
      const minDate = iso(new Date(now.getFullYear(), now.getMonth() - 14, 1, 12));
      const maxDate = iso(new Date(now.getFullYear(), now.getMonth() + 2, 0, 12));
      const [settingsRes, shiftsRes, leavesRes, holidaysRes] = await Promise.all([
        db
          .from("user_settings")
          .select("payroll_start_day,monthly_target_hours,default_work_hours,schedule_model,schedule_pattern,schedule_start_date,cycle_anchor_date,cycle_anchor_shift,schedule_workdays,day_shift_start,day_shift_end,night_shift_start,night_shift_end")
          .eq("user_id", user.id)
          .maybeSingle(),
        db
          .from("shift_days")
          .select("work_date,shift_type,work_duration_hours,extra_shift_hours,extra_shift_type,attended,meal_allowance,note")
          .eq("user_id", user.id)
          .gte("work_date", minDate)
          .lte("work_date", maxDate)
          .order("work_date", { ascending: true }),
        db
          .from("planned_leaves")
          .select("start_date,end_date,leave_type")
          .eq("user_id", user.id)
          .order("start_date"),
        db
          .from("public_holidays")
          .select("holiday_date,deduction_hours")
          .order("holiday_date")
      ]);
      if (token !== loadToken) return;
      if (settingsRes.error) throw settingsRes.error;
      if (shiftsRes.error) throw shiftsRes.error;
      if (leavesRes.error) throw leavesRes.error;
      if (holidaysRes.error) throw holidaysRes.error;

      const row = settingsRes.data || {};
      const startDayRaw = num(row.payroll_start_day, 10);
      const targetRaw = num(row.monthly_target_hours, 180);
      const defaultRaw = num(row.default_work_hours, 11);
      settings = {
        payrollStartDay: Math.min(28, Math.max(1, Math.trunc(startDayRaw) || 10)),
        monthlyTargetHours: targetRaw > 0 ? targetRaw : 180,
        defaultWorkHours: defaultRaw > 0 ? defaultRaw : 11,
        scheduleModel: row.schedule_model || "2day_2night_2off",
        schedulePattern: normalizePattern(row.schedule_pattern),
        scheduleStartDate: String(
          row.schedule_start_date || row.cycle_anchor_date || "2026-11-10"
        ).slice(0, 10),
        scheduleWorkdays: normalizeWorkdays(row.schedule_workdays),
        dayShiftStart: normalizeTime(row.day_shift_start, "08:00"),
        dayShiftEnd: normalizeTime(row.day_shift_end, "20:00"),
        nightShiftStart: normalizeTime(row.night_shift_start, "20:00"),
        nightShiftEnd: normalizeTime(row.night_shift_end, "08:00")
      };

      records = (shiftsRes.data || [])
        .map((shift) => ({
          date: String(shift.work_date || "").slice(0, 10),
          shiftRaw:
            shift.shift_type === "night"
              ? "night"
              : shift.shift_type === "off"
                ? "off"
                : "day",
          workHours:
            shift.work_duration_hours === null || shift.work_duration_hours === undefined
              ? settings.defaultWorkHours
              : num(shift.work_duration_hours, settings.defaultWorkHours),
          extraHours:
            shift.extra_shift_hours === null || shift.extra_shift_hours === undefined
              ? 0
              : num(shift.extra_shift_hours, 0),
          mealAllowance:
            shift.meal_allowance === null || shift.meal_allowance === undefined
              ? 0
              : num(shift.meal_allowance, 0),
          attended: !!shift.attended,
          note: shift.note ? String(shift.note) : ""
        }))
        .filter((shift) => shift.date);

      leaves = leavesRes.data || [];
      holidays = holidaysRes.data || [];
      state = "ready";
      errorMsg = "";
    } catch (err) {
      if (token !== loadToken) return;
      state = "error";
      errorMsg = err && err.message ? err.message : "Ana sayfa verileri yüklenemedi.";
    }
    renderAll();
  }

  function setUser(nextUser) {
    if (!nextUser) {
      user = null;
      requestedFor = null;
      records = [];
      leaves = [];
      holidays = [];
      state = "idle";
      errorMsg = "";
      loadToken++;
      if (root) {
        root.remove();
        root = null;
      }
      document.body.classList.remove("mt-home-dashboard-on");
      return;
    }
    const changed = !user || user.id !== nextUser.id;
    user = nextUser;
    if (changed) {
      records = [];
      leaves = [];
      holidays = [];
      state = "idle";
      errorMsg = "";
      requestedFor = null;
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

  window.addEventListener("annual-leave-loaded", () => {
    if (user && root && root.isConnected && state === "ready") refreshData();
  });

  window.addEventListener("mesai:shifts-updated", () => {
    if (user && root && root.isConnected && state === "ready") refreshData();
  });

  window.addEventListener("mesai:leaves-updated", () => {
    if (user && root && root.isConnected && state === "ready") refreshData();
  });

  window.addEventListener("storage", (event) => {
    if (
      user &&
      root &&
      root.isConnected &&
      state === "ready" &&
      (event.key === "mesai_salary" || event.key === "mesai_ot_mult")
    ) {
      renderAll();
    }
  });

  try {
    new MutationObserver(scheduleMount).observe(document.body, {
      childList: true,
      subtree: true
    });
    new MutationObserver(() => {
      if (user && document.body.dataset.mtView === "home") {
        ensureMounted();
        refreshData();
      }
    }).observe(document.body, { attributes: true, attributeFilter: ["data-mt-view"] });
  } catch (_) {}

  window.setInterval(() => {
    if (user && root && root.isConnected && state === "ready" && document.body.dataset.mtView === "home") {
      renderAll();
    }
  }, 60000);

  ensureMounted();
})();
