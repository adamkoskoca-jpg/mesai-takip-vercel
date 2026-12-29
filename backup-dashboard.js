(() => {
  "use strict";
  if (window.__mesaiBackupViewLoaded) return;
  window.__mesaiBackupViewLoaded = true;
  if (!window.supabase?.createClient) return;

  const SUPABASE_URL = "https://dtimfuvwzfuidyggnuxu.supabase.co";
  const SUPABASE_KEY = "sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide";
  const BACKUP_VERSION = 1;
  const BACKUP_FORMAT = "mesai-takip-yedek";
  const LAST_BACKUP_PREFIX = "mesai-yedek-son-tarih-v1:";
  const AUTO_BACKUP_BUCKET = "mesai-auto-backups";
  const AUTO_BACKUP_PREFIX = "mesai-otomatik-yedek-v1:";
  const MS_DAY = 86400000;
  const MAX_FILE_BYTES = 5 * 1024 * 1024;
  const PAGE_SIZE = 1000;

  const SETTINGS_NUM = ["payroll_start_day", "monthly_target_hours", "default_work_hours", "schedule_break_minutes", "cycle_anchor_shift"];
  const SETTINGS_STR = ["schedule_model", "schedule_start_date", "cycle_anchor_date", "day_shift_start", "day_shift_end", "night_shift_start", "night_shift_end"];
  const SETTINGS_LIST = SETTINGS_NUM.concat(SETTINGS_STR, ["schedule_workdays", "schedule_pattern"]);
  const SHIFT_TYPES = ["day", "night", "off"];
  const LEAVE_TYPES = ["annual", "excuse", "unpaid", "other", "sick"];
  const SHIFT_LABELS = { day: "Gündüz", night: "Gece", off: "İzin" };

  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  let user = null;
  let root = null;
  let mountTimer = null;
  let loadedFor = null;

  let lastBackupEl = null;
  let cloudBackupStatusEl = null;
  let autoBackupStartedFor = null;
  let backupBtn = null;
  let backupStatus = null;

  let fileInput = null;
  let restoreStatus = null;
  let previewBox = null;
  let conflictBox = null;
  let conflictSkip = null;
  let conflictOverwrite = null;
  let confirmBtn = null;
  let cancelBtn = null;

  let exportShiftsBtn = null;
  let exportFinanceBtn = null;
  let exportStatus = null;

  let busyBackup = false;
  let busyRestore = false;
  let busyExport = false;
  let pendingRestore = null;
  let pendingPreview = null;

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

  function iso(d) {
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }

  function setStatus(node, text, kind) {
    if (!node) return;
    node.textContent = text || "";
    node.className =
      "mt-backup-status" + (kind === "ok" ? " is-ok" : kind === "warn" ? " is-warn" : kind === "error" ? " is-error" : "");
  }

  function isObject(value) {
    return !!value && typeof value === "object" && !Array.isArray(value);
  }

  function validDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parts = value.split("-").map(Number);
    const d = new Date(parts[0], parts[1] - 1, parts[2], 12);
    return d.getFullYear() === parts[0] && d.getMonth() === parts[1] - 1 && d.getDate() === parts[2];
  }

  function validTime(value) {
    return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
  }

  function money(value) {
    return Number(value || 0).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
  }

  function cleanText(value) {
    return typeof value === "string" ? value.trim() : "";
  }

  function validateSettings(raw) {
    if (raw === undefined || raw === null) return { value: {} };
    if (!isObject(raw)) return { error: "Ayarlar bölümü bir nesne olmalı." };
    const out = {};
    for (const key of SETTINGS_LIST) {
      if (!Object.prototype.hasOwnProperty.call(raw, key)) continue;
      const value = raw[key];
      if (value === null || value === undefined) continue;
      if (SETTINGS_NUM.includes(key)) {
        if (typeof value !== "number" || !Number.isFinite(value)) return { error: "Ayar alanı sayı olmalı: " + key + "." };
        if (key === "payroll_start_day" && (!Number.isInteger(value) || value < 1 || value > 31)) {
          return { error: "Maaş günü 1 ile 31 arasında tam sayı olmalı." };
        }
        if (key === "cycle_anchor_shift" && ![1, 2, 3].includes(value)) {
          return { error: "Vardiya başlangıç değeri 1, 2 veya 3 olmalı." };
        }
        if (key === "monthly_target_hours" && (value <= 0 || value > 744)) {
          return { error: "Aylık hedef saat 0 ile 744 arasında olmalı." };
        }
        if (key === "default_work_hours" && (value <= 0 || value > 24)) {
          return { error: "Varsayılan çalışma saati 0 ile 24 arasında olmalı." };
        }
        if (key === "schedule_break_minutes" && (value < 0 || value > 720)) {
          return { error: "Mola süresi 0 ile 720 dakika arasında olmalı." };
        }
        out[key] = value;
      } else if (SETTINGS_STR.includes(key)) {
        if (typeof value !== "string") return { error: "Ayar alanı metin olmalı: " + key + "." };
        if ((key === "schedule_start_date" || key === "cycle_anchor_date") && !validDate(value)) {
          return { error: "Ayar tarihi YYYY-AA-GG biçiminde olmalı: " + key + "." };
        }
        if (["day_shift_start", "day_shift_end", "night_shift_start", "night_shift_end"].includes(key) && !validTime(value)) {
          return { error: "Vardiya saati SS:DD biçiminde olmalı: " + key + "." };
        }
        if (key === "schedule_model" && !value.trim()) return { error: "Vardiya modeli boş olamaz." };
        out[key] = value;
      } else if (key === "schedule_workdays") {
        if (!Array.isArray(value) || !value.every((d) => Number.isInteger(d) && d >= 1 && d <= 7)) {
          return { error: "Çalışma günleri 1 ile 7 arasında gün numaraları olmalı." };
        }
        out[key] = value.slice();
      } else if (key === "schedule_pattern") {
        if (!Array.isArray(value) || !value.length || value.length > 60) {
          return { error: "Vardiya döngüsü boş olmayan bir dizi olmalı." };
        }
        for (const item of value) {
          if (!isObject(item) || !SHIFT_TYPES.includes(item.type) || typeof item.days !== "number" || !Number.isFinite(item.days) || item.days <= 0 || item.days > 31) {
            return { error: "Vardiya döngüsünde her adım tür ve gün sayısı içermeli." };
          }
        }
        out[key] = value.map((item) => ({ type: item.type, days: item.days }));
      }
    }
    return { value: out };
  }

  function validateShifts(raw) {
    if (raw === undefined || raw === null) return { value: [] };
    if (!Array.isArray(raw)) return { error: "Vardiya kayıtları bir dizi olmalı." };
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const row = raw[i];
      const label = "Vardiya kaydı #" + (i + 1) + ": ";
      if (!isObject(row)) return { error: label + "kayıt bir nesne olmalı." };
      if (!validDate(row.work_date)) return { error: label + "tarih YYYY-AA-GG biçiminde olmalı." };
      if (!SHIFT_TYPES.includes(row.shift_type)) return { error: label + "vardiya türü gündüz, gece veya izin olmalı." };
      const duration = row.work_duration_hours === undefined || row.work_duration_hours === null ? 0 : row.work_duration_hours;
      if (typeof duration !== "number" || !Number.isFinite(duration) || duration < 0 || duration > 24) {
        return { error: label + "çalışma saati 0 ile 24 arasında sayı olmalı." };
      }
      const extra = row.extra_shift_hours === undefined || row.extra_shift_hours === null ? 0 : row.extra_shift_hours;
      if (typeof extra !== "number" || !Number.isFinite(extra) || extra < 0 || extra > 24) {
        return { error: label + "ek vardiya saati 0 ile 24 arasında sayı olmalı." };
      }
      const meal = row.meal_allowance === undefined || row.meal_allowance === null ? 0 : row.meal_allowance;
      if (typeof meal !== "number" || !Number.isFinite(meal) || meal < 0) {
        return { error: label + "yemek ücreti sıfır veya daha büyük sayı olmalı." };
      }
      const mealCategories = {};
      for (const key of ["lunch_allowance", "evening_allowance", "night_allowance"]) {
        if (row[key] === undefined) continue;
        const value = row[key];
        if (value !== null && (typeof value !== "number" || !Number.isFinite(value) || value < 0)) {
          return { error: label + "yemek kategorisi tutarı sıfır veya daha büyük sayı olmalı." };
        }
        mealCategories[key] = value;
      }
      if (row.extra_shift_type !== undefined && row.extra_shift_type !== null && typeof row.extra_shift_type !== "string") {
        return { error: label + "ek vardiya türü metin olmalı." };
      }
      if (row.attended !== undefined && row.attended !== null && typeof row.attended !== "boolean") {
        return { error: label + "işe gidildi alanı evet veya hayır olmalı." };
      }
      if (row.note !== undefined && row.note !== null && typeof row.note !== "string") {
        return { error: label + "not metin olmalı." };
      }
      out.push({
        work_date: row.work_date,
        shift_type: row.shift_type,
        work_duration_hours: duration,
        extra_shift_hours: extra,
        extra_shift_type: cleanText(row.extra_shift_type) || null,
        attended: row.shift_type === "off" ? false : row.attended === undefined || row.attended === null ? true : row.attended,
        meal_allowance: meal,
        ...mealCategories,
        note: cleanText(row.note) || null
      });
    }
    return { value: out };
  }

  function validateLeaves(raw) {
    if (raw === undefined || raw === null) return { value: [] };
    if (!Array.isArray(raw)) return { error: "Planlı izin kayıtları bir dizi olmalı." };
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const row = raw[i];
      const label = "İzin kaydı #" + (i + 1) + ": ";
      if (!isObject(row)) return { error: label + "kayıt bir nesne olmalı." };
      if (!validDate(row.start_date)) return { error: label + "başlangıç tarihi YYYY-AA-GG biçiminde olmalı." };
      if (!validDate(row.end_date)) return { error: label + "bitiş tarihi YYYY-AA-GG biçiminde olmalı." };
      if (row.end_date < row.start_date) return { error: label + "bitiş tarihi başlangıçtan önce olamaz." };
      if (!LEAVE_TYPES.includes(row.leave_type)) return { error: label + "izin türü geçersiz." };
      if (row.note !== undefined && row.note !== null && typeof row.note !== "string") {
        return { error: label + "not metin olmalı." };
      }
      out.push({
        start_date: row.start_date,
        end_date: row.end_date,
        leave_type: row.leave_type,
        note: cleanText(row.note) || null
      });
    }
    return { value: out };
  }

  function validateFinances(raw) {
    if (raw === undefined || raw === null) return { value: [] };
    if (!Array.isArray(raw)) return { error: "Gelir-gider kayıtları bir dizi olmalı." };
    const out = [];
    for (let i = 0; i < raw.length; i++) {
      const row = raw[i];
      const label = "Gelir-gider kaydı #" + (i + 1) + ": ";
      if (!isObject(row)) return { error: label + "kayıt bir nesne olmalı." };
      if (row.entry_type !== "income" && row.entry_type !== "expense") {
        return { error: label + "işlem türü gelir veya gider olmalı." };
      }
      if (!validDate(row.entry_date)) return { error: label + "tarih YYYY-AA-GG biçiminde olmalı." };
      if (typeof row.category !== "string" || !row.category.trim()) return { error: label + "kategori boş olamaz." };
      if (typeof row.amount !== "number" || !Number.isFinite(row.amount) || row.amount <= 0) {
        return { error: label + "tutar sıfırdan büyük sayı olmalı." };
      }
      if (row.description !== undefined && row.description !== null && typeof row.description !== "string") {
        return { error: label + "açıklama metin olmalı." };
      }
      let periodStart = row.period_start === undefined || row.period_start === null ? null : row.period_start;
      let periodEnd = row.period_end === undefined || row.period_end === null ? null : row.period_end;
      if (periodStart !== null && !validDate(periodStart)) return { error: label + "dönem başlangıcı YYYY-AA-GG biçiminde olmalı." };
      if (periodEnd !== null && !validDate(periodEnd)) return { error: label + "dönem bitişi YYYY-AA-GG biçiminde olmalı." };
      if (periodStart && periodEnd && periodEnd < periodStart) return { error: label + "dönem bitişi başlangıçtan önce olamaz." };
      out.push({
        entry_type: row.entry_type,
        entry_date: row.entry_date,
        category: row.category.trim(),
        description: cleanText(row.description) || null,
        amount: row.amount,
        period_start: periodStart,
        period_end: periodEnd
      });
    }
    return { value: out };
  }

  function validateBackup(raw) {
    if (!isObject(raw)) return { error: "Bu dosya Mesai Takip yedeği gibi görünmüyor. Kök alan bir nesne olmalı." };
    if (raw.format !== undefined && raw.format !== BACKUP_FORMAT) {
      return { error: "Bu dosya Mesai Takip yedeği değil." };
    }
    if (raw.version !== BACKUP_VERSION) {
      return { error: "Desteklenmeyen yedek sürümü. Bu uygulama yalnızca sürüm 1 yedeklerini açabilir." };
    }
    if (typeof raw.createdAt !== "string" || Number.isNaN(new Date(raw.createdAt).getTime())) {
      return { error: "Yedekte oluşturma tarihi geçerli bir tarih değil." };
    }
    if (!isObject(raw.data)) return { error: 'Yedekte "data" bölümü yok veya bir nesne değil.' };
    const settings = validateSettings(raw.data.settings);
    if (settings.error) return { error: settings.error };
    const shifts = validateShifts(raw.data.shifts);
    if (shifts.error) return { error: shifts.error };
    const leaves = validateLeaves(raw.data.leaves);
    if (leaves.error) return { error: leaves.error };
    const finances = validateFinances(raw.data.finances);
    if (finances.error) return { error: finances.error };
    let savingsGoal = null;
    if (raw.data.savingsGoal !== undefined && raw.data.savingsGoal !== null) {
      if (typeof raw.data.savingsGoal !== "number" || !Number.isFinite(raw.data.savingsGoal) || raw.data.savingsGoal < 0) {
        return { error: "Birikim hedefi sıfır veya daha büyük sayı olmalı." };
      }
      savingsGoal = raw.data.savingsGoal;
    }
    return {
      value: {
        createdAt: raw.createdAt,
        settings: settings.value,
        shifts: shifts.value,
        leaves: leaves.value,
        finances: finances.value,
        savingsGoal: savingsGoal
      }
    };
  }

  function readFileText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Dosya okunamadı. Lütfen dosyayı yeniden seç."));
      reader.readAsText(file);
    });
  }

  async function fetchAll(table, columns, orderCols) {
    let rows = [];
    let from = 0;
    for (;;) {
      let query = db.from(table).select(columns).eq("user_id", user.id);
      (orderCols || []).forEach((col) => {
        query = query.order(col, { ascending: true });
      });
      const { data, error } = await query.range(from, from + PAGE_SIZE - 1);
      if (error) throw error;
      const page = data || [];
      rows = rows.concat(page);
      if (page.length < PAGE_SIZE) break;
      from += PAGE_SIZE;
    }
    return rows;
  }

  async function fetchSettingsRow() {
    const { data, error } = await db.from("user_settings").select("*").eq("user_id", user.id).maybeSingle();
    if (error) throw error;
    return data || {};
  }

  function pickSettings(row) {
    const out = {};
    SETTINGS_LIST.forEach((key) => {
      if (row[key] !== undefined && row[key] !== null) out[key] = row[key];
    });
    return out;
  }

  async function fetchShiftRows() {
    return fetchAll(
      "shift_days",
      "work_date,shift_type,work_duration_hours,extra_shift_hours,extra_shift_type,attended,meal_allowance,lunch_allowance,evening_allowance,night_allowance,note",
      ["work_date"]
    );
  }

  async function fetchLeaveRows() {
    return fetchAll("planned_leaves", "start_date,end_date,leave_type,note", ["start_date"]);
  }

  async function fetchFinanceRows() {
    return fetchAll(
      "income_expense_entries",
      "entry_type,entry_date,category,description,amount,period_start,period_end",
      ["entry_date", "created_at"]
    );
  }

  function lastBackupKey() {
    return user ? LAST_BACKUP_PREFIX + user.id : "";
  }

  function readLastBackup() {
    if (!user) return "";
    try {
      return localStorage.getItem(lastBackupKey()) || "";
    } catch (_) {
      return "";
    }
  }

  function writeLastBackup(value) {
    if (!user) return;
    try {
      localStorage.setItem(lastBackupKey(), value);
    } catch (_) {}
  }

  function renderLastBackup() {
    if (!lastBackupEl) return;
    const raw = readLastBackup();
    lastBackupEl.className = "mt-backup-last";
    if (!raw) {
      lastBackupEl.textContent = "Son yedek: henüz yedek almadın. İlk yedeğini indirmen önerilir.";
      lastBackupEl.classList.add("is-warn");
      return;
    }
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) {
      lastBackupEl.textContent = "Son yedek: tarih okunamadı.";
      return;
    }
    const days = Math.floor((Date.now() - d.getTime()) / MS_DAY);
    const dateText = d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
    if (days > 30) {
      lastBackupEl.textContent = "Son yedek: " + dateText + ". Bu yedek 30 günden eski. Yeni bir yedek almanı öneririz.";
      lastBackupEl.classList.add("is-warn");
    } else {
      lastBackupEl.textContent = "Son yedek: " + dateText + ".";
    }
  }

  function cloudBackupKey() {
    return user ? AUTO_BACKUP_PREFIX + user.id : "";
  }

  async function runAutomaticCloudBackup() {
    if (!user || autoBackupStartedFor === user.id || !navigator.onLine) return;
    autoBackupStartedFor = user.id;
    const today = iso(new Date());
    try {
      const savedDay = localStorage.getItem(cloudBackupKey()) || "";
      if (savedDay === today) {
        if (cloudBackupStatusEl) cloudBackupStatusEl.textContent = "Otomatik bulut yedeği bugün başarıyla alındı.";
        return;
      }
      if (cloudBackupStatusEl) cloudBackupStatusEl.textContent = "Günlük bulut yedeği hazırlanıyor…";
      const [settingsRow, shifts, leaves, finances] = await Promise.all([
        fetchSettingsRow(), fetchShiftRows(), fetchLeaveRows(), fetchFinanceRows()
      ]);
      const goal = settingsRow.savings_goal === undefined || settingsRow.savings_goal === null ? null : Number(settingsRow.savings_goal);
      const backup = {
        format: BACKUP_FORMAT,
        version: BACKUP_VERSION,
        createdAt: new Date().toISOString(),
        data: {
          settings: pickSettings(settingsRow),
          savingsGoal: Number.isFinite(goal) ? goal : null,
          shifts, leaves, finances
        }
      };
      const blob = new Blob([JSON.stringify(backup)], { type: "application/json;charset=utf-8" });
      const path = user.id + "/" + today + ".json";
      const { error } = await db.storage.from(AUTO_BACKUP_BUCKET).upload(path, blob, {
        contentType: "application/json",
        upsert: true,
        cacheControl: "0"
      });
      if (error) throw error;
      try { localStorage.setItem(cloudBackupKey(), today); } catch (_) {}
      const { data: objects, error: listError } = await db.storage.from(AUTO_BACKUP_BUCKET).list(user.id, {
        limit: 100,
        sortBy: { column: "name", order: "desc" }
      });
      if (!listError && Array.isArray(objects)) {
        const cutoff = new Date();
        cutoff.setDate(cutoff.getDate() - 30);
        const expired = objects
          .filter((item) => /^\d{4}-\d{2}-\d{2}\.json$/.test(item.name) && new Date(item.name.slice(0, 10) + "T12:00:00").getTime() < cutoff.getTime())
          .map((item) => user.id + "/" + item.name);
        if (expired.length) await db.storage.from(AUTO_BACKUP_BUCKET).remove(expired);
      }
      if (cloudBackupStatusEl) cloudBackupStatusEl.textContent =
        "Son otomatik bulut yedeği: " + new Date().toLocaleString("tr-TR") + ". Son 30 günlük yedek saklanır.";
    } catch (err) {
      autoBackupStartedFor = null;
      if (cloudBackupStatusEl) cloudBackupStatusEl.textContent =
        "Otomatik bulut yedeği alınamadı: " + (err && err.message ? err.message : "Bağlantıyı kontrol edip tekrar deneyin.");
      window.setTimeout(runAutomaticCloudBackup, 60000);
    }
  }

  async function downloadBackup() {
    if (!user || busyBackup) return;
    busyBackup = true;
    if (backupBtn) backupBtn.disabled = true;
    setStatus(backupStatus, "Yedek hazırlanıyor…", "");
    try {
      const [settingsRow, shifts, leaves, finances] = await Promise.all([
        fetchSettingsRow(),
        fetchShiftRows(),
        fetchLeaveRows(),
        fetchFinanceRows()
      ]);
      const goal = settingsRow.savings_goal === undefined || settingsRow.savings_goal === null ? null : Number(settingsRow.savings_goal);
      const backup = {
        format: BACKUP_FORMAT,
        version: BACKUP_VERSION,
        createdAt: new Date().toISOString(),
        data: {
          settings: pickSettings(settingsRow),
          savingsGoal: Number.isFinite(goal) ? goal : null,
          shifts: shifts,
          leaves: leaves,
          finances: finances
        }
      };
      const filename = "mesai-yedek-" + iso(new Date()) + ".json";
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      writeLastBackup(new Date().toISOString());
      renderLastBackup();
      setStatus(
        backupStatus,
        "Yedek indirildi: " +
          filename +
          " (" +
          shifts.length +
          " vardiya, " +
          leaves.length +
          " izin, " +
          finances.length +
          " gelir-gider kaydı).",
        "ok"
      );
    } catch (err) {
      setStatus(backupStatus, "Yedek hazırlanamadı: " + (err && err.message ? err.message : "Bilinmeyen hata."), "error");
    } finally {
      busyBackup = false;
      if (backupBtn) backupBtn.disabled = false;
    }
  }

  function setExportBusy(flag) {
    busyExport = flag;
    if (exportShiftsBtn) exportShiftsBtn.disabled = flag;
    if (exportFinanceBtn) exportFinanceBtn.disabled = flag;
  }

  async function exportShiftsCsv() {
    if (!user || busyExport) return;
    if (!window.MesaiCsv) {
      setStatus(exportStatus, "CSV yardımcısı yüklenemedi. Sayfayı yenileyip tekrar dene.", "error");
      return;
    }
    setExportBusy(true);
    setStatus(exportStatus, "Vardiya kayıtları hazırlanıyor…", "");
    try {
      const rows = await fetchShiftRows();
      if (!rows.length) {
        setStatus(exportStatus, "Dışa aktarılacak vardiya kaydı yok.", "warn");
        return;
      }
      const headers = ["Tarih", "Vardiya", "Çalışma saati", "Ek vardiya saati", "Ek vardiya türü", "Öğle yemek (TL)", "Akşam yemek (TL)", "Gece yemek (TL)", "Toplam yemek (TL)", "İşe gidildi", "Not"];
      const data = rows.map((r) => [
        r.work_date,
        SHIFT_LABELS[r.shift_type] || r.shift_type,
        window.MesaiCsv.num(r.work_duration_hours),
        window.MesaiCsv.num(r.extra_shift_hours),
        r.extra_shift_type || "",
        window.MesaiCsv.num(r.lunch_allowance),
        window.MesaiCsv.num(r.evening_allowance),
        window.MesaiCsv.num(r.night_allowance),
        window.MesaiCsv.num(r.meal_allowance),
        r.attended ? "Evet" : "Hayır",
        r.note || ""
      ]);
      const filename = "mesai-vardiyalar-" + iso(new Date()) + ".csv";
      window.MesaiCsv.download(filename, headers, data);
      setStatus(exportStatus, "Vardiyalar CSV indirildi: " + filename + " (" + rows.length + " kayıt).", "ok");
    } catch (err) {
      setStatus(exportStatus, "Vardiyalar dışa aktarılamadı: " + (err && err.message ? err.message : "Bilinmeyen hata."), "error");
    } finally {
      setExportBusy(false);
    }
  }

  async function exportFinanceCsv() {
    if (!user || busyExport) return;
    if (!window.MesaiCsv) {
      setStatus(exportStatus, "CSV yardımcısı yüklenemedi. Sayfayı yenileyip tekrar dene.", "error");
      return;
    }
    setExportBusy(true);
    setStatus(exportStatus, "Gelir-gider kayıtları hazırlanıyor…", "");
    try {
      const rows = await fetchFinanceRows();
      if (!rows.length) {
        setStatus(exportStatus, "Dışa aktarılacak gelir-gider kaydı yok.", "warn");
        return;
      }
      const headers = ["Tarih", "Tür", "Kategori", "Açıklama", "Tutar (TL)", "Dönem başlangıcı", "Dönem bitişi"];
      const data = rows.map((r) => [
        r.entry_date,
        r.entry_type === "income" ? "Gelir" : "Gider",
        r.category || "",
        r.description || "",
        window.MesaiCsv.num(r.amount),
        r.period_start || "",
        r.period_end || ""
      ]);
      const filename = "mesai-gelir-gider-" + iso(new Date()) + ".csv";
      window.MesaiCsv.download(filename, headers, data);
      setStatus(exportStatus, "Gelir-gider CSV indirildi: " + filename + " (" + rows.length + " kayıt).", "ok");
    } catch (err) {
      setStatus(exportStatus, "Gelir-gider dışa aktarılamadı: " + (err && err.message ? err.message : "Bilinmeyen hata."), "error");
    } finally {
      setExportBusy(false);
    }
  }

  function resetRestoreUi() {
    pendingRestore = null;
    pendingPreview = null;
    if (fileInput) fileInput.value = "";
    if (previewBox) {
      previewBox.hidden = true;
      previewBox.replaceChildren();
    }
    if (conflictBox) conflictBox.hidden = true;
    if (confirmBtn) confirmBtn.hidden = true;
    if (cancelBtn) cancelBtn.hidden = true;
  }

  function addPreviewRow(label, value) {
    const row = el("div", "mt-backup-preview-row");
    row.append(el("span", "", label), el("b", "", value));
    previewBox.appendChild(row);
  }

  async function handleFileSelected() {
    if (!user || busyRestore) return;
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    resetRestoreUi();
    restoreStatus.className = "mt-backup-status";
    restoreStatus.textContent = "Dosya denetleniyor…";
    if (file.size > MAX_FILE_BYTES) {
      fileInput.value = "";
      setStatus(restoreStatus, "Dosya çok büyük. Yedek dosyası en fazla 5 MB olabilir.", "error");
      return;
    }
    try {
      const text = await readFileText(file);
      let parsed;
      try {
        parsed = JSON.parse(text.replace(/^\uFEFF/, ""));
      } catch (_) {
        throw new Error("Dosya geçerli bir JSON değil. Lütfen Mesai Takip yedek dosyasını seç.");
      }
      const result = validateBackup(parsed);
      if (result.error) throw new Error(result.error);
      const backup = result.value;
      const { data: existing, error } = await db.from("shift_days").select("work_date").eq("user_id", user.id);
      if (error) throw new Error("Mevcut vardiyalar okunamadı: " + error.message);
      const existingDates = new Set((existing || []).map((r) => r.work_date));
      const newShifts = backup.shifts.filter((s) => !existingDates.has(s.work_date));
      const conflicts = backup.shifts.filter((s) => existingDates.has(s.work_date));
      const settingsCount = Object.keys(backup.settings).length;
      const hasGoal = backup.savingsGoal !== null;
      const totalNew = newShifts.length + backup.leaves.length + backup.finances.length + settingsCount + (hasGoal ? 1 : 0);
      pendingRestore = backup;
      pendingPreview = { newShifts: newShifts, conflicts: conflicts, settingsCount: settingsCount, hasGoal: hasGoal };
      previewBox.replaceChildren();
      previewBox.appendChild(el("h4", "", "Geri yüklenecek içerik"));
      previewBox.appendChild(el("p", "mt-backup-preview-meta", "Yedek tarihi: " + new Date(backup.createdAt).toLocaleString("tr-TR")));
      addPreviewRow("Ayarlar", settingsCount ? settingsCount + " alan güncellenecek" : "Değişiklik yok");
      addPreviewRow("Birikim hedefi", hasGoal ? money(backup.savingsGoal) : "Yedekte yok, değişmeyecek");
      addPreviewRow(
        "Vardiya kayıtları",
        newShifts.length + " yeni kayıt" + (conflicts.length ? ", " + conflicts.length + " gün çakışıyor" : "")
      );
      addPreviewRow("Planlı izinler", backup.leaves.length + " yeni kayıt eklenecek");
      addPreviewRow("Gelir-gider kayıtları", backup.finances.length + " yeni kayıt eklenecek");
      previewBox.hidden = false;
      if (conflicts.length) {
        conflictBox.hidden = false;
        conflictSkip.checked = true;
        conflictBox.querySelector(".mt-backup-conflict-detail").textContent =
          conflicts.length + " günde zaten vardiya kaydın var. Varsayılan seçenek bu günleri atlar.";
      } else {
        conflictBox.hidden = true;
      }
      if (totalNew > 0 || newShifts.length > 0 || conflicts.length > 0) {
        confirmBtn.hidden = false;
        cancelBtn.hidden = false;
        confirmBtn.disabled = false;
        setStatus(
          restoreStatus,
          conflicts.length
            ? "Dosya geçerli. Ne ekleneceğini kontrol et ve çakışma seçimini yap."
            : "Dosya geçerli. Ne ekleneceğini kontrol et ve onayla.",
          "ok"
        );
      } else {
        setStatus(restoreStatus, "Dosya geçerli ancak eklenecek yeni kayıt yok.", "warn");
      }
      if (conflicts.length) {
        conflictSkip.onchange = updateConfirmLabel;
        conflictOverwrite.onchange = updateConfirmLabel;
        updateConfirmLabel();
      }
    } catch (err) {
      resetRestoreUi();
      setStatus(restoreStatus, err && err.message ? err.message : "Dosya denetlenemedi.", "error");
    }
  }

  function updateConfirmLabel() {
    if (!confirmBtn || !pendingPreview) return;
    const overwrite = conflictOverwrite && conflictOverwrite.checked;
    confirmBtn.textContent = overwrite ? "Onayla ve üzerine yaz" : "Onayla ve geri yükle";
  }

  async function insertChunks(table, rows) {
    for (let i = 0; i < rows.length; i += 200) {
      const chunk = rows.slice(i, i + 200).map((row) => Object.assign({}, row, { user_id: user.id }));
      const { error } = await db.from(table).insert(chunk);
      if (error) throw error;
    }
  }

  async function upsertShiftChunks(rows) {
    for (let i = 0; i < rows.length; i += 200) {
      const chunk = rows.slice(i, i + 200).map((row) => Object.assign({}, row, { user_id: user.id }));
      const { error } = await db.from("shift_days").upsert(chunk, { onConflict: "user_id,work_date" });
      if (error) throw error;
    }
  }

  async function applyRestore() {
    if (!user || !pendingRestore || !pendingPreview || busyRestore) return;
    busyRestore = true;
    confirmBtn.disabled = true;
    cancelBtn.disabled = true;
    setStatus(restoreStatus, "Geri yükleniyor…", "");
    const backup = pendingRestore;
    const overwrite = !!(conflictOverwrite && conflictOverwrite.checked && pendingPreview.conflicts.length);
    let settingsUpdated = 0;
    let shiftsAdded = 0;
    let shiftsOverwritten = 0;
    let leavesAdded = 0;
    let financesAdded = 0;
    try {
      const settingsPayload = Object.assign({}, backup.settings);
      if (backup.savingsGoal !== null) settingsPayload.savings_goal = backup.savingsGoal;
      if (Object.keys(settingsPayload).length) {
        const { error } = await db
          .from("user_settings")
          .upsert(Object.assign({}, settingsPayload, { user_id: user.id }), { onConflict: "user_id" });
        if (error) throw new Error("Ayarlar kaydedilemedi: " + error.message);
        settingsUpdated = Object.keys(settingsPayload).length;
      }

      const { data: currentShifts, error: readError } = await db.from("shift_days").select("work_date").eq("user_id", user.id);
      if (readError) throw new Error("Mevcut vardiyalar okunamadı: " + readError.message);
      const existingDates = new Set((currentShifts || []).map((r) => r.work_date));
      const newShifts = backup.shifts.filter((s) => !existingDates.has(s.work_date));
      const conflicts = backup.shifts.filter((s) => existingDates.has(s.work_date));
      if (newShifts.length) {
        await insertChunks("shift_days", newShifts);
        shiftsAdded = newShifts.length;
      }
      if (overwrite && conflicts.length) {
        await upsertShiftChunks(conflicts);
        shiftsOverwritten = conflicts.length;
      }
      if (backup.leaves.length) {
        await insertChunks("planned_leaves", backup.leaves);
        leavesAdded = backup.leaves.length;
      }
      if (backup.finances.length) {
        await insertChunks("income_expense_entries", backup.finances);
        financesAdded = backup.finances.length;
      }

      window.dispatchEvent(new Event("mesai:shifts-updated"));
      window.dispatchEvent(new Event("mesai:leaves-updated"));
      window.dispatchEvent(new Event("mesai:finance-updated"));

      const parts = [];
      if (settingsUpdated) parts.push(settingsUpdated + " ayar alanı güncellendi");
      if (shiftsAdded) parts.push(shiftsAdded + " vardiya eklendi");
      if (shiftsOverwritten) parts.push(shiftsOverwritten + " vardiya güncellendi");
      const skipped = conflicts.length - (overwrite ? conflicts.length : 0);
      if (skipped > 0) parts.push(skipped + " çakışan vardiya atlandı");
      if (leavesAdded) parts.push(leavesAdded + " izin eklendi");
      if (financesAdded) parts.push(financesAdded + " gelir-gider kaydı eklendi");
      resetRestoreUi();
      setStatus(restoreStatus, "Geri yükleme tamamlandı: " + (parts.length ? parts.join(", ") + "." : "değişiklik yok."), "ok");
    } catch (err) {
      const done = [];
      if (settingsUpdated) done.push(settingsUpdated + " ayar alanı");
      if (shiftsAdded) done.push(shiftsAdded + " vardiya");
      if (shiftsOverwritten) done.push(shiftsOverwritten + " vardiya güncellemesi");
      if (leavesAdded) done.push(leavesAdded + " izin");
      if (financesAdded) done.push(financesAdded + " gelir-gider");
      setStatus(
        restoreStatus,
        "Geri yükleme sırasında hata oluştu: " +
          (err && err.message ? err.message : "Bilinmeyen hata.") +
          (done.length ? " Eklenen kayıtlar silinmedi: " + done.join(", ") + "." : " Hiçbir kayıt yazılmadı."),
        "error"
      );
      if (confirmBtn) {
        confirmBtn.hidden = false;
        confirmBtn.disabled = false;
      }
      if (cancelBtn) cancelBtn.disabled = false;
    } finally {
      busyRestore = false;
    }
  }

  function buildRoot(extra) {
    root = el("section", "mt-backup");
    root.id = "mt-backup-dashboard";
    root.dataset.panel = "ayarlar";

    const head = el("section", "mt-card mt-backup-card mt-backup-head");
    head.appendChild(el("p", "mt-card-eyebrow", "AYARLAR"));
    head.appendChild(el("h2", "", "Yedekleme ve Dışa Aktarma"));
    head.appendChild(
      el(
        "p",
        "mt-card-text",
        "Vardiya, izin, gelir-gider kayıtlarını ve ayarlarını tek dosyada yedekle. Gerekirse bu yedeği geri yükle veya CSV olarak dışa aktar."
      )
    );

    const cloudCard = el("section", "mt-card mt-backup-card mt-backup-download-card");
    cloudCard.appendChild(el("h3", "", "Otomatik bulut yedeği"));
    cloudCard.appendChild(el("p", "mt-backup-text", "Sunucu her gün saat 05:00’te (Türkiye saati) tüm hesap verilerini özel Supabase deposuna otomatik yedekler. Son 30 günlük yedek saklanır; diğer kullanıcılar erişemez."));
    cloudBackupStatusEl = el("p", "mt-backup-status", "Otomatik yedekleme bağlantı bekliyor…");
    cloudCard.appendChild(cloudBackupStatusEl);

    const backupCard = el("section", "mt-card mt-backup-card mt-backup-download-card");
    backupCard.appendChild(el("h3", "", "Tam Yedek İndir"));
    backupCard.appendChild(
      el("p", "mt-backup-text", "Tüm kayıtların tek JSON dosyasında indirilir: vardiya kayıtları, ayarlar, planlı izinler, gelir-gider kayıtları ve birikim hedefi.")
    );
    lastBackupEl = el("p", "mt-backup-last");
    backupCard.appendChild(lastBackupEl);
    backupBtn = button("Tam yedeği indir", "mt-btn mt-btn-primary mt-backup-main-btn");
    backupBtn.id = "mt-backup-download";
    backupBtn.addEventListener("click", downloadBackup);
    backupCard.appendChild(backupBtn);
    backupStatus = el("p", "mt-backup-status");
    backupStatus.id = "mt-backup-download-status";
    backupCard.appendChild(backupStatus);

    const restoreCard = el("section", "mt-card mt-backup-card mt-backup-restore-card");
    restoreCard.appendChild(el("h3", "", "Yedeği Geri Yükle"));
    restoreCard.appendChild(
      el(
        "p",
        "mt-backup-text",
        "Daha önce indirdiğin yedek dosyasını seç. Dosya önce denetlenir; ne ekleneceğini gördükten sonra onayınla yazılır. Mevcut kayıtlar silinmez."
      )
    );
    const fileLabel = el("label", "mt-backup-file");
    fileLabel.appendChild(el("span", "", "Yedek dosyası (.json)"));
    fileInput = el("input", "mt-backup-file-input");
    fileInput.type = "file";
    fileInput.accept = ".json,application/json";
    fileInput.id = "mt-backup-file";
    fileInput.addEventListener("change", handleFileSelected);
    fileLabel.appendChild(fileInput);
    restoreCard.appendChild(fileLabel);
    restoreStatus = el("p", "mt-backup-status");
    restoreStatus.id = "mt-backup-restore-status";
    restoreCard.appendChild(restoreStatus);

    previewBox = el("div", "mt-backup-preview");
    previewBox.hidden = true;
    restoreCard.appendChild(previewBox);

    conflictBox = el("fieldset", "mt-backup-conflict");
    conflictBox.hidden = true;
    conflictBox.appendChild(el("legend", "", "Aynı gün vardiyası varsa"));
    conflictBox.appendChild(el("p", "mt-backup-conflict-detail", ""));
    const skipLabel = el("label", "mt-backup-radio");
    conflictSkip = el("input");
    conflictSkip.type = "radio";
    conflictSkip.name = "mt-backup-conflict";
    conflictSkip.value = "skip";
    conflictSkip.checked = true;
    skipLabel.append(conflictSkip, el("span", "", "Atla (varsayılan): mevcut vardiya kaydım korunur"));
    const overLabel = el("label", "mt-backup-radio");
    conflictOverwrite = el("input");
    conflictOverwrite.type = "radio";
    conflictOverwrite.name = "mt-backup-conflict";
    conflictOverwrite.value = "overwrite";
    overLabel.append(conflictOverwrite, el("span", "", "Üzerine yaz: yedekteki kayıt mevcut kaydın yerine geçer"));
    conflictBox.append(skipLabel, overLabel);
    restoreCard.appendChild(conflictBox);

    const actions = el("div", "mt-backup-actions");
    confirmBtn = button("Onayla ve geri yükle", "mt-btn mt-btn-primary");
    confirmBtn.id = "mt-backup-confirm";
    confirmBtn.hidden = true;
    confirmBtn.addEventListener("click", applyRestore);
    cancelBtn = button("Vazgeç", "mt-btn mt-btn-secondary");
    cancelBtn.hidden = true;
    cancelBtn.addEventListener("click", () => {
      resetRestoreUi();
      setStatus(restoreStatus, "Geri yükleme iptal edildi. Hiçbir kayıt yazılmadı.", "");
    });
    actions.append(confirmBtn, cancelBtn);
    restoreCard.appendChild(actions);

    const exportCard = el("section", "mt-card mt-backup-card mt-backup-export-card");
    exportCard.appendChild(el("h3", "", "Dışa Aktarma (CSV)"));
    exportCard.appendChild(
      el("p", "mt-backup-text", "Kayıtlarını Excel ve benzeri tablolarda açabileceğin CSV dosyası olarak indir. Dosyalarda Türkçe başlık, noktalı virgül ayırıcı ve ondalık virgül kullanılır.")
    );
    const exportActions = el("div", "mt-backup-export-actions");
    exportShiftsBtn = button("Vardiyaları CSV indir", "mt-btn mt-btn-secondary");
    exportShiftsBtn.id = "mt-backup-export-shifts";
    exportShiftsBtn.addEventListener("click", exportShiftsCsv);
    exportFinanceBtn = button("Gelir-gider CSV indir", "mt-btn mt-btn-secondary");
    exportFinanceBtn.id = "mt-backup-export-finance";
    exportFinanceBtn.addEventListener("click", exportFinanceCsv);
    exportActions.append(exportShiftsBtn, exportFinanceBtn);
    exportCard.appendChild(exportActions);
    exportStatus = el("p", "mt-backup-status");
    exportStatus.id = "mt-backup-export-status";
    exportCard.appendChild(exportStatus);

    const infoCard = el("section", "mt-card mt-backup-card mt-backup-info-card");
    infoCard.appendChild(el("h3", "", "Yedek Hakkında"));
    infoCard.appendChild(
      el("p", "mt-backup-text", "Tam yedek yalnızca senin hesabındaki kayıtları içerir. Geri yükleme her zaman kendi hesabına yazar; başka kullanıcıların verisine dokunmaz.")
    );
    infoCard.appendChild(
      el("p", "mt-backup-text", "Geri yükleme mevcut kayıtları silmez. Çakışan vardiyalarda varsayılan seçenek atlamaktır. Son yedek tarihi bu tarayıcıda saklanır.")
    );

    root.append(head, cloudCard, backupCard, restoreCard, exportCard, infoCard);
    extra.appendChild(root);
    document.body.classList.add("mt-backup-dashboard-on");
    renderLastBackup();
  }

  function ensureMounted() {
    const extra = document.getElementById("mt-shell-extra");
    if (!user || !extra) {
      if (root && !root.isConnected) root = null;
      return false;
    }
    if (!root || !root.isConnected || root.parentElement !== extra) {
      root = null;
      lastBackupEl = null;
      backupBtn = null;
      backupStatus = null;
      fileInput = null;
      restoreStatus = null;
      previewBox = null;
      conflictBox = null;
      conflictSkip = null;
      conflictOverwrite = null;
      confirmBtn = null;
      cancelBtn = null;
      exportShiftsBtn = null;
      exportFinanceBtn = null;
      exportStatus = null;
      buildRoot(extra);
    }
    root.hidden = document.body.dataset.mtView !== "ayarlar";
    if (loadedFor !== user.id) {
      loadedFor = user.id;
      resetRestoreUi();
      setStatus(restoreStatus, "", "");
      setStatus(backupStatus, "", "");
      setStatus(exportStatus, "", "");
      renderLastBackup();
    }
    return true;
  }

  function setUser(nextUser) {
    if (!nextUser) {
      user = null;
      loadedFor = null;
      pendingRestore = null;
      pendingPreview = null;
      if (root) {
        root.remove();
        root = null;
      }
      document.body.classList.remove("mt-backup-dashboard-on");
      return;
    }
    const changed = !user || user.id !== nextUser.id;
    user = nextUser;
    if (changed) {
      loadedFor = null;
      pendingRestore = null;
      pendingPreview = null;
    }
    ensureMounted();
    if (changed) window.setTimeout(runAutomaticCloudBackup, 1200);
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
      if (user && isView) ensureMounted();
    }).observe(document.body, { attributes: true, attributeFilter: ["data-mt-view"] });
  } catch (_) {}

  ensureMounted();
  window.addEventListener("online", runAutomaticCloudBackup);
})();
