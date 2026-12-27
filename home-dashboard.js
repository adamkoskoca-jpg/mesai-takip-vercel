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
    const card = el("section", "mt-card mt-home-card");
    card.appendChild(el("p", "mt-card-eyebrow", "BU DÖNEM"));
    card.appendChild(el("h2", "", "Bu Dönem"));
    card.appendChild(el("p", "mt-home-period-label", current.period.label));

    if (!current.hasData) {
      card.appendChild(
        emptyBox(
          "Henüz kayıt yok.",
          "İlk vardiya kaydını ekleyerek dönem özetini başlat.",
          "Vardiya kaydı ekle"
        )
      );
      container.appendChild(card);
      return;
    }

    const stats = el("div", "mt-home-stats");
    stats.appendChild(homeStat("Çalışılan gün", current.workedDays + " gün", "", ""));

    stats.appendChild(
      homeStat(
        "Toplam saat",
        hours(current.totalHours),
        "",
        "Çalışılan " + hours(current.workHours) + " + ek " + hours(current.extraHours)
      )
    );
    stats.appendChild(
      homeStat(
        "Ücretli izin katkısı",
        hours(current.leaveHours),
        "",
        "Hedefe eklenen izin saati"
      )
    );

    let targetValue = "Hedef tamam";
    let targetClass = "is-good";
    let targetNote = "Hedef " + hours(current.target);
    if (current.overtime > 0) {
      targetValue = "+" + hours(current.overtime) + " fazla";
      targetClass = "is-good";
      targetNote = "Hedefin üstünde · Hedef " + hours(current.target);
    } else if (current.remaining > 0) {
      targetValue = hours(current.remaining) + " kaldı";
      targetClass = "is-warn";
      targetNote = "Hedefe kalan · Hedef " + hours(current.target);
    }
    if (current.holidayDed > 0) {
      targetNote += " · tatil kesintisi " + hours(current.holidayDed);
    }
    stats.appendChild(homeStat("Hedefe kalan / fazla", targetValue, targetClass, targetNote));

    stats.appendChild(
      homeStat(
        "Tahmini maaş",
        current.estimatedSalary === null ? "Maaş bilgisi yok" : money(current.estimatedSalary),
        "",
        current.salary.hasSalary ? "Maaş + fazla mesai" : "Aylık maaş bilgisi tanımlı değil",
        current.estimatedSalary === null ? "is-muted" : ""
      )
    );

    stats.appendChild(
      homeStat(
        "Tahmini yemek ücreti",
        money(current.mealTotal),
        "",
        "Öğle " + money(current.mealLunch) + " · diğer " + money(current.mealOther)
      )
    );

    card.appendChild(stats);
    card.appendChild(
      el(
        "p",
        "mt-home-note",
        "Toplam saat çalışılan + ek vardiyadır. Ücretli izin katkısı hedef hesabına ayrıca eklenir; ücretsiz izin sayılmaz. Hedef, ayarlardaki aylık hedeftir (varsayılan 180 saat)."
      )
    );
    container.appendChild(card);
  }

  function renderTodayCard(container, now, byDate) {
    const card = el("section", "mt-card mt-home-card");
    card.appendChild(el("p", "mt-card-eyebrow", "BUGÜN"));
    card.appendChild(el("h2", "", "Bugün"));
    card.appendChild(el("p", "mt-home-period-label", longDate(now)));

    const todayStr = iso(now);
    const info = resolveDay(todayStr, byDate);
    const hasShift = info.kind === "day" || info.kind === "night";
    const range = shiftRange(info);

    const main = el("div", "mt-home-today");
    const badgeClass = hasShift
      ? "is-work"
      : info.kind === "holiday"
        ? "is-holiday"
        : "is-off";
    main.appendChild(el("span", "mt-home-today-badge " + badgeClass, info.label));
    const infoBox = el("div", "mt-home-today-info");
    infoBox.appendChild(el("strong", "", hasShift ? "Bugün vardiya var" : "Bugün vardiya yok"));
    infoBox.appendChild(
      el(
        "span",
        "",
        range + (info.saved ? " · Kayıtlı vardiya" : " · Vardiya planı")
      )
    );
    main.appendChild(infoBox);
    card.appendChild(main);

    const nextBox = el("div", "mt-home-next");
    nextBox.appendChild(el("small", "", "Yaklaşan vardiya"));
    const next = findNextShift(now, byDate);
    if (next) {
      const tomorrowStr = iso(addDays(new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12), 1));
      const dayLabel =
        next.dateStr === todayStr ? "Bugün" : next.dateStr === tomorrowStr ? "Yarın" : shortDate(next.date);
      nextBox.appendChild(el("strong", "", next.info.label + " · " + dayLabel + " " + next.time));
      nextBox.appendChild(el("span", "mt-home-countdown", "Kalan süre: " + formatCountdown(next.diffMs)));
    } else {
      nextBox.appendChild(el("strong", "", "Yaklaşan vardiya yok"));
    }
    card.appendChild(nextBox);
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
    const card = el("section", "mt-card mt-home-card mt-home-week-card");
    card.appendChild(el("p", "mt-card-eyebrow", "HAFTALIK PLAN"));
    const heading = el("div", "mt-home-week-heading");
    heading.appendChild(el("h2", "", "Bu haftaki vardiyalar"));
    const all = button("Tüm takvim", "mt-btn mt-btn-secondary");
    all.addEventListener("click", () => goToView("vardiya"));
    heading.appendChild(all);
    card.appendChild(heading);

    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
    const mondayOffset = (today.getDay() + 6) % 7;
    const monday = addDays(today, -mondayOffset);
    const list = el("div", "mt-home-week-list");
    for (let i = 0; i < 7; i++) {
      const date = addDays(monday, i);
      const dateStr = iso(date);
      const info = resolveDay(dateStr, byDate);
      const saved = byDate.get(dateStr);
      const isToday = dateStr === iso(today);
      const row = el("div", "mt-home-week-row" + (isToday ? " is-today" : ""));
      const dateBox = el("div", "mt-home-week-date");
      dateBox.appendChild(el("strong", "", date.toLocaleDateString("tr-TR", { weekday: "short" }).replace(".", "")));
      dateBox.appendChild(el("span", "", String(date.getDate()).padStart(2, "0") + "." + String(date.getMonth() + 1).padStart(2, "0")));
      row.appendChild(dateBox);
      const infoBox = el("div", "mt-home-week-info");
      infoBox.appendChild(el("strong", "", info.label));
      infoBox.appendChild(el("span", "", shiftRange(info)));
      row.appendChild(infoBox);
      const status = saved && saved.attended ? "İşe gidildi" : info.saved ? "Kayıtlı" : info.leave ? "Planlı izin" : isToday ? "Bugün" : "Plan";
      row.appendChild(el("span", "mt-home-week-status " + (saved && saved.attended ? "is-done" : info.kind === "off" ? "is-off" : "is-planned"), status));
      list.appendChild(row);
    }
    card.appendChild(list);
    container.appendChild(card);
  }

  function renderRecentRecords(container, now) {
    const card = el("section", "mt-card mt-home-card mt-home-recent-card");
    card.appendChild(el("p", "mt-card-eyebrow", "SON KAYITLAR"));
    const heading = el("div", "mt-home-week-heading");
    heading.appendChild(el("h2", "", "Son çalışma kayıtları"));
    const all = button("Tüm kayıtlar", "mt-btn mt-btn-secondary");
    all.addEventListener("click", () => {
      const target = document.querySelector('#mt-shell [data-view="vardiya"]');
      if (target) target.click();
      window.setTimeout(() => {
        const tabs = [...document.querySelectorAll('#root nav button')];
        const recordsTab = tabs.find(node => node.textContent.replace(/\s+/g, " ").trim() === "Mesailer");
        if (recordsTab) recordsTab.click();
      }, 80);
    });
    heading.appendChild(all);
    card.appendChild(heading);

    const recent = records.filter(record => record.attended || record.extraHours > 0)
      .slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3);
    if (!recent.length) {
      card.appendChild(emptyBox("Henüz mesai kaydı yok.", "İlk çalışma kaydını Vardiyalarım bölümünden ekleyebilirsin.", "Vardiyaya git"));
      container.appendChild(card);
      return;
    }
    const list = el("div", "mt-home-recent-list");
    recent.forEach(record => {
      const row = el("div", "mt-home-recent-row");
      const d = new Date(record.date + "T12:00:00");
      const dateText = d.toLocaleDateString("tr-TR", { weekday: "short", day: "numeric", month: "short" });
      const info = resolveDay(record.date, new Map([[record.date, record]]));
      const main = el("div", "mt-home-recent-info");
      main.appendChild(el("strong", "", dateText));
      main.appendChild(el("span", "", info.label + (record.note ? " · " + record.note : "")));
      row.appendChild(main);
      const duration = record.workHours + record.extraHours;
      row.appendChild(el("strong", "mt-home-recent-duration", hours(duration)));
      row.appendChild(el("span", "mt-home-recent-status", record.attended ? "İşe gidildi" : "Ek mesai"));
      list.appendChild(row);
    });
    card.appendChild(list);
    container.appendChild(card);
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

    const grid = el("div", "mt-home-dashboard-grid");
    const mainColumn = el("div", "mt-home-main-column");
    const sideColumn = el("aside", "mt-home-side-column");
    renderTodayCard(mainColumn, now, byDate);
    renderWeekSchedule(mainColumn, now, byDate);
    renderRecentRecords(mainColumn, now);
    renderPeriodCard(sideColumn, current);
    if (current.hasData) renderChangeCard(sideColumn, current, previous);
    renderWeekChart(sideColumn, now, byDate);
    grid.append(mainColumn, sideColumn);
    body.appendChild(grid);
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
