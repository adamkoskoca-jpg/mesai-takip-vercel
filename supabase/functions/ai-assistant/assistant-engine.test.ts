import { buildDeterministicReply } from "./assistant-engine.ts";

Deno.test("Turkish literary vocabulary works offline", () => {
  const result = buildDeterministicReply("Müphem ne demek?", {}, []);
  if (!String(result?.answer || "").includes("belirsiz")) throw new Error("Müphem lookup failed");
});

Deno.test("Turkish literature periods are recognized", () => {
  const result = buildDeterministicReply("Türk edebiyatı dönemlerini anlat", {}, []);
  if (!String(result?.answer || "").includes("Tanzimat")) throw new Error("Literature overview failed");
});

Deno.test("Labor law summary routes to relevant knowledge", () => {
  const result = buildDeterministicReply("İş Kanunu'nda yıllık izin hakları nelerdir?", {legal_knowledge:"# İş Hukuku\n## 1. Yıllık ücretli izin\n4857 m.53 yıllık izin sürelerini düzenler."}, []);
  if (!String(result?.answer || "").includes("14 gün")) throw new Error("Annual leave legal routing failed");
});

Deno.test("User can request a persistent memory draft from the previous message", () => {
  const result = buildDeterministicReply("Bunu hatırla", {}, [
    {role:"user",content:"Vardiya düzenim 2 gündüz, 2 gece, 2 izin."},
    {role:"assistant",content:"Bunu hafızaya kaydetmemi ister misin?"},
    {role:"user",content:"Bunu hatırla"}
  ]);
  if (result?.action?.type !== "work_rule_update") throw new Error("Memory action was not created");
  if (!String((result?.action?.payload as any)?.assistantMemory || "").includes("2 gündüz")) throw new Error("Previous message was not remembered");
});


Deno.test("Meal allowance recognizes inflected Turkish phrasing", () => {
  const result = buildDeterministicReply("Öğle yemeğini bugün için 535 TL ekler misin?", {
    today_istanbul: "2026-12-22",
    shift_records: [{ work_date: "2026-12-22", shift_type: "day", work_duration_hours: 11 }]
  }, []);
  if (result?.action?.type !== "meal_upsert") throw new Error("Meal intent was not recognized");
  if ((result?.action?.payload as any)?.meal_allowance !== 535) throw new Error("Meal amount was not parsed");
  if ((result?.action?.payload as any)?.work_date !== "2026-12-22") throw new Error("Relative date was not resolved");
});

Deno.test("Everyday request to add meal allowance is normalized", () => {
  const result = buildDeterministicReply("Bugünkü yemek parasını 535 lira kayda al", {
    today_istanbul: "2026-12-22",
    shift_records: [{ work_date: "2026-12-22", shift_type: "day", work_duration_hours: 11 }]
  }, []);
  if (result?.action?.type !== "meal_upsert") throw new Error("Everyday meal phrasing was not recognized");
});


Deno.test("Today plus 11 hours plus short 'mesai ek' creates today's attendance draft", () => {
  const result = buildDeterministicReply("Bugün 11 saat mesai ek", {
    today_istanbul: "2026-12-22",
    shift_records: [{ work_date: "2026-12-22", shift_type: "day", work_duration_hours: 11 }]
  }, []);
  if (result?.action?.type !== "attendance_update") throw new Error("Daily work command was not recognized");
  if ((result?.action?.payload as any)?.work_date !== "2026-12-22") throw new Error("Today was not resolved using Istanbul date");
  if ((result?.action?.payload as any)?.work_duration_hours !== 11) throw new Error("11-hour duration was not parsed");
  if ((result?.action?.payload as any)?.attended !== true) throw new Error("Attendance was not marked for confirmation");
});

Deno.test("Today meal entry uses the same date resolver", () => {
  const result = buildDeterministicReply("Bugün yemek 535 TL ek", {
    today_istanbul: "2026-12-22",
    shift_records: [{ work_date: "2026-12-22", shift_type: "day", work_duration_hours: 11 }]
  }, []);
  if (result?.action?.type !== "meal_upsert") throw new Error("Meal command with short add wording was not recognized");
  if ((result?.action?.payload as any)?.work_date !== "2026-12-22") throw new Error("Meal date did not resolve to today");
});


Deno.test("Weekday dates resolve against Istanbul today", () => {
  const result = buildDeterministicReply("Bu cuma 11 saat mesai ekle", {
    today_istanbul: "2026-12-22",
    shift_records: [{ work_date: "2026-12-25", shift_type: "day", work_duration_hours: 11 }]
  }, []);
  if (result?.action?.type !== "attendance_update") throw new Error("Weekday work command was not recognized");
  if ((result?.action?.payload as any)?.work_date !== "2026-12-25") throw new Error("This Friday was not resolved correctly");
});


Deno.test("Previous weekday phrase resolves to the prior matching date", () => {
  const result = buildDeterministicReply("Geçen cuma 11 saat mesai ekle", {
    today_istanbul: "2026-12-22",
    shift_records: [{ work_date: "2026-12-18", shift_type: "day", work_duration_hours: 11 }]
  }, []);
  if (result?.action?.type !== "attendance_update") throw new Error("Previous Friday command was not recognized");
  if ((result?.action?.payload as any)?.work_date !== "2026-12-18") throw new Error("Previous Friday was not resolved correctly");
});

Deno.test("Next week weekday phrase resolves to the following week's date", () => {
  const result = buildDeterministicReply("Önümüzdeki hafta cuma 11 saat mesai ekle", {
    today_istanbul: "2026-12-22",
    shift_records: [{ work_date: "2027-01-01", shift_type: "day", work_duration_hours: 11 }]
  }, []);
  if (result?.action?.type !== "attendance_update") throw new Error("Next-week Friday command was not recognized");
  if ((result?.action?.payload as any)?.work_date !== "2027-01-01") throw new Error("Next-week Friday was not resolved correctly");
});

Deno.test("No assigned overtime or shift receives practical guidance", () => {
  const result = buildDeterministicReply("Mesai verilmiyor ne yapabilirim?", {}, []);
  const answer = String(result?.answer || "");
  const normalizedAnswer = answer.toLocaleLowerCase("tr-TR");
  if (!normalizedAnswer.includes("vardiya çizelgesini") || !normalizedAnswer.includes("alo 170")) throw new Error("No-shift guidance was not returned");
});

Deno.test("Today weekday question uses the Istanbul date context", () => {
  const result = buildDeterministicReply("Bugün günlerden ne?", {today_istanbul:"2026-12-22"}, []);
  if (!String(result?.answer || "").includes("Salı")) throw new Error("Today's weekday was not resolved");
});
