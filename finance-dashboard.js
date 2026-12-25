(() => {
  "use strict";
  if (window.__mesaiFinanceLoaded) return;
  window.__mesaiFinanceLoaded = true;
  if (!window.supabase?.createClient) return;

  const db = window.supabase.createClient(
    "https://dtimfuvwzfuidyggnuxu.supabase.co",
    "sb_publishable_3JRmUu8drzRij8ld9HUB4w_GdMyUide"
  );

  const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
  const HISTORY_LIMIT = 50;

  let user = null;
  let entries = [];
  let settings = {};
  let state = "idle";
  let errorMsg = "";
  let goalMsg = "";
  let goalError = false;
  let historyMsg = "";
  let historyError = false;
  let deletingId = null;
  let savingGoal = false;
  let root = null;
  let requestedFor = null;
  let mountTimer = null;
  let loadToken = 0;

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

  function money(value) {
    return (
      Number(value || 0).toLocaleString("tr-TR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }) + " TL"
    );
  }

  function dateObj(value) {
    const d = new Date(String(value || "") + "T12:00:00");
    return Number.isNaN(d.getTime()) ? null : d;
  }

  function dateText(value) {
    const d = dateObj(value);
    return d ? d.toLocaleDateString("tr-TR") : String(value || "—");
  }

  function monthKey(d) {
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  }

  function monthLabel(d) {
    return MONTHS[d.getMonth()] + " " + d.getFullYear();
  }

  function previousMonth(d) {
    return new Date(d.getFullYear(), d.getMonth() - 1, 1, 12);
  }

  function openIncomeExpense() {
    const target = document.getElementById("income-expense-open");
    if (target) target.click();
  }

  function emptyState(container, text) {
    const box = el("div", "mt-fin-empty");
    box.appendChild(el("p", "", text));
    if (document.getElementById("income-expense-open")) {
      const open = button("Gelir – Gider ekranını aç", "mt-btn mt-btn-secondary");
      open.addEventListener("click", openIncomeExpense);
      box.appendChild(open);
    }
    container.appendChild(box);
  }

  function collectData() {
    let income = 0;
    let expense = 0;
    const categories = new Map();
    const monthly = new Map();

    entries.forEach((entry) => {
      const amount = Math.abs(Number(entry.amount) || 0);
      const type = entry.entry_type === "income" ? "income" : "expense";
      if (type === "income") income += amount;
      else expense += amount;

      const catName = String(entry.category || "Diğer");
      const catKey = type + "|" + catName;
      const cat = categories.get(catKey) || { type, category: catName, total: 0 };
      cat.total += amount;
      categories.set(catKey, cat);

      const d = dateObj(entry.entry_date);
      if (!d) return;
      const key = monthKey(d);
      const month = monthly.get(key) || { income: 0, expense: 0 };
      if (type === "income") month.income += amount;
      else month.expense += amount;
      monthly.set(key, month);
    });

    const now = new Date();
    const currentKey = monthKey(now);
    const previousKey = monthKey(previousMonth(now));

    return {
      income,
      expense,
      net: income - expense,
      monthly,
      currentKey,
      previousKey,
      current: monthly.get(currentKey) || { income: 0, expense: 0 },
      previous: monthly.get(previousKey) || { income: 0, expense: 0 },
      categories: [...categories.values()].sort((a, b) => b.total - a.total)
    };
  }

  function monthBox(title, date, totals) {
    const box = el("div", "mt-fin-month");
    const heading = el("h4", "", title);
    heading.appendChild(el("span", "", monthLabel(date)));
    box.appendChild(heading);
    const rows = [
      ["Gelir", totals.income, "is-income"],
      ["Gider", totals.expense, "is-expense"],
      ["Net", totals.income - totals.expense, ""]
    ];
    rows.forEach(([label, value, cls]) => {
      const row = el("div", "mt-fin-month-row");
      row.appendChild(el("span", "", label));
      row.appendChild(el("b", cls, money(value)));
      box.appendChild(row);
    });
    return box;
  }

  function renderAnalysis(container) {
    const card = el("section", "mt-card mt-finance-card");
    card.appendChild(el("p", "mt-card-eyebrow", "FİNANS"));
    card.appendChild(el("h2", "", "Gelir – Gider Analizi"));

    if (!entries.length) {
      emptyState(card, "Henüz gelir-gider kaydı yok. İlk kaydını eklediğinde analiz burada görünecek.");
      container.appendChild(card);
      return;
    }

    const data = collectData();
    const now = new Date();
    const prev = previousMonth(now);

    const monthGrid = el("div", "mt-fin-month-grid");
    monthGrid.appendChild(monthBox("Bu ay", now, data.current));
    monthGrid.appendChild(monthBox("Geçen ay", prev, data.previous));
    card.appendChild(monthGrid);

    const totals = el("div", "mt-fin-stats");
    const allTime = [
      ["Toplam gelir", data.income, "is-income"],
      ["Toplam gider", data.expense, "is-expense"],
      ["Net bakiye", data.net, ""]
    ];
    allTime.forEach(([label, value, cls]) => {
      const s = el("div", "mt-fin-stat");
      s.appendChild(el("small", "", label));
      s.appendChild(el("b", cls, money(value)));
      totals.appendChild(s);
    });
    card.appendChild(totals);

    if (data.categories.length) {
      card.appendChild(el("h3", "mt-fin-section-title", "Kategori toplamları (tüm kayıtlar)"));
      const list = el("div", "mt-fin-cat-list");
      const maxCat = Math.max(...data.categories.map((c) => c.total), 0) || 1;
      data.categories.forEach((cat) => {
        const row = el("div", "mt-fin-cat-row");
        const top = el("div", "mt-fin-cat-top");
        const name = el("div", "mt-fin-cat-name");
        name.appendChild(el("span", "mt-fin-badge " + (cat.type === "income" ? "is-income" : "is-expense"), cat.type === "income" ? "Gelir" : "Gider"));
        name.appendChild(el("span", "", cat.category));
        top.appendChild(name);
        top.appendChild(el("span", "mt-fin-cat-amount " + (cat.type === "income" ? "is-income" : "is-expense"), money(cat.total)));
        row.appendChild(top);
        const track = el("div", "mt-fin-bar-track");
        const fill = el("span", "mt-fin-bar-fill " + (cat.type === "income" ? "is-income" : "is-expense"));
        fill.style.width = Math.max(2, Math.round((cat.total / maxCat) * 100)) + "%";
        track.appendChild(fill);
        row.appendChild(track);
        list.appendChild(row);
      });
      card.appendChild(list);
    }

    card.appendChild(el("h3", "mt-fin-section-title", "Son 6 ay gelir – gider"));
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1, 12);
      const m = data.monthly.get(monthKey(d)) || { income: 0, expense: 0 };
      months.push({ date: d, income: m.income, expense: m.expense });
    }
    const maxBar = Math.max(...months.flatMap((m) => [m.income, m.expense]), 0);
    if (!maxBar) {
      card.appendChild(el("div", "mt-fin-empty", "Son 6 ayda gelir veya gider kaydı yok."));
    } else {
      const chart = el("div", "mt-fin-chart");
      chart.setAttribute("role", "img");
      chart.setAttribute("aria-label", "Son 6 ay gelir ve gider çubuk grafiği");
      months.forEach((m) => {
        const col = el("div", "mt-fin-chart-col");
        const bars = el("div", "mt-fin-chart-bars");
        const makeBar = (value, type) => {
          const bar = el("span", "mt-fin-chart-bar is-" + type);
          const pct = value > 0 ? Math.max(4, Math.round((value / maxBar) * 100)) : 0;
          bar.style.height = pct + "%";
          bar.title = monthLabel(m.date) + " " + (type === "income" ? "gelir" : "gider") + ": " + money(value);
          bar.setAttribute("aria-label", bar.title);
          bars.appendChild(bar);
        };
        makeBar(m.income, "income");
        makeBar(m.expense, "expense");
        col.appendChild(bars);
        col.appendChild(el("span", "mt-fin-chart-label", MONTHS[m.date.getMonth()]));
        chart.appendChild(col);
      });
      card.appendChild(chart);
      const legend = el("div", "mt-fin-legend");
      const incLeg = el("span");
      incLeg.appendChild(el("i", "is-income"));
      incLeg.appendChild(document.createTextNode("Gelir"));
      const expLeg = el("span");
      expLeg.appendChild(el("i", "is-expense"));
      expLeg.appendChild(document.createTextNode("Gider"));
      legend.appendChild(incLeg);
      legend.appendChild(expLeg);
      card.appendChild(legend);
    }

    container.appendChild(card);
  }

  function renderGoal(container) {
    const card = el("section", "mt-card mt-finance-card");
    card.appendChild(el("p", "mt-card-eyebrow", "BİRİKİM"));
    card.appendChild(el("h2", "", "Birikim Hedefi"));

    const data = collectData();
    const target = Number(settings.savings_goal) || 0;
    const hasTarget = target > 0;
    const accumulated = Math.max(0, data.net);
    const remaining = hasTarget ? Math.max(0, target - accumulated) : null;
    const percent = hasTarget ? Math.min(100, Math.max(0, (accumulated / target) * 100)) : 0;

    const stats = el("div", "mt-fin-stats");
    const items = [
      ["Hedef", hasTarget ? money(target) : "Belirlenmedi", ""],
      ["Biriken (net bakiye)", money(accumulated), "is-income"],
      ["Kalan", hasTarget ? money(remaining) : "—", ""],
      ["Yüzde", hasTarget ? Math.round(percent) + "%" : "—", ""]
    ];
    items.forEach(([label, value, cls]) => {
      const s = el("div", "mt-fin-stat");
      s.appendChild(el("small", "", label));
      s.appendChild(el("b", cls, value));
      stats.appendChild(s);
    });
    card.appendChild(stats);

    if (hasTarget) {
      const progress = el("div", "mt-fin-progress");
      progress.setAttribute("role", "progressbar");
      progress.setAttribute("aria-valuemin", "0");
      progress.setAttribute("aria-valuemax", "100");
      progress.setAttribute("aria-valuenow", String(Math.round(percent)));
      progress.setAttribute("aria-label", "Birikim hedefi ilerlemesi");
      const fill = el("span");
      fill.style.width = percent.toFixed(1) + "%";
      progress.appendChild(fill);
      card.appendChild(progress);
    }

    const form = el("form", "mt-fin-goal-form");
    const label = el("label", "", "Birikim hedefi (TL)");
    const input = el("input", "mt-fin-input");
    input.id = "mt-goal-input";
    input.type = "number";
    input.min = "0.01";
    input.step = "0.01";
    input.inputMode = "decimal";
    input.placeholder = "Örn. 50000";
    input.value = hasTarget ? String(target) : "";
    label.appendChild(input);
    form.appendChild(label);
    const save = button(savingGoal ? "Kaydediliyor…" : "Hedefi kaydet", "mt-btn mt-btn-primary", "submit");
    save.id = "mt-goal-save";
    save.disabled = savingGoal;
    form.appendChild(save);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      saveGoal(input.value);
    });
    card.appendChild(form);

    if (goalMsg) {
      const status = el("p", "mt-fin-goal-status" + (goalError ? " is-error" : ""), goalMsg);
      status.setAttribute("role", "status");
      card.appendChild(status);
    }

    container.appendChild(card);
  }

  function renderHistory(container) {
    const card = el("section", "mt-card mt-finance-card");
    card.appendChild(el("p", "mt-card-eyebrow", "İŞLEM GEÇMİŞİ"));
    card.appendChild(el("h2", "", "Son 50 Kayıt"));

    if (historyMsg) {
      const status = el("p", "mt-fin-goal-status" + (historyError ? " is-error" : ""), historyMsg);
      status.setAttribute("role", "status");
      card.appendChild(status);
    }

    if (!entries.length) {
      emptyState(card, "Henüz gelir-gider kaydı yok.");
      container.appendChild(card);
      return;
    }

    const wrap = el("div", "mt-fin-table-wrap");
    const table = el("table", "mt-fin-table");
    const thead = el("thead");
    const headRow = el("tr");
    ["Tarih", "Tür", "Kategori", "Açıklama", "Tutar", "İşlem"].forEach((label) => {
      headRow.appendChild(el("th", "", label));
    });
    thead.appendChild(headRow);
    table.appendChild(thead);
    const tbody = el("tbody");

    entries.slice(0, HISTORY_LIMIT).forEach((entry) => {
      const isIncome = entry.entry_type === "income";
      const tr = el("tr");

      const dateTd = el("td", "is-date", dateText(entry.entry_date));
      tr.appendChild(dateTd);

      const typeTd = el("td");
      typeTd.appendChild(el("span", "mt-fin-badge " + (isIncome ? "is-income" : "is-expense"), isIncome ? "Gelir" : "Gider"));
      tr.appendChild(typeTd);

      tr.appendChild(el("td", "", String(entry.category || "Diğer")));
      tr.appendChild(el("td", "is-desc", entry.description ? String(entry.description) : "—"));

      const amountTd = el("td", "is-amount " + (isIncome ? "is-income" : "is-expense"), (isIncome ? "+ " : "− ") + money(entry.amount));
      tr.appendChild(amountTd);

      const actionTd = el("td");
      const del = button(deletingId === entry.id ? "Siliniyor…" : "Sil", "mt-btn mt-btn-danger mt-fin-del");
      del.disabled = deletingId === entry.id;
      del.setAttribute("aria-label", "Kaydı sil: " + dateText(entry.entry_date) + " " + String(entry.category || "Diğer"));
      del.addEventListener("click", () => deleteEntry(entry));
      actionTd.appendChild(del);
      tr.appendChild(actionTd);

      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    wrap.appendChild(table);
    card.appendChild(wrap);
    if (entries.length > HISTORY_LIMIT) {
      card.appendChild(el("p", "mt-fin-goal-status", "En yeni 50 kayıt gösteriliyor. Toplam " + entries.length + " kayıt var."));
    }
    container.appendChild(card);
  }

  function renderAll() {
    if (!root) return;
    const body = root.querySelector("#mt-fin-body");
    if (!body) return;
    body.textContent = "";

    if (state === "loading" || state === "idle") {
      const card = el("section", "mt-card mt-finance-card");
      card.appendChild(el("p", "mt-card-text", "Finans verileri yükleniyor…"));
      body.appendChild(card);
      return;
    }

    if (state === "error") {
      const card = el("section", "mt-card mt-finance-card");
      card.appendChild(el("p", "mt-card-eyebrow", "FİNANS"));
      card.appendChild(el("h2", "", "Finans verileri yüklenemedi"));
      const msg = el("p", "mt-card-text mt-fin-error", errorMsg || "Finans verileri yüklenemedi.");
      card.appendChild(msg);
      const retry = button("Tekrar dene", "mt-btn mt-btn-primary");
      retry.addEventListener("click", () => refreshData());
      card.appendChild(retry);
      body.appendChild(card);
      return;
    }

    renderAnalysis(body);
    renderGoal(body);
    renderHistory(body);
  }

  function ensureMounted() {
    const extra = document.getElementById("mt-shell-extra");
    if (!user || !extra) {
      if (root && !root.isConnected) root = null;
      return false;
    }
    if (!root || !root.isConnected || root.parentElement !== extra) {
      root = el("section", "mt-finance");
      root.id = "mt-finance-dashboard";
      root.dataset.panel = "finans";
      root.hidden = document.body.dataset.mtView !== "finans";
      const body = el("div");
      body.id = "mt-fin-body";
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
      const [settingsRes, entriesRes] = await Promise.all([
        db.from("user_settings").select("*").eq("user_id", user.id).maybeSingle(),
        db
          .from("income_expense_entries")
          .select("id,entry_type,entry_date,category,description,amount,created_at")
          .eq("user_id", user.id)
          .order("entry_date", { ascending: false })
          .order("created_at", { ascending: false })
      ]);
      if (token !== loadToken) return;
      if (entriesRes.error) throw entriesRes.error;
      if (settingsRes.error) throw settingsRes.error;
      entries = entriesRes.data || [];
      settings = settingsRes.data || {};
      state = "ready";
      errorMsg = "";
    } catch (err) {
      if (token !== loadToken) return;
      state = "error";
      errorMsg = err && err.message ? err.message : "Finans verileri yüklenemedi.";
    }
    renderAll();
  }

  async function loadEntries() {
    if (!user) return;
    const token = ++loadToken;
    try {
      const { data, error } = await db
        .from("income_expense_entries")
        .select("id,entry_type,entry_date,category,description,amount,created_at")
        .eq("user_id", user.id)
        .order("entry_date", { ascending: false })
        .order("created_at", { ascending: false });
      if (token !== loadToken) return;
      if (error) throw error;
      entries = data || [];
      if (state === "error") state = "ready";
      renderAll();
    } catch (err) {
      if (token !== loadToken) return;
      if (state !== "ready") {
        state = "error";
        errorMsg = err && err.message ? err.message : "Finans verileri yüklenemedi.";
        renderAll();
      } else {
        historyMsg = err && err.message ? err.message : "Kayıtlar yenilenemedi.";
        historyError = true;
        renderAll();
      }
    }
  }

  async function saveGoal(rawValue) {
    if (!user || savingGoal) return;
    const value = Number(String(rawValue || "").replace(",", "."));
    if (!Number.isFinite(value) || value <= 0) {
      goalMsg = "Sıfırdan büyük bir hedef tutarı gir.";
      goalError = true;
      renderAll();
      return;
    }
    savingGoal = true;
    goalMsg = "";
    goalError = false;
    renderAll();
    try {
      const { error } = await db
        .from("user_settings")
        .upsert({ user_id: user.id, savings_goal: value }, { onConflict: "user_id" });
      if (error) throw error;
      settings.savings_goal = value;
      goalMsg = "Birikim hedefi kaydedildi.";
      goalError = false;
    } catch (err) {
      const raw = err && err.message ? err.message : "Bilinmeyen hata.";
      if (/savings_goal|column|schema|PGRST204/i.test(raw)) {
        goalMsg = "Birikim hedefi kaydedilemedi. user_settings.savings_goal alanı veritabanında yok gibi görünüyor. Yönetici SQL dosyasını uygulamalı.";
      } else {
        goalMsg = "Birikim hedefi kaydedilemedi: " + raw;
      }
      goalError = true;
    } finally {
      savingGoal = false;
      renderAll();
    }
  }

  async function deleteEntry(entry) {
    if (!user || deletingId) return;
    const ok = window.confirm(
      "Bu kaydı silmek istediğine emin misin?\n" +
        dateText(entry.entry_date) +
        " · " +
        String(entry.category || "Diğer") +
        " · " +
        money(entry.amount)
    );
    if (!ok) return;
    deletingId = entry.id;
    historyMsg = "";
    historyError = false;
    renderAll();
    try {
      const { error } = await db
        .from("income_expense_entries")
        .delete()
        .eq("id", entry.id)
        .eq("user_id", user.id);
      if (error) throw error;
      deletingId = null;
      historyMsg = "Kayıt silindi.";
      historyError = false;
      await loadEntries();
    } catch (err) {
      historyMsg = err && err.message ? err.message : "Kayıt silinemedi.";
      historyError = true;
    } finally {
      deletingId = null;
      if (state === "ready") renderAll();
    }
  }

  function setUser(nextUser) {
    if (!nextUser) {
      user = null;
      requestedFor = null;
      entries = [];
      settings = {};
      state = "idle";
      errorMsg = "";
      goalMsg = "";
      historyMsg = "";
      deletingId = null;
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
      entries = [];
      settings = {};
      state = "idle";
      errorMsg = "";
      goalMsg = "";
      historyMsg = "";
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

  window.addEventListener("mesai:finance-updated", () => {
    if (user && root && root.isConnected) refreshData();
  });

  try {
    new MutationObserver(scheduleMount).observe(document.body, {
      childList: true,
      subtree: true
    });
    new MutationObserver(() => {
      if (user && document.body.dataset.mtView === "finans") refreshData();
    }).observe(document.body, { attributes: true, attributeFilter: ["data-mt-view"] });
  } catch (_) {}

  ensureMounted();
})();
