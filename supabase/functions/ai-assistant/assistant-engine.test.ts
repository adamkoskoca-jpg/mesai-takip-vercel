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
  if (!String(result?.action?.payload?.assistantMemory || "").includes("2 gündüz")) throw new Error("Previous message was not remembered");
});
