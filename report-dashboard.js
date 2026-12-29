(() => {
  "use strict";
  if (window.__mesaiReportLoaded) return;
  window.__mesaiReportLoaded = true;
  if (!window.supabase?.createClient) return;

  const db = window.supabase.createClient(
    "https://dtimfuvwzfuidyggnuxu.supabase.co",
    "sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide"
  );

  const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const MS_DAY = 86400000;
  const MEAL_LUNCH_CAP = 535;

  let user = null;
  let state = "idle";
  let errorMsg = "";
  let records = [];
  let leaves = [];
  let holidays = [];
  let settings = { payrollStartDay: 10, monthlyTargetHours: 180, defaultWorkHours: 11 };
  let periods = [];
  let selectedKey = "";
  let calendarMonthKey = iso(new Date()).slice(0, 7);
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
    return d.toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric" });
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

  function decimal(value) {
    return Number(value || 0).toLocaleString("tr-TR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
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

  function shiftLabel(raw) {
    if (raw === "night") return "Gece";
    if (raw === "off") return "İzin";
    return "Gündüz";
  }

  function readSalary() {
    let salaryRaw = "";
    let multRaw = "";
    try {
      salaryRaw = localStorage.getItem("mesai_salary") || "";
      multRaw = localStorage.getItem("mesai_ot_mult") || "";
    } catch (_) {}
    const salary = num(salaryRaw, 0);
    const mult = num(multRaw, 1.5) || 1.5;
    return { salary: salary > 0 ? salary : 0, hasSalary: salary > 0, mult };
  }

  function periodStartFor(date, startDay) {
    const y = date.getFullYear();
    const m = date.getMonth();
    const day = date.getDate();
    return day >= startDay
      ? new Date(y, m, startDay, 12)
      : new Date(y, m - 1, startDay, 12);
  }

  function makePeriod(start, startDay) {
    const end = new Date(start.getFullYear(), start.getMonth() + 1, startDay - 1, 12);
    return {
      key: iso(start),
      start,
      end,
      startStr: iso(start),
      endStr: iso(end),
      label: shortDate(start) + " – " + shortDate(end),
      shortLabel: MONTHS[start.getMonth()] + " " + String(start.getFullYear()).slice(2)
    };
  }

  function buildPeriods(startDay) {
    const currentStart = periodStartFor(new Date(), startDay);
    const list = [];
    for (let i = 12; i >= 0; i--) {
      const start = new Date(
        currentStart.getFullYear(),
        currentStart.getMonth() - i,
        currentStart.getDate(),
        12
      );
      list.push(makePeriod(start, startDay));
    }
    return list;
  }

  function periodTarget(startStr, endStr, cfg) {
    const startDay = cfg.payrollStartDay;
    const target = cfg.monthlyTargetHours;
    const start = parseDate(startStr);
    const end = parseDate(endStr);
    if (!start || !end) return 0;
    let total = 0;
    let d = start;
    while (d <= end) {
      const monthStart = new Date(d.getFullYear(), d.getMonth(), startDay, 12);
      const p = d >= monthStart
        ? monthStart
        : new Date(d.getFullYear(), d.getMonth() - 1, startDay, 12);
      const pEnd = new Date(p.getFullYear(), p.getMonth() + 1, startDay - 1, 12);
      const daysInPeriod = Math.round((pEnd.getTime() - p.getTime()) / MS_DAY) + 1;
      if (daysInPeriod > 0) total += target / daysInPeriod;
      d = addDays(d, 1);
    }
    return total;
  }

  function holidayDeduction(startStr, endStr, holidayRows) {
    return holidayRows.reduce((sum, row) => {
      const date = String(row.holiday_date || "").slice(0, 10);
      if (!date || date < startStr || date > endStr) return sum;
      const d = parseDate(date);
      if (!d) return sum;
      const wd = d.getDay();
      if (wd < 1 || wd > 5) return sum;
      return sum + num(row.deduction_hours, 0);
    }, 0);
  }

  function paidLeaveHours(startStr, endStr) {
    try {
      const calculator = window.__paidLeaveHoursForRange || window.__annualLeaveHoursForRange;
      if (typeof calculator === "function") {
        return Number(calculator(startStr, endStr)) || 0;
      }
    } catch (_) {}
    return 0;
  }

  function leaveDatesInPeriod(startStr, endStr, leavesRows) {
    const dates = new Set();
    leavesRows.forEach((leave) => {
      const leaveStart = String(leave.start_date || "").slice(0, 10);
      const leaveEnd = String(leave.end_date || "").slice(0, 10);
      if (!leaveStart || !leaveEnd || leaveEnd < startStr || leaveStart > endStr) return;
      let d = parseDate(leaveStart > startStr ? leaveStart : startStr);
      const last = parseDate(leaveEnd < endStr ? leaveEnd : endStr);
      if (!d || !last) return;
      while (d <= last) {
        dates.add(iso(d));
        d = addDays(d, 1);
      }
    });
    return dates;
  }

  function calculatePeriod(period, data) {
    const cfg = data.settings || {};
    const recordsData = data.records || [];
    const leavesData = data.leaves || [];
    const holidayRows = data.holidays || [];
    const salary = data.salary || readSalary();
    const startStr = period.startStr;
    const endStr = period.endStr;
    const inRange = recordsData.filter((r) => r.date >= startStr && r.date <= endStr);
    const target = periodTarget(startStr, endStr, cfg);
    const holidayDed = holidayDeduction(startStr, endStr, holidayRows);
    const leaveHours = paidLeaveHours(startStr, endStr);

    let workHours = 0;
    let extraHours = 0;
    let mealTotal = 0;
    let mealLunch = 0;
    let workedDays = 0;
    let dayCount = 0;
    let nightCount = 0;
    let weekendCount = 0;
    const leaveDates = leaveDatesInPeriod(startStr, endStr, leavesData);

    inRange.forEach((r) => {
      const d = parseDate(r.date);
      const mealCategories = r.lunchAllowance + r.eveningAllowance + r.nightAllowance;
      const recordedMeal = mealCategories > 0 ? mealCategories : r.mealAllowance;
      mealTotal += recordedMeal;
      if (r.shiftRaw === "day" && d && d.getDay() >= 1 && d.getDay() <= 5) {
        mealLunch += r.lunchAllowance > 0 ? r.lunchAllowance : Math.min(MEAL_LUNCH_CAP, recordedMeal);
      }
      if (r.attended) {
        workHours += r.workHours;
        extraHours += r.extraHours;
        if (r.shiftRaw !== "off" || r.workHours > 0 || r.extraHours > 0) workedDays++;
      }
      if (r.shiftRaw === "off") {
        leaveDates.add(r.date);
        return;
      }
      if (!d) return;
      const wd = d.getDay();
      if (wd === 0 || wd === 6) weekendCount++;
      else if (r.shiftRaw === "night") nightCount++;
      else dayCount++;
    });

    const mealOther = mealTotal - mealLunch;
    const leaveCount = leaveDates.size;
    const totalHours = workHours + extraHours;
    const balance = totalHours + leaveHours - (target - holidayDed);
    const overtime = Math.max(0, balance);
    const remaining = Math.max(0, -balance);
    const monthlyTarget = Number(cfg.monthlyTargetHours) || 0;
    const hourly = monthlyTarget > 0 ? salary.salary / monthlyTarget : 0;
    const overtimePay = overtime * hourly * salary.mult;
    const estimatedSalary = salary.hasSalary ? salary.salary + overtimePay : null;
    const totalEarnings = salary.hasSalary ? salary.salary + overtimePay + mealTotal : null;
    const hasData = inRange.length > 0 || leaveCount > 0;

    return {
      period,
      inRange,
      target,
      holidayDed,
      leaveHours,
      workHours,
      extraHours,
      totalHours,
      mealTotal,
      mealLunch,
      mealOther,
      workedDays,
      dayCount,
      nightCount,
      weekendCount,
      leaveCount,
      balance,
      overtime,
      remaining,
      salary,
      overtimePay,
      estimatedSalary,
      totalEarnings,
      hasData
    };
  }

  function periodMetrics(period) {
    return calculatePeriod(period, {
      records,
      leaves,
      holidays,
      settings,
      salary: readSalary()
    });
  }

  function csvCell(value) {
    if (window.MesaiCsv) return window.MesaiCsv.cell(value);
    return '"' + String(value === null || value === undefined ? "" : value).replace(/"/g, '""') + '"';
  }

  function csvLine(cells) {
    if (window.MesaiCsv) return window.MesaiCsv.line(cells);
    return cells.map(csvCell).join(";");
  }

  function downloadCsv(current, previous) {
    const lines = [];
    lines.push(csvLine(["Başlık", "Değer"]));
    lines.push(csvLine(["Dönem", current.period.label]));
    lines.push(csvLine(["Dönem başlangıcı", trDate(current.period.startStr)]));
    lines.push(csvLine(["Dönem bitişi", trDate(current.period.endStr)]));
    lines.push(csvLine(["Çalışılan gün", String(current.workedDays)]));
    lines.push(csvLine(["Gündüz vardiyası", String(current.dayCount)]));
    lines.push(csvLine(["Gece vardiyası", String(current.nightCount)]));
    lines.push(csvLine(["Hafta sonu vardiyası", String(current.weekendCount)]));
    lines.push(csvLine(["İzin günü", String(current.leaveCount)]));
    lines.push(csvLine(["Çalışılan saat", decimal(current.workHours)]));
    lines.push(csvLine(["Ek vardiya saati", decimal(current.extraHours)]));
    lines.push(csvLine(["Toplam saat", decimal(current.totalHours)]));
    lines.push(csvLine(["Hedef saat", decimal(current.target)]));
    lines.push(csvLine(["Fazla mesai", decimal(current.overtime)]));
    lines.push(csvLine(["Kalan saat", decimal(current.remaining)]));
    lines.push(csvLine([
      "Tahmini maaş",
      current.estimatedSalary === null ? "" : decimal(current.estimatedSalary)
    ]));
    lines.push(csvLine(["Yemek ücreti", decimal(current.mealTotal)]));
    const mealLunchTotal = current.inRange.reduce((n, r) => n + r.lunchAllowance, 0);
    const mealEveningTotal = current.inRange.reduce((n, r) => n + r.eveningAllowance, 0);
    const mealNightTotal = current.inRange.reduce((n, r) => n + r.nightAllowance, 0);
    lines.push(csvLine(["Öğle yemek", decimal(mealLunchTotal)]));
    lines.push(csvLine(["Akşam yemek", decimal(mealEveningTotal)]));
    lines.push(csvLine(["Gece yemek", decimal(mealNightTotal)]));
    lines.push(csvLine(["Sınıflandırılmamış yemek", decimal(Math.max(0, current.mealTotal - mealLunchTotal - mealEveningTotal - mealNightTotal))]));
    lines.push(csvLine([
      "Tahmini kazanç",
      current.totalEarnings === null ? "" : decimal(current.totalEarnings)
    ]));
    if (previous && previous.hasData) {
      lines.push(csvLine(["Önceki dönem toplam saat", decimal(previous.totalHours)]));
      lines.push(csvLine(["Saat farkı", decimal(current.totalHours - previous.totalHours)]));
      if (current.totalEarnings !== null && previous.totalEarnings !== null) {
        lines.push(csvLine(["Önceki dönem tahmini kazanç", decimal(previous.totalEarnings)]));
        lines.push(csvLine(["Kazanç farkı", decimal(current.totalEarnings - previous.totalEarnings)]));
      }
    }
    lines.push("");
    lines.push(csvLine([
      "Tarih",
      "Vardiya",
      "Çalışma saati",
      "Ek vardiya saati",
      "Öğle yemek (TL)",
      "Akşam yemek (TL)",
      "Gece yemek (TL)",
      "Toplam yemek (TL)",
      "İşe gidildi",
      "Not"
    ]));
    current.inRange
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .forEach((r) => {
        lines.push(csvLine([
          trDate(r.date),
          shiftLabel(r.shiftRaw),
          decimal(r.workHours),
          decimal(r.extraHours),
          decimal(r.lunchAllowance),
          decimal(r.eveningAllowance),
          decimal(r.nightAllowance),
          decimal(r.mealAllowance),
          r.attended ? "Evet" : "Hayır",
          r.note || ""
        ]));
      });

    const csv = "\uFEFF" + lines.join("\r\n") + "\r\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download =
      "mesai-raporu-" +
      current.period.start.getFullYear() +
      "-" +
      String(current.period.start.getMonth() + 1).padStart(2, "0") +
      ".csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function statBox(label, value, valueClass, note, extraClass) {
    const box = el("div", "mt-rep-stat" + (extraClass ? " " + extraClass : ""));
    box.appendChild(el("small", "", label));
    box.appendChild(el("b", valueClass || "", value));
    if (note) box.appendChild(el("span", "mt-rep-stat-note", note));
    return box;
  }

  function renderFilterCard(container) {
    const card = el("section", "mt-card mt-report-card");
    card.appendChild(el("p", "mt-card-eyebrow", "RAPORLAR"));
    card.appendChild(el("h2", "", "Mesai Raporu"));
    card.appendChild(
      el("p", "mt-card-text", "Maaş dönemi raporunu, önceki dönem farkını ve yıl özetini burada gör.")
    );

    const filter = el("div", "mt-rep-filter");
    const label = el("label", "mt-rep-filter-label", "Maaş dönemi");
    const select = el("select", "mt-rep-select");
    select.id = "mt-rep-period";
    select.setAttribute("aria-label", "Maaş dönemi seç");
    const options = periods.slice(1).reverse();
    const currentKey = periods[periods.length - 1].key;
    options.forEach((p) => {
      const option = el("option", "", p.label + (p.key === currentKey ? " (Bu dönem)" : ""));
      option.value = p.key;
      select.appendChild(option);
    });
    select.value = selectedKey;
    select.addEventListener("change", () => {
      selectedKey = select.value;
      renderAll();
    });
    label.appendChild(select);
    filter.appendChild(label);

    const endDayText =
      settings.payrollStartDay === 1
        ? "ayın son günü"
        : "ertesi ayın " + (settings.payrollStartDay - 1) + ". günü";
    filter.appendChild(
      el(
        "p",
        "mt-rep-note",
        "Maaş dönemi her ayın " +
          settings.payrollStartDay +
          ". günü başlar, " +
          endDayText +
          " biter."
      )
    );
    card.appendChild(filter);
    container.appendChild(card);
  }

  function renderMonthlyCard(container, current, previous) {
    const card = el("section", "mt-card mt-report-card");
    card.appendChild(el("p", "mt-card-eyebrow", "MAAŞ DÖNEMİ DÖKÜMÜ"));
    card.appendChild(el("h2", "", current.period.label));

    if (!current.hasData) {
      const empty = el("div", "mt-rep-empty");
      empty.appendChild(el("p", "", "Bu dönem için kayıt yok."));
      card.appendChild(empty);
      container.appendChild(card);
      return;
    }

    const stats = el("div", "mt-rep-stats");
    const estimatedNote = current.salary.hasSalary
      ? "Maaş + fazla mesai"
      : "Aylık maaş bilgisi tanımlı değil";
    stats.appendChild(statBox("Çalışılan gün", current.workedDays + " gün", "", ""));
    stats.appendChild(
      statBox(
        "Toplam saat",
        hours(current.totalHours),
        "",
        "Çalışılan " + hours(current.workHours) + " + ek " + hours(current.extraHours)
      )
    );
    stats.appendChild(
      statBox(
        "Hedef saat",
        hours(current.target),
        "",
        current.holidayDed > 0
          ? "Tatil kesintisi sonrası hedef " + hours(Math.max(0, current.target - current.holidayDed))
          : "Aylık hedef"
      )
    );
    stats.appendChild(
      statBox(
        "Fazla mesai",
        hours(current.overtime),
        current.overtime > 0 ? "is-good" : "",
        current.overtime > 0 ? "Hedefin üstünde" : "Hedef aşılmadı"
      )
    );
    stats.appendChild(
      statBox(
        "Kalan saat",
        hours(current.remaining),
        current.remaining > 0 ? "is-warn" : "",
        current.remaining > 0 ? "Hedefe kalan" : "Kalan yok"
      )
    );
    stats.appendChild(
      statBox(
        "Tahmini maaş",
        current.estimatedSalary === null ? "Maaş bilgisi yok" : money(current.estimatedSalary),
        "",
        estimatedNote,
        current.estimatedSalary === null ? "is-muted" : ""
      )
    );
    stats.appendChild(
      statBox(
        "Yemek ücreti",
        money(current.mealTotal),
        "",
        "Öğle " + money(current.mealLunch) + " · diğer " + money(current.mealOther)
      )
    );
    stats.appendChild(
      statBox(
        "Tahmini kazanç",
        current.totalEarnings === null ? "Maaş bilgisi yok" : money(current.totalEarnings),
        "",
        "Maaş + fazla mesai + yemek",
        current.totalEarnings === null ? "is-muted" : ""
      )
    );
    card.appendChild(stats);

    card.appendChild(
      el(
        "p",
        "mt-rep-note",
        "Fazla mesai hesabı: toplam saat + ücretli izin (" +
          hours(current.leaveHours) +
          ") - hedef (" +
          hours(current.target) +
          ") + tatil kesintisi (" +
          hours(current.holidayDed) +
          ")."
      )
    );

    card.appendChild(el("h3", "mt-rep-section-title", "Vardiya tipi dağılımı"));
    const dist = el("div", "mt-rep-dist");
    const distItems = [
      ["Gündüz", current.dayCount, "is-day"],
      ["Gece", current.nightCount, "is-night"],
      ["Hafta sonu", current.weekendCount, "is-weekend"],
      ["İzin", current.leaveCount, "is-leave"]
    ];
    distItems.forEach(([label, count, cls]) => {
      const box = el("div", "mt-rep-dist-box " + cls);
      box.appendChild(el("small", "", label));
      box.appendChild(el("b", "", count + " gün"));
      dist.appendChild(box);
    });
    card.appendChild(dist);
    card.appendChild(
      el("p", "mt-rep-note", "Dağılım kayıtlı vardiya günlerini ve planlı izin günlerini sayar.")
    );

    const actions = el("div", "mt-rep-actions");
    const csv = button("CSV olarak indir", "mt-btn mt-btn-primary");
    csv.id = "mt-rep-csv";
    csv.addEventListener("click", () => downloadCsv(current, previous));
    actions.appendChild(csv);
    card.appendChild(actions);

    const fileYear = current.period.start.getFullYear();
    const fileMonth = String(current.period.start.getMonth() + 1).padStart(2, "0");
    card.appendChild(
      el("p", "mt-rep-note", "Dosya adı: mesai-raporu-" + fileYear + "-" + fileMonth + ".csv")
    );

    container.appendChild(card);
  }

  function comparisonBox(title, currentText, previousText, diffText, diffClass, note) {
    const box = el("div", "mt-rep-compare-box");
    box.appendChild(el("h4", "", title));
    const rows = [
      ["Bu dönem", currentText, ""],
      ["Önceki dönem", previousText, ""],
      ["Fark", diffText, diffClass || ""]
    ];
    rows.forEach(([label, value, cls]) => {
      const row = el("div", "mt-rep-compare-row");
      row.appendChild(el("span", "", label));
      row.appendChild(el("b", cls, value));
      box.appendChild(row);
    });
    if (note) box.appendChild(el("p", "mt-rep-note", note));
    return box;
  }

  function renderComparisonCard(container, current, previous) {
    const card = el("section", "mt-card mt-report-card");
    card.appendChild(el("p", "mt-card-eyebrow", "KARŞILAŞTIRMA"));
    card.appendChild(el("h2", "", "Önceki Dönemle Fark"));

    if (!previous || !previous.hasData) {
      const empty = el("div", "mt-rep-empty");
      empty.appendChild(el("p", "", "Önceki dönem için kayıt yok. Karşılaştırma gösterilemiyor."));
      card.appendChild(empty);
      container.appendChild(card);
      return;
    }

    card.appendChild(
      el("p", "mt-rep-note", "Önceki dönem: " + previous.period.label)
    );

    const grid = el("div", "mt-rep-compare-grid");
    const hoursDiff = current.totalHours - previous.totalHours;
    const hoursClass = hoursDiff > 0 ? "is-good" : hoursDiff < 0 ? "is-warn" : "";
    grid.appendChild(
      comparisonBox(
        "Toplam saat",
        hours(current.totalHours),
        hours(previous.totalHours),
        signedHours(hoursDiff),
        hoursClass
      )
    );

    const hasEarnings =
      current.totalEarnings !== null && previous.totalEarnings !== null;
    const earningsDiff = hasEarnings
      ? current.totalEarnings - previous.totalEarnings
      : null;
    const earningsClass =
      earningsDiff === null
        ? ""
        : earningsDiff > 0
          ? "is-good"
          : earningsDiff < 0
            ? "is-warn"
            : "";
    grid.appendChild(
      comparisonBox(
        "Tahmini kazanç",
        current.totalEarnings === null ? "Maaş bilgisi yok" : money(current.totalEarnings),
        previous.totalEarnings === null ? "Maaş bilgisi yok" : money(previous.totalEarnings),
        earningsDiff === null ? "—" : signedMoney(earningsDiff),
        earningsClass,
        hasEarnings ? "" : "Kazanç farkı için iki dönemde de aylık maaş bilgisi gerekli."
      )
    );
    card.appendChild(grid);
    container.appendChild(card);
  }

  function renderYearSummary(container) {
    const card = el("section", "mt-card mt-report-card");
    card.appendChild(el("p", "mt-card-eyebrow", "YIL ÖZETİ"));
    card.appendChild(el("h2", "", "Son 12 Maaş Dönemi"));

    const summaryPeriods = periods.slice(-12);
    const metrics = summaryPeriods.map(periodMetrics);
    const anyData = metrics.some((m) => m.hasData);

    if (!anyData) {
      const empty = el("div", "mt-rep-empty");
      empty.appendChild(el("p", "", "Son 12 dönemde kayıt yok."));
      card.appendChild(empty);
      container.appendChild(card);
      return;
    }

    const maxHours = Math.max(
      1,
      ...metrics.map((m) => (m.hasData ? m.totalHours : 0)),
      ...metrics.map((m) => m.target)
    );

    const scroll = el("div", "mt-rep-chart-scroll");
    const chart = el("div", "mt-rep-chart");
    chart.setAttribute("role", "img");
    chart.setAttribute("aria-label", "Son 12 maaş dönemi toplam saat çubuk grafiği");
    metrics.forEach((m) => {
      const col = el("div", "mt-rep-chart-col");
      col.appendChild(
        el(
          "span",
          "mt-rep-chart-val",
          m.hasData ? Number(m.totalHours).toLocaleString("tr-TR", { maximumFractionDigits: 0 }) : "—"
        )
      );
      const track = el("div", "mt-rep-chart-track");
      if (m.hasData) {
        const bar = el(
          "span",
          "mt-rep-chart-bar" + (m.balance >= 0 ? " is-over" : " is-under")
        );
        const pct = Math.max(2, Math.min(100, (m.totalHours / maxHours) * 100));
        bar.style.height = pct + "%";
        bar.title =
          m.period.label +
          ": " +
          hours(m.totalHours) +
          " · " +
          (m.balance >= 0 ? "Fazla " + hours(m.overtime) : "Eksik " + hours(m.remaining)) +
          " · " +
          (m.totalEarnings === null ? "Maaş bilgisi yok" : money(m.totalEarnings));
        bar.setAttribute("aria-label", bar.title);
        track.appendChild(bar);
      } else {
        track.appendChild(el("span", "mt-rep-chart-none"));
      }
      col.appendChild(track);
      col.appendChild(el("span", "mt-rep-chart-label", m.period.shortLabel));
      chart.appendChild(col);
    });
    scroll.appendChild(chart);
    card.appendChild(scroll);

    const legend = el("div", "mt-rep-legend");
    const over = el("span");
    over.appendChild(el("i", "is-over"));
    over.appendChild(document.createTextNode("Fazla mesai"));
    const under = el("span");
    under.appendChild(el("i", "is-under"));
    under.appendChild(document.createTextNode("Eksik saat"));
    legend.appendChild(over);
    legend.appendChild(under);
    card.appendChild(legend);
    card.appendChild(
      el("p", "mt-rep-note", "Çubuk yüksekliği toplam saati gösterir. Hedef aylık 180 saattir.")
    );

    const wrap = el("div", "mt-rep-table-wrap");
    const table = el("table", "mt-rep-table");
    const thead = el("thead");
    const headRow = el("tr");
    ["Dönem", "Toplam saat", "Fazla / eksik", "Tahmini kazanç"].forEach((label) => {
      headRow.appendChild(el("th", "", label));
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    const tbody = el("tbody");
    metrics
      .slice()
      .reverse()
      .forEach((m) => {
        const tr = el("tr", m.period.key === selectedKey ? "is-selected" : "");
        tr.appendChild(el("td", "is-period", m.period.label + (m.period.key === periods[periods.length - 1].key ? " (Bu dönem)" : "")));
        tr.appendChild(el("td", "", m.hasData ? hours(m.totalHours) : "—"));
        tr.appendChild(
          el(
            "td",
            m.balance > 0 ? "is-good" : m.balance < 0 ? "is-warn" : "",
            m.hasData
              ? m.balance >= 0
                ? "Fazla " + hours(m.overtime)
                : "Eksik " + hours(m.remaining)
              : "—"
          )
        );
        tr.appendChild(
          el(
            "td",
            "",
            m.hasData
              ? m.totalEarnings === null
                ? "Maaş bilgisi yok"
                : money(m.totalEarnings)
              : "—"
          )
        );
        tbody.appendChild(tr);
      });
    table.appendChild(tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);

    container.appendChild(card);
  }

  function renderCalendarMonthCard(container) {
    const card = el("section", "mt-card mt-report-card");
    card.appendChild(el("p", "mt-card-eyebrow", "TAKVİM AYI RAPORU"));
    card.appendChild(el("h2", "", "Aylık rapor · Takvim ayı"));
    card.appendChild(el("p", "mt-card-text", "Bu rapor ayın 1'i ile son günü arasındaki kayıtları gösterir. Maaş dönemi raporundan ayrıdır."));
    const filter = el("div", "mt-rep-filter");
    const label = el("label", "mt-rep-filter-label", "Takvim ayı");
    const monthInput = el("input", "mt-rep-select");
    monthInput.type = "month";
    monthInput.value = calendarMonthKey;
    monthInput.setAttribute("aria-label", "Takvim ayı seç");
    monthInput.addEventListener("change", () => {
      if (/^\\d{4}-\\d{2}$/.test(monthInput.value)) {
        calendarMonthKey = monthInput.value;
        renderAll();
      }
    });
    label.appendChild(monthInput);
    filter.appendChild(label);
    card.appendChild(filter);
    const [year, month] = calendarMonthKey.split("-").map(Number);
    const start = new Date(year, month - 1, 1, 12);
    const end = new Date(year, month, 0, 12);
    const period = { key: "calendar-" + calendarMonthKey, start, end, startStr: iso(start), endStr: iso(end), label: start.toLocaleDateString("tr-TR", { month: "long", year: "numeric" }) };
    const metrics = calculatePeriod(period, { records, leaves, holidays, settings: { ...settings, payrollStartDay: 1 }, salary: readSalary() });
    const stats = el("div", "mt-rep-stats");
    stats.appendChild(statBox("Çalışılan saat", hours(metrics.workHours), "", ""));
    stats.appendChild(statBox("Ek vardiya", hours(metrics.extraHours), "", ""));
    stats.appendChild(statBox("Ücretli izin katkısı", hours(metrics.leaveHours), "", "Hedefe eklenen 7,5 saatlik izinler"));
    stats.appendChild(statBox("Hedefe sayılan toplam", hours(metrics.totalHours + metrics.leaveHours), "", ""));
    stats.appendChild(statBox("Aylık hedef", hours(metrics.target - metrics.holidayDed), "", "Resmî tatil indirimi sonrası"));
    stats.appendChild(statBox("Fazla / eksik", metrics.balance >= 0 ? "Fazla " + hours(metrics.overtime) : "Eksik " + hours(metrics.remaining), metrics.balance >= 0 ? "is-good" : "is-warn", ""));
    stats.appendChild(statBox("Yemek toplamı", money(metrics.mealTotal), "", "Öğle " + money(metrics.inRange.reduce((n,x)=>n+x.lunchAllowance,0)) + " · Akşam " + money(metrics.inRange.reduce((n,x)=>n+x.eveningAllowance,0)) + " · Gece " + money(metrics.inRange.reduce((n,x)=>n+x.nightAllowance,0)) + " · Sınıflandırılmamış " + money(Math.max(0, metrics.mealTotal - metrics.inRange.reduce((n,x)=>n+x.lunchAllowance+x.eveningAllowance+x.nightAllowance,0)))));
    card.appendChild(stats);
    const chart = el("div", "mt-rep-note");
    const denominator = Math.max(1, metrics.target - metrics.holidayDed);
    const pct = Math.max(0, Math.min(100, ((metrics.totalHours + metrics.leaveHours) / denominator) * 100));
    chart.textContent = "Aylık hedef ilerlemesi: %" + pct.toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " · " + hours(metrics.totalHours + metrics.leaveHours) + " / " + hours(denominator);
    const track = el("div", "mt-rep-chart-track");
    track.style.height = "12px";
    track.style.marginTop = "8px";
    const bar = el("span", "mt-rep-chart-bar " + (metrics.balance >= 0 ? "is-over" : "is-under"));
    bar.style.width = pct + "%";
    bar.style.height = "100%";
    track.appendChild(bar);
    chart.appendChild(track);
    card.appendChild(chart);
    const exportButton = button("Bu takvim ayını CSV indir", "mt-btn mt-btn-secondary");
    exportButton.addEventListener("click", () => downloadCsv(metrics, null));
    card.appendChild(exportButton);
    container.appendChild(card);
  }

  function renderPdfButton(container, current, previous) {
    const card = el("section", "mt-card mt-report-card mt-report-export-card");
    card.appendChild(el("p", "mt-card-eyebrow", "RAPOR ÇIKTISI"));
    card.appendChild(el("h2", "", "PDF raporu"));
    card.appendChild(el("p", "mt-card-text", "Seçili maaş döneminin mesai, fazla mesai, yemek ve tahmini kazanç özetini PDF olarak kaydet."));
    const exportButton = button("PDF olarak indir / yazdır", "mt-btn mt-btn-primary");
    exportButton.addEventListener("click", () => {
      const rows = [
        ["Dönem", current.period.label],
        ["Çalışılan gün", current.workedDays + " gün"],
        ["Gündüz vardiyası", current.dayCount],
        ["Gece vardiyası", current.nightCount],
        ["Hafta sonu vardiyası", current.weekendCount],
        ["İzin günü", current.leaveCount],
        ["Çalışılan saat", hours(current.workHours)],
        ["Ek vardiya saati", hours(current.extraHours)],
        ["Toplam saat", hours(current.totalHours)],
        ["Hedef saat", hours(current.target)],
        ["Fazla mesai", hours(current.overtime)],
        ["Kalan saat", hours(current.remaining)],
        ["Tahmini maaş", current.estimatedSalary === null ? "Maaş bilgisi yok" : money(current.estimatedSalary)],
        ["Yemek ücreti", money(current.mealTotal)],
        ["Tahmini kazanç", current.totalEarnings === null ? "Hesaplanamadı" : money(current.totalEarnings)]
      ];
      const safe = (value) => String(value ?? "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
      const popup = window.open("", "_blank");
      if (!popup) {
        window.alert("PDF penceresi engellendi. Tarayıcıda açılır pencerelere izin verip tekrar deneyin.");
        return;
      }
      const tableRows = rows.map((row) => "<tr><th>" + safe(row[0]) + "</th><td>" + safe(row[1]) + "</td></tr>").join("");
      popup.document.open();
      popup.document.write("<!doctype html><html lang='tr'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Mesai Takip - " + safe(current.period.label) + "</title><style>body{font:15px/1.5 Arial,sans-serif;color:#172033;margin:32px}h1{font-size:22px;margin:0 0 6px}p{color:#526174;margin:0 0 22px}table{width:100%;border-collapse:collapse}th,td{padding:11px 12px;border-bottom:1px solid #dce3eb;text-align:left}th{width:55%;font-weight:600;background:#f7f9fc}@page{size:A4;margin:16mm}@media print{body{margin:0}}</style></head><body><h1>Mesai Takip - Maaş Dönemi Raporu</h1><p>" + safe(current.period.label) + " · Oluşturulma: " + safe(new Date().toLocaleString("tr-TR")) + "</p><table>" + tableRows + "</table><script>window.addEventListener('load',function(){setTimeout(function(){window.print()},250)})<\/script></body></html>");
      popup.document.close();
    });
    card.appendChild(exportButton);
    container.appendChild(card);
  }

  function renderAll() {
    if (!root) return;
    const body = root.querySelector("#mt-rep-body");
    if (!body) return;
    body.textContent = "";

    if (state === "loading" || state === "idle") {
      const card = el("section", "mt-card mt-report-card");
      card.appendChild(el("p", "mt-card-text", "Rapor verileri yükleniyor…"));
      body.appendChild(card);
      return;
    }

    if (state === "error") {
      const card = el("section", "mt-card mt-report-card");
      card.appendChild(el("p", "mt-card-eyebrow", "RAPORLAR"));
      card.appendChild(el("h2", "", "Rapor verileri yüklenemedi"));
      card.appendChild(
        el("p", "mt-card-text mt-rep-error", errorMsg || "Rapor verileri yüklenemedi.")
      );
      const retry = button("Tekrar dene", "mt-btn mt-btn-primary");
      retry.addEventListener("click", () => refreshData());
      card.appendChild(retry);
      body.appendChild(card);
      return;
    }

    const currentKey = periods.some((p) => p.key === selectedKey)
      ? selectedKey
      : periods[periods.length - 1].key;
    selectedKey = currentKey;
    const selectedIdx = periods.findIndex((p) => p.key === selectedKey);
    const current = periodMetrics(periods[selectedIdx]);
    const previous = selectedIdx > 0 ? periodMetrics(periods[selectedIdx - 1]) : null;

    renderFilterCard(body);
    renderCalendarMonthCard(body);
    renderMonthlyCard(body, current, previous);
    renderPdfButton(body, current, previous);
    if (current.hasData) renderComparisonCard(body, current, previous);
    renderYearSummary(body);
  }

  function ensureMounted() {
    const extra = document.getElementById("mt-shell-extra");
    if (!user || !extra) {
      if (root && !root.isConnected) root = null;
      return false;
    }
    if (!root || !root.isConnected || root.parentElement !== extra) {
      root = el("section", "mt-report");
      root.id = "mt-report-dashboard";
      root.dataset.panel = "raporlar";
      root.hidden = document.body.dataset.mtView !== "raporlar";
      const body = el("div");
      body.id = "mt-rep-body";
      root.appendChild(body);
      extra.appendChild(root);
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
      const now = new Date();
      const minDate = iso(new Date(now.getFullYear(), now.getMonth() - 14, 1, 12));
      const maxDate = iso(new Date(now.getFullYear(), now.getMonth() + 2, 0, 12));
      const [settingsRes, shiftsRes, leavesRes, holidaysRes] = await Promise.all([
        db
          .from("user_settings")
          .select("payroll_start_day,monthly_target_hours,default_work_hours")
          .eq("user_id", user.id)
          .maybeSingle(),
        db
          .from("shift_days")
          .select("work_date,shift_type,work_duration_hours,extra_shift_hours,extra_shift_type,attended,meal_allowance,lunch_allowance,evening_allowance,night_allowance,note")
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

      const rowSettings = settingsRes.data || {};
      const startDayRaw = num(rowSettings.payroll_start_day, 10);
      const targetRaw = num(rowSettings.monthly_target_hours, 180);
      const defaultRaw = num(rowSettings.default_work_hours, 11);
      settings = {
        payrollStartDay: Math.min(28, Math.max(1, Math.trunc(startDayRaw) || 10)),
        monthlyTargetHours: targetRaw > 0 ? targetRaw : 180,
        defaultWorkHours: defaultRaw > 0 ? defaultRaw : 11
      };

      records = (shiftsRes.data || [])
        .map((row) => ({
          date: String(row.work_date || "").slice(0, 10),
          shiftRaw:
            row.shift_type === "night" ? "night" : row.shift_type === "off" ? "off" : "day",
          workHours:
            row.work_duration_hours === null || row.work_duration_hours === undefined
              ? settings.defaultWorkHours
              : num(row.work_duration_hours, settings.defaultWorkHours),
          extraHours:
            row.extra_shift_hours === null || row.extra_shift_hours === undefined
              ? 0
              : num(row.extra_shift_hours, 0),
          mealAllowance:
            row.meal_allowance === null || row.meal_allowance === undefined
              ? 0
              : num(row.meal_allowance, 0),
          lunchAllowance: num(row.lunch_allowance, 0),
          eveningAllowance: num(row.evening_allowance, 0),
          nightAllowance: num(row.night_allowance, 0),
          attended: !!row.attended,
          note: row.note ? String(row.note) : ""
        }))
        .filter((row) => row.date);

      leaves = leavesRes.data || [];
      holidays = holidaysRes.data || [];
      periods = buildPeriods(settings.payrollStartDay);
      if (!periods.some((p) => p.key === selectedKey)) {
        selectedKey = periods[periods.length - 1].key;
      }
      state = "ready";
      errorMsg = "";
    } catch (err) {
      if (token !== loadToken) return;
      state = "error";
      errorMsg = err && err.message ? err.message : "Rapor verileri yüklenemedi.";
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
      periods = [];
      selectedKey = "";
      state = "idle";
      errorMsg = "";
      loadToken++;
      if (root) {
        root.remove();
        root = null;
      }
      return;
    }
    const changed = !user || user.id !== nextUser.id;
    user = nextUser;
    if (changed) {
      records = [];
      leaves = [];
      holidays = [];
      periods = [];
      selectedKey = "";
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
      root &&
      root.isConnected &&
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
      if (user && document.body.dataset.mtView === "raporlar") {
        ensureMounted();
        refreshData();
      }
    }).observe(document.body, { attributes: true, attributeFilter: ["data-mt-view"] });
  } catch (_) {}

  window.__mesaiReportEngine = {
    calculatePeriod,
    buildPeriods,
    periodStartFor,
    readSalary
  };

  ensureMounted();
})();
