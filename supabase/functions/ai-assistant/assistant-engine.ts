// API-key-free domain assistant for Mesai Takip.
// Deterministic intent routing and calculations; no external LLM/network calls.
const fold = (value: unknown) => String(value ?? "")
  .toLocaleLowerCase("tr-TR")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/ı/g, "i")
  .replace(/İ/g, "i")
  .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
  .replace(/\s+/g, " ").trim();

const dateMatches = (text: string) => {
  const matches = [...text.matchAll(/\b(\d{4}-\d{2}-\d{2}|\d{1,2}[./-]\d{1,2}[./-]\d{4})\b/g)];
  return matches.map(m => {
    const raw = m[1];
    if (/^\d{4}-/.test(raw)) return raw;
    const parts = raw.split(/[./-]/);
    return parts[2] + "-" + parts[1].padStart(2, "0") + "-" + parts[0].padStart(2, "0");
  });
};
const validDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && Number.isFinite(Date.parse(s + "T00:00:00Z")) && new Date(s + "T00:00:00Z").toISOString().slice(0,10) === s;
const moneyFrom = (text: string) => {
  const withoutDates = text.replace(/\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}[./-]\d{1,2}[./-]\d{4})\b/g, " ");
  const m = withoutDates.match(/(?:^|\s)(\d[\d. ]*(?:,\d{1,2})?)(?:\s*(?:tl|₺|lira))?(?:\s|$)/i);
  if (!m) return null;
  const normalized = m[1].replace(/\s/g, "").replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".");
  const value = Number(normalized);
  return Number.isFinite(value) && value > 0 ? value : null;
};
const hours = (n: unknown) => Number((Number(n) || 0).toFixed(2));
const trMoney = (n: number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(n);

function payPeriodFor(date: string, preference: any, settings: any) {
  if (preference?.start_date && preference?.end_date && date >= preference.start_date && date <= preference.end_date) {
    return { start: preference.start_date, end: preference.end_date };
  }
  const startDay = Math.max(1, Math.min(28, Number(settings?.payroll_start_day || 1)));
  const d = new Date(date + "T00:00:00Z");
  let year = d.getUTCFullYear(), month = d.getUTCMonth();
  if (d.getUTCDate() < startDay) month -= 1;
  const start = new Date(Date.UTC(year, month, startDay));
  const end = new Date(Date.UTC(year, month + 1, startDay - 1));
  return { start: start.toISOString().slice(0,10), end: end.toISOString().slice(0,10) };
}

function selectedRange(context: any, question: string) {
  const today = String(context?.today_istanbul || new Date().toISOString().slice(0,10));
  if (fold(question).includes("bu ay")) {
    const d = new Date(today + "T00:00:00Z");
    return { start: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString().slice(0,10), end: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth()+1, 0)).toISOString().slice(0,10) };
  }
  const preference = context?.payroll_period_preference;
  if (preference?.start_date && preference?.end_date) return { start: preference.start_date, end: preference.end_date };
  return payPeriodFor(today, null, context?.user_settings);
}

function auditText(audit: any) {
  const out: string[] = ["Kayıt denetimi — ön inceleme"];
  const weeks = audit?.weekly_work_review || [];
  const flags = weeks.filter((w: any) => Number(w.hours_over_45 || 0) > 0 || Number(w.contract_hours_overrun || 0) > 0);
  if (flags.length) {
    out.push("\nHaftalık çalışma:");
    for (const w of flags.slice(-8)) {
      out.push("• " + w.week_start + "–" + w.week_end + ": " + w.recorded_hours + " saat kayıtlı; sözleşme üstü " + w.contract_hours_overrun + " saat, 45 saat üstü " + w.hours_over_45 + " saat. " + (w.legal_overtime_status || ""));
    }
  } else out.push("\nTamamlanmış haftalarda kayıtlı 45 saat aşımı tespit edilmedi.");
  const unconfirmed = audit?.attendance_needs_confirmation || [];
  if (unconfirmed.length) out.push("\nKatılım teyidi gereken geçmiş vardiyalar (" + unconfirmed.length + "): " + unconfirmed.slice(0,10).map((x:any)=>x.date + " (" + x.shift + ")").join(", ") + ". Bunlar devamsızlık sayılmaz; işe gidip gitmediğinizi işaretleyin.");
  const daily = audit?.daily_over_11_hours || [];
  if (daily.length) out.push("\nGünlük 11 saat sınırı kontrolü: " + daily.map((x:any)=>x.date + " (" + x.hours + " saat)").join(", "));
  const overlap = audit?.attended_during_recorded_leave || [];
  if (overlap.length) out.push("\nİzinle çakışan işe gittim kayıtları: " + overlap.map((x:any)=>x.date).join(", ") + ". İzin veya katılım kaydının doğruluğunu kontrol edin.");
  out.push("\nİşyeri aylık hedefi: " + (audit?.employer_monthly_target_hours || "tanımlı değil") + " saat. Bu hedef tek başına kanuni fazla mesai ölçütü değildir.");
  if (audit?.averaging_enabled) out.push("Denkleştirme ayarı açık görünüyor; geçerli anlaşma ve dönem ortalaması doğrulanmadan kesin fazla mesai sonucu çıkarılamaz.");
  out.push("\nSınır: Bu sonuç yalnızca kayıtlı ve işe gidildiği işaretlenmiş vardiyalara dayanır. Giriş/çıkış saatleri bulunmadığı için vardiyalar arası 11 saat dinlenme, kesintisiz 24 saat hafta tatili ve gerçek gece çalışma süresi kesin hesaplanamaz.");
  return out.join("\n");
}

const legal = [
  { keys:["fazla mesai","fazla calisma","45 saat","fazla surelerle"], answer:"4857 sayılı İş Kanunu kapsamındaki işçilerde genel ölçüt haftalık 45 saattir. Geçerli denkleştirme yoksa 45 saati aşan çalışma kural olarak %50 zamlı (1,5 kat) fazla çalışmadır. Sözleşmen 45 saatin altındaysa sözleşme süresini aşan ve 45 saate kadar olan bölüm %25 zamlı (1,25 kat) fazla sürelerle çalışmadır. Aylık 180 saat hedefi tek başına kanuni fazla mesai sınırı değildir. Kesin hesap için haftalık fiili saatler, sözleşme ve varsa denkleştirme anlaşması gerekir." },
  { keys:["gece calisma","gece vardiyasi","7.5 saat"], answer:"Genel gece dönemi 20:00–06:00 arasıdır. Gece çalışması kural olarak 7,5 saati aşamaz; turizm, özel güvenlik, sağlık ve petrol faaliyetleri gibi kanuni istisnalar özel şartlara bağlıdır. Sadece 'gece vardiyası' etiketi gerçek gece çalışma süresini kanıtlamaz; giriş-çıkış saatleri ve sektör bilgisi gerekir." },
  { keys:["yillik izin","izin gunu","yillik ucretli izin"], answer:"4857 kapsamındaki işçide yıllık ücretli izin için en az 1 yıl kıdem gerekir. Asgari süreler 1–5 yıl (5 dahil) 14 gün, 5 yıldan fazla–15 yıldan az 20 gün, 15 yıl ve üzeri 26 gündür. 18 yaş ve altı ile 50 yaş ve üzerindekilerde en az 20 gün uygulanır. Hafta tatili ve ulusal bayram/genel tatil günleri yıllık izin süresinden sayılmaz. Sözleşme veya TİS daha uzun izin verebilir." },
  { keys:["resmi tatil","bayram mesaisi","ulusal bayram"], answer:"Ulusal bayram/genel tatilde çalışılırsa 4857 sayılı Kanun m.47 uyarınca ayrıca bir günlük ücret doğar. Hafta sonu kendiliğinden resmî tatil değildir. Resmî tatil ücreti ile haftalık fazla çalışma hesabı ayrı kalemlerdir; aynı saat için mükerrer hesap yapılmamalıdır." },
  { keys:["hafta tatili","haftalik izin","24 saat dinlenme"], answer:"Genel kural, yedi günlük zaman dilimi içinde kesintisiz en az 24 saat hafta tatilidir. Tatilin mutlaka pazar günü olması gerekmez. Takvimde yalnızca izin günü etiketi bulunması, kesintisiz dinlenme süresini tek başına kanıtlamaz; gerçek çalışma saatleri gerekir." },
  { keys:["mola","ara dinlenme","yemek molasi"], answer:"Ara dinlenmesi çalışma süresinden sayılmaz. Günlük çalışma 4 saat veya daha azsa en az 15 dakika; 4 saati aşan–7,5 saate kadarsa en az 30 dakika; 7,5 saati aşarsa en az 1 saat ara dinlenmesi gerekir. Mola fiilen kullandırılmadıysa otomatik düşülmüş varsayılmamalıdır." },
  { keys:["eksik calisma","eksik saat","maas kesintisi","calistirmadi"], answer:"Eksik görünen saatler otomatik olarak devamsızlık veya ücret kesintisi anlamına gelmez. İşçinin mazereti, işverenin vardiya vermemesi, işçinin çalışmaya hazır olduğu halde çalıştırılmaması, kısmi süreli sözleşme, geçerli telafi çalışması ve denkleştirme ayrı ayrı incelenmelidir. Puantaj, vardiya çizelgesi, bordro, banka dekontu ve yazışmaları karşılaştırmak gerekir." }
];

function makeAction(question: string, context: any) {
  const q = fold(question);
  const dates = dateMatches(question).filter(validDate);
  const date = dates[0];
  const explicitAdd = /\b(ekle|olustur|yaz|kaydet|gir)\b/.test(q);
  if (/izin/.test(q) && explicitAdd) {
    if (!date) return { answer:"İzin taslağı hazırlayabilmem için başlangıç tarihini yazın (ör. 25.12.2026). Birden fazla günse bitiş tarihini de belirtin.", action:null };
    const type = /ucretsiz/.test(q) ? "unpaid" : /mazeret|rapor/.test(q) ? "excuse" : /yillik/.test(q) ? "annual" : null;
    if (!type) return { answer:"İzin türünü belirtin: yıllık, mazeret veya ücretsiz izin.", action:null };
    return { answer:"Aşağıdaki izin kaydını hazırladım. Tarih ve izin türünü kontrol edin; onayınızdan önce kaydedilmeyecek.", action:{type:"leave_create",payload:{start_date:date,end_date:dates[1]||date,leave_type:type,note:null}} };
  }
  if (/ise gittim|ise gitmedim|katilim/.test(q) && date) {
    const attended = !/gitmedim|gitmedigim|gitmedigin/.test(q);
    return { answer:date+" tarihli vardiya katılımını "+(attended?"işe gittim":"işe gitmedim")+" olarak güncellemek üzere hazırladım.", action:{type:"attendance_update",payload:{work_date:date,attended}} };
  }
  if (/vardiya/.test(q) && explicitAdd) {
    if (!date) return {answer:"Vardiya eklemek için tarihi yazın (ör. 25.12.2026).",action:null};
    const shift = /gece/.test(q) ? "night" : /gunduz/.test(q) ? "day" : /izin|bos gun|tatil/.test(q) ? "off" : null;
    if (!shift) return {answer:"Vardiya türünü belirtin: gündüz, gece veya izin.",action:null};
    const h = question.match(/(\d+(?:[.,]\d+)?)\s*saat/);
    const configuredHours = Number(context?.user_settings?.default_work_hours ?? context?.work_rule_profile?.defaultWorkHours ?? 8);\n    const duration = shift==="off" ? 0 : (h ? Number(h[1].replace(",",".")) : (Number.isFinite(configuredHours) && configuredHours > 0 ? configuredHours : 8));
    const attended = /ise gittim|calistim/.test(q);
    return {answer:date+" için "+({day:"gündüz",night:"gece",off:"izin"} as any)[shift]+" vardiyasını "+duration+" saat olarak hazırladım. Katılım: "+(attended?"işe gittim":"henüz teyit edilmedi")+".",action:{type:"shift_upsert",payload:{work_date:date,shift_type:shift,work_duration_hours:duration,extra_shift_hours:0,extra_shift_type:null,attended,note:null}}};
  }
  if (/yemek/.test(q) && explicitAdd) {
    if (!date) return {answer:"Yemek kaydı için tarihi yazın.",action:null};
    const amount=moneyFrom(question);
    if (!amount) return {answer:"Yemek tutarını TL olarak yazın (ör. 535 TL).",action:null};
    return {answer:date+" tarihine "+trMoney(amount)+" TL yemek kaydı hazırladım.",action:{type:"meal_upsert",payload:{work_date:date,meal_allowance:amount}}};
  }
  if (/(gelir|gider)/.test(q) && explicitAdd) {
    if (!date) return {answer:"Gelir/gider kaydı için işlem tarihini yazın.",action:null};
    const amount=moneyFrom(question);
    if (!amount) return {answer:"Tutarı TL olarak belirtin (ör. 1500 TL).",action:null};
    const period=payPeriodFor(date,context?.payroll_period_preference,context?.user_settings);
    const type=/gider/.test(q)?"expense":"income";
    const category=/maas/.test(q)?"Maaş":/yemek/.test(q)?"Yemek":/kira/.test(q)?"Kira":"Diğer";
    return {answer:date+" tarihine "+trMoney(amount)+" TL "+(type==="income"?"gelir":"gider")+" kaydı hazırladım. Maaş dönemi: "+period.start+" – "+period.end+".",action:{type:"income_expense_create",payload:{entry_type:type,entry_date:date,category,description:null,amount,period_start:period.start,period_end:period.end}}};
  }
  return null;
}

export function buildDeterministicReply(question: string, context: any, history: any[] = []) {
  const q=fold(question);
  let action=makeAction(question,context);
  if(!action && history.length > 1) {
    const previousUser=[...history.slice(0,-1)].reverse().find((m:any)=>m?.role==="user" && typeof m.content==="string");
    const previousAssistant=[...history.slice(0,-1)].reverse().find((m:any)=>m?.role==="assistant" && typeof m.content==="string");
    const askedForDetails=previousAssistant && /tarih|tutar|izin turu|vardiya turu|baslangic tarih/i.test(fold(previousAssistant.content));
    if(previousUser && askedForDetails) action=makeAction(previousUser.content+" "+question,context);
  }
  if(action) return action;
  if (/denetle|incele|kontrol et|kayitlarimi|eksik kayit|mesai ve kayit/.test(q)) return {answer:auditText(context?.proactive_audit||{}),action:null};
  if (/\b(kaç|kac) saat|toplam mesai|bu ay.*calis/.test(q)) {
    const range=selectedRange(context,question);
    const shifts=(context?.shift_records||[]).filter((s:any)=>s.attended===true && s.work_date>=range.start && s.work_date<=range.end);
    const total=shifts.reduce((sum:number,s:any)=>sum+Number(s.work_duration_hours||0)+Number(s.extra_shift_hours||0),0);
    return {answer:range.start+" – "+range.end+" döneminde kayıtlı ve işe gidildiği onaylanmış toplam "+hours(total)+" saat görünüyor ("+shifts.length+" vardiya). Bu toplam yalnızca seçili dönem ve mevcut kayıtlara dayanır; işaretlenmemiş vardiyalar dahil değildir.",action:null};
  }
  for(const item of legal){if(item.keys.some(k=>q.includes(fold(k))))return {answer:item.answer,action:null};}
  if(/gelir|gider|harcama|kazanc/.test(q)){
    const range=selectedRange(context,question);
    const entries=(context?.income_expense_records||[]).filter((e:any)=>e.entry_date>=range.start && e.entry_date<=range.end);
    const income=entries.filter((e:any)=>e.entry_type==="income").reduce((s:number,e:any)=>s+Number(e.amount||0),0);
    const expense=entries.filter((e:any)=>e.entry_type==="expense").reduce((s:number,e:any)=>s+Number(e.amount||0),0);
    return {answer:range.start+" – "+range.end+" döneminde kayıtlı gelir toplamı "+trMoney(income)+" TL, gider toplamı "+trMoney(expense)+" TL; fark "+trMoney(income-expense)+" TL. Bu, yalnızca seçili döneme girilmiş kayıtların toplamıdır.",action:null};
  }
  if(/merhaba|selam|iyi gunler|iyi aksamlar/.test(q)) return {answer:"Merhaba! Vardiya, mesai, izin, yemek ve gelir-gider kayıtlarını inceleyebilirim. Örneğin “mesai kayıtlarımı denetle” veya “fazla mesai hakkım nedir?” yazabilirsiniz.",action:null};
  return {answer:"Bu isteği mevcut anahtarsız yardımcı motorun tanıdığı bir konuya eşleyemedim. Şunları yapabilirim: mesai/katılım denetimi, fazla çalışma ve izin hakları hakkında bilgi, kayıtlı saat ve gelir-gider özeti, tarih belirterek vardiya/izin/yemek/gelir-gider taslağı hazırlama. Daha serbest sohbet ve her cümleyi anlayan bir dil modeli bu sürümde yok; bu sistem dış API kullanmadan kurallarla çalışır.",action:null};
}
