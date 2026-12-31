// Deterministic domain assistant and safe fallback for Mesai Takip; Gemini is the primary model in index.ts.
const fold = (value: unknown) => String(value ?? "")
  .toLocaleLowerCase("tr-TR")
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .replace(/ı/g, "i")
  .replace(/İ/g, "i")
  .replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ü/g, "u")
  .replace(/\s+/g, " ").trim();


const TURKISH_DICTIONARY = {
  actionVerbs: ["ekle","olustur","yaz","kaydet","gir","isle","kayda al","tanımla"],
  leaveIntent: ["izinliyim","izinli goster","izin yaz","izin ekle","izin kaydet","izin gir","izin talebi","izin kullanacagim","izin kullanmak istiyorum","izinli olacagim","raporluyum","raporlu goster","rapor yaz","rapor ekle","rapor kaydet","rapor gir"],
  leaveTypes: {
    other: ["normal","normal izin","standart","normal mazeretsiz izin"],
    annual: ["yillik","yillik izin","senelik","senelik izin"],
    excuse: ["mazeret","mazeretli","mazeret izni"],
    sick: ["rapor","raporlu","hastalik raporu","saglik raporu","istirahat raporu"],
    unpaid: ["ucretsiz","ucretsiz izin","parasiz izin","maasiz izin"]
  }
};
const hasPhrase = (text: string, phrases: string[]) => phrases.some((phrase) => {
  const p = fold(phrase);
  return p.length <= 3 ? new RegExp("\\b" + p + "\\b").test(text) : text.includes(p);
});
const isLeaveRequest = (text: string) => {
  const q = fold(text);
  return hasPhrase(q, TURKISH_DICTIONARY.leaveIntent) ||
    (detectLeaveType(q) !== null && /(?:izin|rapor)/.test(q)) ||
    (/(?:izin|rapor)/.test(q) && hasPhrase(q, ["goster","yaz","ekle","kaydet","gir","isle","kayda al","talep","kullanacagim","kullanmak istiyorum","izinliyim","izinli olacagim","raporluyum","raporlu"]));
};
const detectLeaveType = (text: string) => {
  const q = fold(text);
  for (const [type, aliases] of Object.entries(TURKISH_DICTIONARY.leaveTypes)) {
    if (hasPhrase(q, aliases as string[])) return type;
  }
  return null;
};
const isLeaveTypeQuestion = (text: string) => {
  const q = fold(text);
  return /izin.{0,18}tur|tur.{0,18}izin|hangi izin|izin turunu belirt|izin turunu sec/.test(q);
};

const dateMatches = (text: string, todayValue?: string) => {
  const matches = [...text.matchAll(/\b(\d{4}-\d{2}-\d{2}|\d{1,2}[./-]\d{1,2}[./-]\d{4})\b/g)];
  const found = matches.map(m => {
    const raw = m[1];
    if (/^\d{4}-/.test(raw)) return raw;
    const parts = raw.split(/[./-]/);
    return parts[2] + "-" + parts[1].padStart(2, "0") + "-" + parts[0].padStart(2, "0");
  });
  const today = validDate(String(todayValue || "")) ? String(todayValue) : "";
  if (today) {
    const q = fold(text);
    const base = Date.parse(today + "T00:00:00Z");
    const addDays = (n: number) => new Date(base + n * 86400000).toISOString().slice(0, 10);
    if (/\bbugun\b/.test(q)) found.unshift(today);
    else if (/\bdun\b/.test(q)) found.unshift(addDays(-1));
    else if (/\byarin\b/.test(q)) found.unshift(addDays(1));
    else if (/\b(?:onceki gun|evvelsi gun)\b/.test(q)) found.unshift(addDays(-2));
    else if (/\b(?:ertesi gun)\b/.test(q)) found.unshift(addDays(2));
    else {
      const weekdays: Record<string, number> = {pazar:0,pazartesi:1,sali:2,carsamba:3,persembe:4,cuma:5,cumartesi:6};
      const dayName = Object.keys(weekdays).find(day => new RegExp("\\b" + day + "\\b").test(q));
      if (dayName && /gecen|geçen|onceki|onceki hafta/.test(q)) {
        const current = new Date(base).getUTCDay();
        let diff = (current - weekdays[dayName] + 7) % 7;
        if (diff === 0) diff = 7;
        found.unshift(addDays(-diff));
      }
    }
  }
  return found;
};
function parseTimeRange(question: string, context: any) {
  const clean = question.replace(/\b(?:\d{4}-\d{2}-\d{2}|\d{1,2}[./-]\d{1,2}[./-]\d{4})\b/g, " ");
  const matches = [...clean.matchAll(/\b(\d{1,2})[:.](\d{2})\b/g)];
  if (matches.length < 2) return null;
  const sh = Number(matches[0][1]), sm = Number(matches[0][2]);
  const eh = Number(matches[1][1]), em = Number(matches[1][2]);
  if (sh > 23 || eh > 23 || sm > 59 || em > 59) return null;
  const start = sh * 60 + sm, end = eh * 60 + em;
  const elapsed = (end - start + 1440) % 1440;
  if (elapsed <= 0 || elapsed > 20 * 60) return null;
  const configured = Number(context?.user_settings?.schedule_break_minutes ?? 60);
  const breakMinutes = Number.isFinite(configured) && configured >= 0 && configured <= 240 ? configured : 60;
  const time = (h:number,m:number) => String(h).padStart(2,"0")+":"+String(m).padStart(2,"0");
  return {start_time:time(sh,sm),end_time:time(eh,em),crosses_midnight:end<=start,elapsed_minutes:elapsed,break_minutes,work_duration_hours:Math.round(Math.max(0,elapsed-breakMinutes)/60*100)/100};
}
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
  const monthNames = ["ocak","subat","mart","nisan","mayis","haziran","temmuz","agustos","eylul","ekim","kasim","aralik"];
  const explicitMonth = fold(question).match(/\b(ocak|subat|mart|nisan|mayis|haziran|temmuz|agustos|eylul|ekim|kasim|aralik)\s+(20\d{2})\b/);
  if (explicitMonth) {
    const month = monthNames.indexOf(explicitMonth[1]);
    const year = Number(explicitMonth[2]);
    return { start: new Date(Date.UTC(year, month, 1)).toISOString().slice(0,10), end: new Date(Date.UTC(year, month + 1, 0)).toISOString().slice(0,10) };
  }
  if (fold(question).includes("bu ay")) {
    const d = new Date(today + "T00:00:00Z");
    return { start: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString().slice(0,10), end: new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth()+1, 0)).toISOString().slice(0,10) };
  }
  const preference = context?.payroll_period_preference;
  if (preference?.start_date && preference?.end_date) return { start: preference.start_date, end: preference.end_date };
  return payPeriodFor(today, null, context?.user_settings);
}

function auditText(audit: any) {
  const out: string[] = ["Genel sistem ve kayıt kontrolü — ön inceleme"];
  if (!audit) return "Kontrol verileri alınamadı. Lütfen tekrar deneyin.";
  out.push("\nKayıt özeti: " + Number(audit.shift_record_count || 0) + " vardiya, " + Number(audit.confirmed_attendance_count || 0) + " işe gidildi teyidi, " + Number(audit.leave_record_count || 0) + " izin ve " + Number(audit.finance_record_count || 0) + " gelir/gider kaydı bulundu.");
  if (!audit.user_settings_configured) out.push("\nKontrol: Kişisel vardiya/hesaplama ayarları bulunamadı veya varsayılanlar kullanılıyor. Ayarlar bölümünden döngü, başlangıç tarihi ve hedef saati doğrulayın.");
  if (!audit.work_rule_profile_configured) out.push("\nKontrol: Ayrıntılı çalışma kuralı profili kayıtlı değil. Haftalık sözleşme süresi, mola ve varsa denkleştirme bilgileri eksik olabilir.");
  const weeks = audit.weekly_work_review || [];
  const flags = weeks.filter((w: any) => Number(w.hours_over_45 || 0) > 0 || Number(w.contract_hours_overrun || 0) > 0);
  if (flags.length) {
    out.push("\nHaftalık çalışma ön kontrolü:");
    for (const w of flags.slice(-8)) out.push("• " + w.week_start + "–" + w.week_end + ": " + w.recorded_hours + " saat kayıtlı; sözleşme üstü " + w.contract_hours_overrun + " saat, 45 saat üstü " + w.hours_over_45 + " saat. " + (w.legal_overtime_status || ""));
  } else out.push("\nİşe gidildiği işaretli tamamlanmış haftalarda kayıtlı 45 saat aşımı görünmüyor.");
  const unconfirmed = audit.attendance_needs_confirmation || [];
  if (unconfirmed.length) out.push("\nKatılım teyidi gereken geçmiş vardiyalar (" + unconfirmed.length + "): " + unconfirmed.slice(0,10).map((x:any)=>x.date + " (" + x.shift + ")").join(", ") + ". Bunlar devamsızlık sayılmaz; işe gidip gitmediğinizi işaretleyin.");
  if ((audit.invalid_duration_dates || []).length) out.push("\nÇalışma süresi eksik/geçersiz görünen tarihler: " + audit.invalid_duration_dates.slice(0,10).join(", ") + ".");
  if ((audit.daily_over_11_hours || []).length) out.push("\nGünlük 11 saat sınırı için ayrıca incelenmesi gereken kayıtlar: " + audit.daily_over_11_hours.map((x:any)=>x.date + " (" + x.hours + " saat)").join(", "));
  if ((audit.attended_during_recorded_leave || []).length) out.push("\nİzinle çakışan işe gidildi kayıtları: " + audit.attended_during_recorded_leave.map((x:any)=>x.date).join(", ") + ". Kayıtların doğruluğunu kontrol edin.");
  out.push("\nAylık işyeri hedefi: " + (audit.employer_monthly_target_hours || "tanımlı değil") + " saat. Bu hedef tek başına kanuni fazla mesai ölçütü değildir.");
  if (audit.averaging_enabled) out.push("Denkleştirme ayarı açık görünüyor; geçerli anlaşma ve dönem ortalaması doğrulanmadan kesin fazla mesai sonucu çıkarılamaz.");
  out.push("\nSınırlar: Bu inceleme yalnızca uygulamada bulunan kayıtları kapsar. Katılımı teyit edilmemiş vardiyalar çalışılmış saat toplamına dahil edilmedi. Gerçek giriş-çıkış ve mola saatleri yoksa dinlenme süreleri ve gece çalışması kesin hesaplanamaz. Kayıt yokluğu, gerçekte çalışma/izin olmadığı anlamına gelmez.");
  return out.join("\n");
}
const legal = [
  { keys:["fazla mesai","fazla calisma","45 saat","fazla surelerle"], answer:"4857 sayılı İş Kanunu kapsamındaki işçilerde genel ölçüt haftalık 45 saattir. Geçerli denkleştirme yoksa 45 saati aşan çalışma kural olarak %50 zamlı (1,5 kat) fazla çalışmadır. Sözleşmen 45 saatin altındaysa sözleşme süresini aşan ve 45 saate kadar olan bölüm %25 zamlı (1,25 kat) fazla sürelerle çalışmadır. Aylık 180 saat hedefi tek başına kanuni fazla mesai sınırı değildir. Kesin hesap için haftalık fiili saatler, sözleşme ve varsa denkleştirme anlaşması gerekir." },
  { keys:["gece calisma","gece vardiyasi","7.5 saat"], answer:"Genel gece dönemi 20:00–06:00 arasıdır. Gece çalışması kural olarak 7,5 saati aşamaz; turizm, özel güvenlik, sağlık ve petrol faaliyetleri gibi kanuni istisnalar özel şartlara bağlıdır. Sadece 'gece vardiyası' etiketi gerçek gece çalışma süresini kanıtlamaz; giriş-çıkış saatleri ve sektör bilgisi gerekir." },
  { keys:["yillik izin","izin gunu","yillik ucretli izin"], answer:"4857 kapsamındaki işçide yıllık ücretli izin için en az 1 yıl kıdem gerekir. Asgari süreler 1–5 yıl (5 dahil) 14 gün, 5 yıldan fazla–15 yıldan az 20 gün, 15 yıl ve üzeri 26 gündür. 18 yaş ve altı ile 50 yaş ve üzerindekilerde en az 20 gün uygulanır. Hafta tatili ve ulusal bayram/genel tatil günleri yıllık izin süresinden sayılmaz. Sözleşme veya TİS daha uzun izin verebilir." },
  { keys:["resmi tatil","bayram mesaisi","ulusal bayram"], answer:"Ulusal bayram/genel tatilde çalışılırsa 4857 sayılı Kanun m.47 uyarınca ayrıca bir günlük ücret doğar. Hafta sonu kendiliğinden resmî tatil değildir. Resmî tatil ücreti ile haftalık fazla çalışma hesabı ayrı kalemlerdir; aynı saat için mükerrer hesap yapılmamalıdır." },
  { keys:["hafta tatili","haftalik izin","24 saat dinlenme"], answer:"Genel kural, yedi günlük zaman dilimi içinde kesintisiz en az 24 saat hafta tatilidir. Tatilin mutlaka pazar günü olması gerekmez. Takvimde yalnızca izin günü etiketi bulunması, kesintisiz dinlenme süresini tek başına kanıtlamaz; gerçek çalışma saatleri gerekir." },
  { keys:["mola","ara dinlenme","yemek molasi"], answer:"Ara dinlenmesi çalışma süresinden sayılmaz. Günlük çalışma 4 saat veya daha azsa en az 15 dakika; 4 saati aşan–7,5 saate kadarsa en az 30 dakika; 7,5 saati aşarsa en az 1 saat ara dinlenmesi gerekir. Mola fiilen kullandırılmadıysa otomatik düşülmüş varsayılmamalıdır." },
  { keys:["eksik calisma","eksik saat","maas kesintisi","calistirmadi"], answer:"Eksik görünen saatler otomatik olarak devamsızlık veya ücret kesintisi anlamına gelmez. İşçinin mazereti, işverenin vardiya vermemesi, işçinin çalışmaya hazır olduğu halde çalıştırılmaması, kısmi süreli sözleşme, geçerli telafi çalışması ve denkleştirme ayrı ayrı incelenmelidir. Puantaj, vardiya çizelgesi, bordro, banka dekontu ve yazışmaları karşılaştırmak gerekir." },
  { keys:["vardiyali calisanlarin haklari","vardiyali calisan haklari","vardiya calisan haklari","vardiyali calisma haklari","posta halinde calisma"], answer:"Vardiyalı/postalı çalışmada temel kontroller şunlardır: vardiya saatleri ve molalar işyerinde ilan edilmeli; günlük çalışma ve haftalık süre sınırları korunmalı; gece çalışmasının 7,5 saat sınırı ve kanuni sektör istisnaları ayrıca incelenmeli; vardiya değişiminde en az 11 saat kesintisiz dinlenme sağlanmalı; yedi günlük dönemde en az 24 saat hafta tatili verilmelidir. Gece-gündüz postalarının nöbetleşme düzeni Postalar Yönetmeliği m.8'e göre değerlendirilir. İşyerinin sektörü, gerçek giriş-çıkış saatleri ve sözleşme bilinmeden kesin ihlal kararı verilemez." },
  { keys:["gunluk 11 saat","11 saat calisma","gunde 11 saat","gunluk calisma siniri"], answer:"4857 m.63 uyarınca genel kuralda günlük çalışma süresi 11 saati aşamaz. Bu, haftalık 45 saat sınırından ayrı bir günlük kontroldür. Günlük fiili çalışma hesabında fiilen kullandırılan ve çalışma süresinden sayılmayan ara dinlenmeleri ayrılır. Sektör ve özel mevzuat istisnaları ayrıca kontrol edilmelidir." },
  { keys:["vardiya arasi dinlenme","iki vardiya arasi","11 saat dinlenme","postalar arasi dinlenme"], answer:"Vardiya/posta değişiminde işçi kesintisiz en az 11 saat dinlendirilmeden çalıştırılamaz (Postalar Halinde Çalışma Yönetmeliği m.9; 4857 m.69). Bunun için önceki vardiyanın gerçek bitişi ve sonraki vardiyanın gerçek başlangıcı gerekir. Yalnızca takvimdeki gündüz/gece etiketiyle kesin sonuç çıkarılamaz." },
  { keys:["gece vardiya donusumu","gece gunduz donusumu","posta degisimi","gece postasi"], answer:"Gece ve gündüz postalarıyla nöbetleşe çalışmada Postalar Yönetmeliği m.8 dikkate alınır: genel düzen bir iş haftasından fazla gece postasında çalıştırılan işçinin sonraki iş haftasında gündüz postasına alınmasıdır; işin niteliği ve iş sağlığı-güvenliği gözetilerek iki haftalık nöbetleşme de uygulanabilir. Bu kuralın uygulanması için işyerinin yönetmelik kapsamındaki postalı çalışma niteliği doğrulanmalıdır." },
  { keys:["gece calisma suresi","gece 7.5","gece calismasi kac saat"], answer:"Gece dönemi genel olarak 20:00–06:00 arasındadır. Gece çalışması kural olarak 7,5 saati geçemez. Turizm, özel güvenlik, sağlık ve petrol araştırma/arama/sondaj işlerinde yazılı onay şartıyla özel istisnalar bulunur. Bu istisna otomatik fazla mesai hakkı veya serbest çalışma anlamına gelmez; 4857 m.41'deki gece çalışmasında fazla çalışma yasağı da ayrıca değerlendirilir." },
  { keys:["hafta tatili hakki","hafta tatili kac saat","24 saat tatil"], answer:"Genel kural, yedi günlük zaman dilimi içinde kesintisiz en az 24 saat hafta tatilidir (4857 m.46). Postalı çalışmada tatil nöbetleşe verilir (Postalar Yönetmeliği m.11). Tatilin pazar günü olması şart değildir. Vardiya planındaki 'izin' etiketi tek başına kesintisiz 24 saat dinlenmeyi kanıtlamaz; fiili saatler gerekir." },
  { keys:["vardiya dongusu kanuni mi","2 2 2 yasal mi","2+2+2","vardiya duzeni yasal mi"], answer:"Türkiye iş mevzuatında herkes için zorunlu tek bir 2+2+2 veya 3+3 vardiya döngüsü yoktur. Döngü; işin niteliği, sözleşme/TİS, postalı çalışma kuralları, günlük ve haftalık süreler, gece çalışması, vardiya arası 11 saat dinlenme ve hafta tatili şartlarıyla birlikte incelenir. Döngü adının kendisi tek başına yasal veya yasadışı olduğunu göstermez." },
  { keys:["dogum izni","analik izni","sut izni","koruyucu aile izni"], answer:"4857 m.74'ün 22.12.2026 tarihinde erişilen güncel metninde doğumdan önce 8 ve doğumdan sonra 16 hafta olmak üzere toplam 24 hafta analık izni düzenlenir; çoğul gebelikte doğum öncesi süreye 2 hafta eklenir. Bir yaşından küçük çocuk için günde toplam 1,5 saat süt izni vardır ve kullanım saatini işçi belirler. 22.04.2026 tarihli 7578 sayılı Kanunla koruyucu aile olan işçiye, çocuğun tesliminden sonra talep üzerine 10 gün ücretsiz izin hükmü eklenmiştir. Kişinin statüsü ve güncel m.74 koşulları ayrıca doğrulanmalıdır." }
];

const shiftLabel = (value: string) => value === "day" ? "Gündüz" : value === "night" ? "Gece" : "İzin";
const dateTR = (value: string) => {
  const [y,m,d] = value.split("-");
  return d + "." + m + "." + y;
};
function cycleFor(context: any) {
  const settings = context?.user_settings || {};
  const model = String(settings.schedule_model || "");
  const anchor = String(settings.schedule_start_date || settings.cycle_anchor_date || "");
  if (!validDate(anchor)) return { error: "Kişisel vardiya başlangıç tarihi kayıtlı değil." };
  if (model === "12_24" || model === "12_36") return { error: model.replace("_","/") + " saat bazlı döngüdür. Başlangıç saati ve görev/dinlenme süreleri saat bazında tanımlanmadan günlük takvim hesabı güvenilir olmaz." };
  if (model === "weekdays") {
    const workdays = Array.isArray(settings.schedule_workdays) ? settings.schedule_workdays.map(Number) : [1,2,3,4,5];
    return { anchor, model, weekdays: workdays, pattern: null };
  }
  const source = settings.schedule_pattern;
  if (!Array.isArray(source) || !source.length) return { error: "Vardiya döngüsü tanımlanmamış. Gündüz/gece/izin sırasını ve her bloğun gün sayısını kaydet." };
  const pattern: string[] = [];
  for (const item of source) {
    const type = String(item?.type || "");
    const days = Number(item?.days);
    if (!["day","night","off"].includes(type) || !Number.isFinite(days) || days <= 0 || !Number.isInteger(days)) {
      return { error: "Kayıtlı döngüde tam gün olmayan veya geçersiz bir blok var. 12/24 ve 12/36 gibi saat bazlı modelleri günlük döngüye yuvarlamayacağım." };
    }
    if (pattern.length + days > 90) return { error: "Döngü 90 günden uzun; güvenli takvim hesabı için lütfen modeli kontrol et." };
    for (let i=0;i<days;i++) pattern.push(type);
  }
  if (!pattern.length) return { error: "Döngü boş görünüyor." };
  // cycle_anchor_shift is the zero-based position within the saved pattern for the anchor date.
  // Example: 1 means the anchor date is the second day of the cycle.
  const rawAnchorShift = settings.cycle_anchor_shift == null ? 0 : Number(settings.cycle_anchor_shift);
  if (!Number.isInteger(rawAnchorShift)) return { error: "Referans döngü günü geçersiz. Kişisel vardiya ayarlarını kontrol edin." };
  const anchorShift = ((rawAnchorShift % pattern.length) + pattern.length) % pattern.length;
  return { anchor, model, pattern, anchorShift };
}
function shiftOnDate(context: any, date: string) {
  const cycle: any = cycleFor(context);
  if (cycle.error) return { error: cycle.error };
  if (cycle.weekdays) {
    const weekday = new Date(date + "T00:00:00Z").getUTCDay() || 7;
    return { shift: cycle.weekdays.includes(weekday) ? "day" : "off", detail: "Hafta içi çalışma modeli" };
  }
  const diff = Math.round((Date.parse(date + "T00:00:00Z") - Date.parse(cycle.anchor + "T00:00:00Z")) / 86400000);
  const index = ((diff + (cycle.anchorShift || 0)) % cycle.pattern.length + cycle.pattern.length) % cycle.pattern.length;
  return { shift: cycle.pattern[index], detail: "Referans: " + dateTR(cycle.anchor) + "; referans döngü günü: " + ((cycle.anchorShift || 0)+1) + "/" + cycle.pattern.length + "; döngü: " + cycle.pattern.map((x:string)=>x==="day"?"G":x==="night"?"N":"I").join(",") + "; sorgu tarihinin döngü günü: " + (index+1) + "/" + cycle.pattern.length };
}
function cycleAnswer(question: string, context: any) {
  const dates = dateMatches(question, context?.today_istanbul).filter(validDate);
  const start = dates[0] || String(context?.today_istanbul || "");
  if (!validDate(start)) return "Bugünün tarihi veya sorgu tarihi geçerli değil; tarih bilgisini kontrol edin.";
  const end = dates.length > 1 ? dates[1] : "";
  const count = end ? Math.floor((Date.parse(end+"T00:00:00Z")-Date.parse(start+"T00:00:00Z"))/86400000)+1 : 14;
  if (count < 1) return "Bitiş tarihi başlangıç tarihinden önce. Tarih aralığını kontrol edin.";
  if (count > 31) return "Tek seferde en fazla 31 günlük vardiya takvimi gösterebilirim. Daha kısa bir tarih aralığı belirtin.";
  const rows: string[] = [];
  for(let i=0;i<count;i++){
    const date=new Date(Date.parse(start+"T00:00:00Z")+i*86400000).toISOString().slice(0,10);
    const result=shiftOnDate(context,date);
    if(result.error) return result.error;
    rows.push(dateTR(date)+": "+shiftLabel(result.shift));
  }
  const first=shiftOnDate(context,start);
  const intro=dates.length ? "Planlı vardiya takvimi ("+dateTR(start)+(end?" – "+dateTR(end):"")+"):" : "Kayıtlı döngüye göre bugünden sonraki 14 günlük plan:";
  return intro+"\n"+rows.join("\n")+"\n\nHesap dayanağı: "+(first.detail||"kayıtlı hafta içi çalışma günleri")+". Bu plan tahminidir; fiili çalışma/katılım kaydı ve tek seferlik vardiya değişiklikleri ayrıca kontrol edilmelidir.";
}

function makeAction(question: string, context: any) {
  const q = fold(question);
  const dates = dateMatches(question, context?.today_istanbul).filter(validDate);
  const date = dates[0];
  const explicitAdd = hasPhrase(q, TURKISH_DICTIONARY.actionVerbs);
  // A shift-cycle move is a distinct operation, not a single-day shift edit.
  // This first-stage action is deliberately preview-only: it never changes shift_days or user_settings.
  if (/vardiya/.test(q) && /(kaydir|ileri al|geri al|one al)/.test(q)) {
    if (!date) return { answer:"Vardiya kaydırma taslağı için başlangıç tarihini yazın (ör. 22.01.2027).", action:null };
    const amountMatch = q.match(/(bir|1|iki|2|uc|3)\\s*(?:gun|gunluk)/);
    const amountWord = amountMatch?.[1] || "1";
    const days = ({bir:1,iki:2,uc:3,"1":1,"2":2,"3":3} as any)[amountWord] || 1;
    const direction = /(geri al|geriye|geri kaydir)/.test(q) ? -1 : 1;
    const offsetDays = days * direction;
    const dateLabel = dateTR(date);
    return {
      answer: dateLabel + " tarihinden itibaren vardiya döngüsünü " + (offsetDays > 0 ? days + " gün ileri" : days + " gün geri") + " kaydırma isteğini test taslağı olarak tanıdım. Sonraki vardiyalar da aynı kaydırmaya dahil. Bu yalnızca tanıma/önizleme testidir; gerçek vardiya ve ayar kayıtları değiştirilmeyecek. Onaylarsanız yalnızca test işlemi tamamlanacak.",
      action: { type:"shift_move_preview", payload:{ effective_from:date, offset_days:offsetDays, include_following:true, preview_only:true } }
    };
  }
  // Leave requests must be handled as actions before any legal-knowledge fallback.
  // "Bugün izinli göster beni" and "izin yaz" are record intents, not legal questions.
  if (isLeaveRequest(q) || (/izin/.test(q) && explicitAdd)) {
    if (!date) return { answer:"İzin kaydı için hangi tarihi yazayım? Bugün içinse 'bugün' yazabilirsin; birden fazla günse bitiş tarihini de belirt.", action:null };
    const detectedType = detectLeaveType(q);
    const type = detectedType || (/izinliyim|izinli/.test(q) && !/yillik|mazeret|ucretsiz/.test(q) ? "other" : null);
    if (!type) return { answer:"İzin türünü belirt: normal izin mi, yıllık izin mi, mazeret izni mi, ücretsiz izin mi?", action:null };
    return { answer:"İzin kaydını "+dateTR(date)+" – "+dateTR(dates[1]||date)+" / "+type+" olarak hazırladım. Onaylamadan kaydedilmeyecek.", action:{type:"leave_create",payload:{start_date:date,end_date:dates[1]||date,leave_type:type,note:null}} };
  }
  if (/(ise gittim|ise gitmedim|katilim|vardiyaya gittim|vardiyasina gittim|vardiyada calistim|vardiyasinda calistim)/.test(q) && date) {
    const attended = !/gitmedim|gitmedigim|gitmedigin/.test(q);
    const existing = (context?.shift_records || []).find((s:any) => s.work_date === date);
    let shiftType = /gece/.test(q) ? "night" : /gunduz/.test(q) ? "day" : existing?.shift_type;
    if (!shiftType) {
      const planned = shiftOnDate(context, date);
      if (planned.error) return { answer:"Bu tarihin planlı vardiyasını belirleyemedim. Önce vardiya döngüsü ayarlarını kontrol edin. "+planned.error, action:null };
      shiftType = planned.shift;
    }
    const times = attended ? parseTimeRange(question,context) : null;
    const duration = times ? times.work_duration_hours : Number(existing?.work_duration_hours ?? (shiftType === "off" ? 0 : 11));
    const timeText = times ? " Saat aralığı "+times.start_time+"–"+times.end_time+"; geçen süre "+(times.elapsed_minutes/60)+" saat, kayıtlı mola "+times.break_minutes+" dakika düşülerek "+duration+" saat çalışma hesaplandı." : "";
    const timePayload = times ? {start_time:times.start_time,end_time:times.end_time,crosses_midnight:times.crosses_midnight} : {};
    return { answer:dateTR(date)+" tarihli "+shiftLabel(shiftType)+" vardiyasını "+(attended?"işe gidildi":"işe gidilmedi")+" olarak işaretlemek üzere hazırladım."+timeText+" Onaylamadan kaydedilmeyecek.", action:{type:"attendance_update",payload:{work_date:date,attended,shift_type:shiftType,work_duration_hours:duration,...timePayload}} };
  }
  // Generic "mesai" with a duration means the user's worked shift, not overtime.
  // Overtime is recorded only when the user explicitly says "fazla mesai" / "ek mesai".
  if (/(mesai|calistim|calisma surem)/.test(q) && explicitAdd && !/(fazla mesai|ek mesai|fazla calisma)/.test(q)) {
    if (!date) return {answer:"Çalışma kaydı için tarih belirtin (ör. bugün, dün veya 22.12.2026).",action:null};
    const h = question.match(/(\\d+(?:[.,]\\d+)?)\\s*(?:saat|sa)\\b/i);
    const times = parseTimeRange(question,context);
    const duration = times ? times.work_duration_hours : (h ? Number(h[1].replace(",", ".")) : 11);
    if (!Number.isFinite(duration) || duration <= 0 || duration > 24) return {answer:"Çalışma süresini 24 saati aşmayacak şekilde belirtin.",action:null};
    const existing = (context?.shift_records || []).find((item:any) => item.work_date === date);
    let shiftType = existing?.shift_type;
    if (!shiftType) {
      const planned = shiftOnDate(context, date);
      if (planned.error) return {answer:"Bu tarihin vardiyasını belirleyemedim. "+planned.error,action:null};
      shiftType = planned.shift;
    }
    const timeText = times ? " Saat aralığı "+times.start_time+"–"+times.end_time+"; "+(times.elapsed_minutes/60)+" saat geçen süreden "+times.break_minutes+" dakika kayıtlı mola düşüldü." : "";
    const timePayload = times ? {start_time:times.start_time,end_time:times.end_time,crosses_midnight:times.crosses_midnight} : {};
    return {answer:dateTR(date)+" tarihine "+duration+" saat fiili çalışma ve işe katılım kaydı hazırladım."+timeText+" Bu fazla mesai değil, normal çalışma süresi kaydıdır. Onayınızdan önce kaydedilmeyecek.",action:{type:"attendance_update",payload:{work_date:date,attended:true,shift_type:shiftType,work_duration_hours:duration,...timePayload}}};
  }
  if (/(ek mesai|fazla mesai|fazla calisma|mesai ekle)/.test(q) && explicitAdd) {
    if (!date) return {answer:"Fazla mesai taslağı için tarihi yazın (ör. 15.01.2027).",action:null};
    const h = question.match(/(\d+(?:[.,]\d+)?)\s*(?:saat|sa)\b/i);
    const hours = h ? Number(h[1].replace(",", ".")) : 0;
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) return {answer:"Eklenecek fazla mesai süresini saat olarak belirtin (ör. 2 saat).",action:null};
    const existing = (context?.shift_records || []).find((s:any) => s.work_date === date);
    let shiftType = existing?.shift_type;
    if (!shiftType) {
      const planned = shiftOnDate(context, date);
      if (planned.error) return {answer:"Fazla mesaiyi takvime bağlayabilmem için önce bu tarihin vardiyasını tanımlayın. "+planned.error,action:null};
      shiftType = planned.shift;
    }
    const currentExtra = Number(existing?.extra_shift_hours || 0);
    const totalExtra = currentExtra + hours;
    const baseHours = Number(existing?.work_duration_hours ?? (shiftType === "off" ? 0 : 11));
    return {answer:dateTR(date)+" tarihine "+hours+" saat fazla mesai eklemek üzere taslak hazırladım. Mevcut ek mesai: "+currentExtra+" saat; işlem sonrası toplam: "+totalExtra+" saat. Normal vardiya süresi korunacak. Onayınızdan önce kaydedilmeyecek.",action:{type:"overtime_add",payload:{work_date:date,hours,shift_type:shiftType,work_duration_hours:baseHours}}};
  }
  if (/vardiya/.test(q) && (explicitAdd || /vardiyaya gittim|vardiyasina gittim|vardiyada calistim|vardiyasinda calistim/.test(q))) {
    if (!date) return {answer:"Vardiya kaydı için tarihi belirtin (ör. bugün veya 29.12.2026).",action:null};
    const shift = /gece/.test(q) ? "night" : /gunduz/.test(q) ? "day" : /izin|bos gun|tatil/.test(q) ? "off" : null;
    if (!shift) return {answer:"Vardiya türünü belirtin: gündüz, gece veya izin.",action:null};
    const h = question.match(/(\d+(?:[.,]\d+)?)\s*saat/);
    const times = parseTimeRange(question,context);
    const configuredHours = Number(context?.user_settings?.default_work_hours ?? context?.work_rule_profile?.defaultWorkHours ?? 8);
    const duration = shift==="off" ? 0 : (times ? times.work_duration_hours : (h ? Number(h[1].replace(",",".")) : (Number.isFinite(configuredHours) && configuredHours > 0 ? configuredHours : 8)));
    const attended = /ise gittim|calistim|vardiyaya gittim|vardiyasina gittim|vardiyada calistim|vardiyasinda calistim/.test(q);
    const timeText = times ? " Saat aralığı "+times.start_time+"–"+times.end_time+"; "+(times.elapsed_minutes/60)+" saat geçen süreden "+times.break_minutes+" dakika kayıtlı mola düşüldü." : "";
    const timePayload = times ? {start_time:times.start_time,end_time:times.end_time,crosses_midnight:times.crosses_midnight} : {};
    return {answer:date+" için "+({day:"gündüz",night:"gece",off:"izin"} as any)[shift]+" vardiyasını "+duration+" saat olarak hazırladım."+timeText+" Katılım: "+(attended?"işe gittim":"henüz teyit edilmedi")+".",action:{type:"shift_upsert",payload:{work_date:date,shift_type:shift,work_duration_hours:duration,extra_shift_hours:0,extra_shift_type:null,attended,note:null,...timePayload}}};
  }
  if (/(yemek|yemegi|yemegini|ogle yemegi|oglen yemegi)/.test(q) && explicitAdd) {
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
    // Bind a short answer only to the user request that preceded the assistant clarification.
    const prior = history.slice(0, -1);
    let assistantIndex = -1;
    for (let i = prior.length - 1; i >= 0; i--) {
      if (prior[i]?.role === "assistant" && typeof prior[i].content === "string" &&
          (isLeaveTypeQuestion(prior[i].content) || /tarih|tutar|vardiya turu|baslangic tarih/i.test(fold(prior[i].content)))) {
        assistantIndex = i;
        break;
      }
    }
    if (assistantIndex >= 0) {
      let requestIndex = -1;
      for (let i = assistantIndex - 1; i >= 0; i--) {
        if (prior[i]?.role === "user" && typeof prior[i].content === "string") { requestIndex = i; break; }
      }
      if (requestIndex >= 0) {
        const originalRequest = prior[requestIndex].content;
        action = makeAction(originalRequest + " " + question, context);
      }
    }
  }
  if(action) return action;
  if (/vardiya dongu|vardiya takvim|vardiya plan|vardiya.*hesapla|14 gunluk.*vardiya|hangi vardiya|vardiyam ne|calisma dongu|nobet dongu/.test(q)) return {answer:cycleAnswer(question,context),action:null};
  if (/(vardiya|mesai|calisma).*(ozet|ayrintili)|ayrintili.*(ozet|vardiya|mesai)|yemek.*(hakedi|toplam)|hakedi.*yemek/.test(q)) {
    const range = selectedRange(context, question);
    const records = (context?.shift_records || []).filter((s:any) => s.work_date >= range.start && s.work_date <= range.end);
    const storedHours = records.reduce((sum:number,s:any) => sum + Number(s.work_duration_hours || 0), 0);
    const actualHours = records.filter((s:any) => s.attended === true).reduce((sum:number,s:any) => sum + Number(s.work_duration_hours || 0), 0);
    const extraHours = records.reduce((sum:number,s:any) => sum + Number(s.extra_shift_hours || 0), 0);
    const mealTotal = records.reduce((sum:number,s:any) => sum + Number(s.meal_allowance || 0), 0);
    const lunchTotal = records.reduce((sum:number,s:any) => sum + Number(s.lunch_allowance || 0), 0);
    const eveningTotal = records.reduce((sum:number,s:any) => sum + Number(s.evening_allowance || 0), 0);
    const nightTotal = records.reduce((sum:number,s:any) => sum + Number(s.night_allowance || 0), 0);
    const present = new Set(records.map((s:any) => s.work_date));
    const missing: string[] = [];
    for (let t = Date.parse(range.start + "T00:00:00Z"), end = Date.parse(range.end + "T00:00:00Z"); t <= end; t += 86400000) {
      const date = new Date(t).toISOString().slice(0,10);
      if (!present.has(date)) missing.push(dateTR(date));
    }
    const unconfirmed = records.filter((s:any) => s.attended !== true).map((s:any) => dateTR(s.work_date) + " (" + (s.shift_type === "day" ? "gündüz" : s.shift_type === "night" ? "gece" : "izin") + ")");
    const money = (n:number) => new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(n);
    const lines = [
      range.start + " – " + range.end + " dönemi özeti:",
      "• Kayıtlı çalışma: " + hours(storedHours) + " saat.",
      "• Fiilî çalışma (yalnızca attended=true): " + hours(actualHours) + " saat.",
      "• Fazla mesai: " + hours(extraHours) + " saat.",
      "• Yemek hakedişi: " + money(mealTotal) + " TL (öğle " + money(lunchTotal) + " TL, akşam " + money(eveningTotal) + " TL, gece " + money(nightTotal) + " TL).",
      "• Kayıtlı vardiya sayısı: " + records.length + "."
    ];
    if (unconfirmed.length) lines.push("• Katılımı doğrulanmamış kayıtlar: " + unconfirmed.join(", ") + ". Fiilî çalışma toplamına dahil edilmedi.");
    if (missing.length) lines.push("• Eksik tarihler: " + missing.join(", ") + ". Bu tarihler için vardiya türü tahmin edilmedi.");
    else lines.push("• Eksik tarih yok.");
    return { answer: lines.join("\n"), action: null };
  }
  if (/denetle|incele|kontrol et|kontrol edebilir misin|kontrol eder misin|veri.{0,24}kontrol|kontrol.{0,24}veri|verilerimi|verileri incele|kayitlarimi|eksik kayit|mesai ve kayit/.test(q)) return {answer:auditText(context?.proactive_audit||{}),action:null};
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
  return {answer:"Gemini yapay zekâ bağlantısı şu anda yanıt veremedi; bağlantı yeniden denendiğinde serbest sohbet de kullanılabilir. Şimdilik mesai ve katılım denetimi yapabilir, fazla çalışma ve izin haklarını açıklayabilir, kayıtlı çalışma saatlerini ve gelir-gider özetini inceleyebilir, tarih belirterek vardiya, izin, yemek ve gelir-gider kayıt taslağı hazırlayabilirim. Örneğin “Neler yapabilirsin?”, “Bu ay kaç saat çalıştım?” veya “Fazla mesai hakkım nedir?” diye sorabilirsin.",action:null};
}