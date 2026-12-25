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


function annualOvertimeReport(context: any) {
  const today=String(context?.today_istanbul||new Date().toISOString().slice(0,10));
  const year=today.slice(0,4);
  const rows=(context?.shift_records||[]).filter((s:any)=>s.attended===true && String(s.work_date||"")>=String(Number(year)-1)+"-12-26" && s.work_date<=today);
  const weeks=new Map<string,any[]>();
  for(const s of rows){
    const d=new Date(String(s.work_date)+"T00:00:00Z");
    const monday=new Date(d.getTime()-((d.getUTCDay()+6)%7)*86400000).toISOString().slice(0,10);
    const list=weeks.get(monday)||[];list.push(s);weeks.set(monday,list);
  }
  let overtime=0;const details:string[]=[];
  for(const [start,items] of [...weeks.entries()].sort((a,b)=>a[0].localeCompare(b[0]))){
    let running=0,weekOvertime=0;
    items.sort((a:any,b:any)=>String(a.work_date).localeCompare(String(b.work_date)));
    for(const s of items){
      const dayHours=Number(s.work_duration_hours||0)+Number(s.extra_shift_hours||0);
      const excessToday=Math.max(0,running+dayHours-45)-Math.max(0,running-45);
      running+=dayHours;
      if(String(s.work_date).startsWith(year+"-")){overtime+=excessToday;weekOvertime+=excessToday;}
    }
    if(weekOvertime>0)details.push(start+": "+hours(running)+" saat kayıtlı, bu yıl 45 saat üstü "+hours(weekOvertime)+" saat");
  }
  const unconfirmed=(context?.shift_records||[]).filter((s:any)=>s.attended!==true&&s.shift_type!=="off"&&String(s.work_date||"").startsWith(year+"-")&&s.work_date<=today).length;
  const remaining=270-overtime;
  return {year,overtime:hours(overtime),remaining:hours(Math.max(0,remaining)),exceeded:hours(Math.max(0,-remaining)),details,unconfirmed,attendedDays:rows.filter((s:any)=>String(s.work_date).startsWith(year+"-")).length};
}
function annualOvertimeAnswer(context:any){
  const r=annualOvertimeReport(context);
  const out:string[]=[r.year+" takvim yılı yıllık fazla çalışma ön denetimi:","Haftalık 45 saati aşan kayıtlı çalışma: "+r.overtime+" saat.","270 saat yıllık üst sınıra göre kalan: "+r.remaining+" saat."];
  if(r.exceeded>0)out.push("Kayıtlı toplam sınırı "+r.exceeded+" saat aşmış görünüyor; kayıtlar ve hukuki koşullar ayrıca incelenmeli.");
  if(r.details.length)out.push("45 saat aşımı görülen haftalar: "+r.details.slice(-12).join("; "));
  if(r.unconfirmed)out.push(r.unconfirmed+" geçmiş vardiyada katılım teyidi yok; bu günler hesaba katılmadı ve toplam düşük görünebilir.");
  if(!r.attendedDays)out.push("Bu yıl işe gidildiği onaylanmış kayıt bulunmuyor; 0 saat gerçek çalışılmadığını kanıtlamaz.");
  out.push("Yöntem: yalnızca işe gidildiği işaretli vardiyalarda, her haftanın 45 saati aşan kısmı toplandı. 180 saat aylık işyeri hedefi bu hesaptan ayrıdır. Denkleştirme, sözleşme, sektör istisnası ve eksik fiilî kayıtlar sonucu değiştirebilir. Bu nedenle sonuç kayıt temelli ön denetimdir; kesin hukuki tespit değildir.");
  return out.join("\n");
}
function mealEntitlementAnswer(context:any,question:string){
  const range=selectedRange(context,question),settings=context?.user_settings||{},dayEnd=String(settings.day_shift_end||"20:00"),timeParts=dayEnd.split(":").map(Number),after18=(timeParts[0]||0)*60+(timeParts[1]||0)>1080;
  const rows=(context?.shift_records||[]).filter((s:any)=>s.attended===true&&s.work_date>=range.start&&s.work_date<=range.end);
  let lunch=0,after=0,night=0,weekend=0,recorded=0,dayCount=0;
  for(const s of rows){
    const wd=new Date(String(s.work_date)+"T00:00:00Z").getUTCDay(),isWeekend=wd===0||wd===6;
    if(s.shift_type==="night")night+=1050;
    else if(isWeekend)weekend+=1050;
    else{lunch+=535;dayCount++;if(after18)after+=525;}
    recorded+=Number(s.meal_allowance||0);
  }
  const expected=lunch+after+night+weekend;
  return ["Yemek hakedişi — "+range.start+" – "+range.end,
    "Hafta içi gündüz/öğlen: "+trMoney(lunch)+" TL ("+dayCount+" vardiya × 535 TL).",
    "Hafta içi 18:00 sonrası: "+trMoney(after)+" TL ("+(after18?"kayıtlı gündüz vardiyası bitişi "+dayEnd+" kabul edildi; her vardiya için 525 TL.":"vardiya bitişi 18:00 sonrasını göstermiyor.")+")",
    "Gece vardiyası: "+trMoney(night)+" TL.","Hafta sonu gündüz: "+trMoney(weekend)+" TL.",
    "Kurala göre tahmini toplam: "+trMoney(expected)+" TL.","Takvimde kayıtlı yemek tutarı: "+trMoney(recorded)+" TL; fark: "+trMoney(expected-recorded)+" TL.",
    "Yalnızca işe gidildiği işaretli vardiyalar sayıldı. Gece ve hafta sonu 1.050 TL; hafta içi gündüz 535 TL ve vardiya 18:00 sonrasına uzuyorsa ayrıca 525 TL esas alındı. Resmî tatil/özel ödeme uygulaması ayrıca doğrulanmalıdır."
  ].join("\n");
}
function salaryAnswer(question:string,context:any){
  const q=fold(question),profile=context?.work_rule_profile||{};
  let gross=Number(profile.monthlyGrossSalary??profile.grossMonthlySalary??profile.monthly_gross_salary??0);
  if(!(gross>0)&&/(brut|maas|ucret)/.test(q)&&/(tl|₺|lira)/i.test(question))gross=Number(moneyFrom(question)||0);
  const hm=question.match(/(\d+(?:[.,]\d+)?)\s*(?:saat|sa)\b/i),h=hm?Number(hm[1].replace(",",".")):null;
  if(!(gross>0))return "Kişisel brüt hesabı için aylık brüt maaşını TL olarak yaz. Saatlik brüt = aylık brüt / 225; haftalık 45 saati aşan fazla çalışma = saatlik × 1,5; 45 saate kadar sözleşme üstü fazla sürelerle çalışma = saatlik × 1,25. Net tutarı kesin hesaplamak için bordrodaki vergi ve kesinti kalemleri de gerekir.";
  const hourly=gross/225,out:string[]=["Kişisel brüt ücret hesabı:","Aylık brüt: "+trMoney(gross)+" TL.","225 böleniyle saatlik brüt: "+trMoney(hourly)+" TL.","Fazla çalışma (1,5 kat): "+trMoney(hourly*1.5)+" TL/saat.","Fazla sürelerle çalışma (1,25 kat): "+trMoney(hourly*1.25)+" TL/saat."];
  if(h!==null&&Number.isFinite(h)&&h>0&&h<=300){out.push(h+" saat fazla çalışma brüt karşılığı: "+trMoney(h*hourly*1.5)+" TL.");out.push(h+" saat fazla sürelerle çalışma brüt karşılığı: "+trMoney(h*hourly*1.25)+" TL.");}
  const net=Number(profile.monthlyNetSalary??profile.netMonthlySalary??profile.monthly_net_salary??0);
  if(net>0)out.push("Kayıtlı net aylık ücret: "+trMoney(net)+" TL. Bu bilgi tek başına fazla mesainin net karşılığını vermez; vergi matrahı ve kesintiler dönemsel değişebilir.");
  else out.push("Net ücret bu profilde kayıtlı değil. SGK, işsizlik, gelir vergisi, damga vergisi ve diğer bordro kesintileri olmadan net fazla mesai tutarı kesinleştirilemez.");
  out.push("Bu sonuç brüt ön hesaptır; sözleşme haftalığı, denkleştirme, fiilî saatler ve bordrodaki daha elverişli hükümler ayrıca kontrol edilmelidir.");
  return out.join("\n");
}
function knowledgeBaseAnswer(question:string,knowledge:string){
  if(!knowledge)return null;
  const q=fold(question),sections=knowledge.split(/\n(?=## )/).filter((s:string)=>s.trim());
  const tokens=[...new Set(q.split(/[^a-z0-9çğıöşü]+/).filter((x:string)=>x.length>=4))];
  const scored=sections.map((section:string)=>({section,score:tokens.reduce((n:number,t:string)=>n+(fold(section).includes(t)?1:0),0)})).filter((x:any)=>x.score>0).sort((a:any,b:any)=>b.score-a.score);
  if(!scored.length)return null;
  return "Mevzuat bilgi tabanından ilgili bölüm:\n"+scored.slice(0,2).map((x:any)=>x.section.slice(0,1500)).join("\n\n");
}
function makeAction(question: string, context: any) {
  const q = fold(question);
  const dates = dateMatches(question, context?.today_istanbul).filter(validDate);
  const date = dates[0];
  const explicitAdd = /\b(ekle|olustur|yaz|kaydet|gir)\b/.test(q);
  // A shift-cycle move is a distinct operation, not a single-day shift edit.
  // This first-stage action is deliberately preview-only: it never changes shift_days or user_settings.
  if (/vardiya/.test(q) && /(kaydir|ileri al|geri al|one al)/.test(q)) {
    if (!date) return { answer:"Vardiya kaydırma taslağı için başlangıç tarihini yazın (ör. 22.01.2027).", action:null };
    const amountMatch = q.match(/(bir|1|iki|2|uc|3)\s*(?:gun|gunluk)/);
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
  if (/izin/.test(q) && explicitAdd) {
    if (!date) return { answer:"İzin taslağı hazırlayabilmem için başlangıç tarihini yazın (ör. 25.12.2026). Birden fazla günse bitiş tarihini de belirtin.", action:null };
    const type = /ucretsiz/.test(q) ? "unpaid" : /mazeret|rapor/.test(q) ? "excuse" : /yillik/.test(q) ? "annual" : null;
    if (!type) return { answer:"İzin türünü belirtin: yıllık, mazeret veya ücretsiz izin.", action:null };
    return { answer:"Aşağıdaki izin kaydını hazırladım. Tarih ve izin türünü kontrol edin; onayınızdan önce kaydedilmeyecek.", action:{type:"leave_create",payload:{start_date:date,end_date:dates[1]||date,leave_type:type,note:null}} };
  }
  if (/ise gittim|ise gitmedim|katilim/.test(q) && date) {
    const attended = !/gitmedim|gitmedigim|gitmedigin/.test(q);
    const existing = (context?.shift_records || []).find((s:any) => s.work_date === date);
    let shiftType = existing?.shift_type;
    if (!shiftType) {
      const planned = shiftOnDate(context, date);
      if (planned.error) return { answer:"Bu tarihin planlı vardiyasını belirleyemedim. Önce vardiya döngüsü ayarlarını kontrol edin. "+planned.error, action:null };
      shiftType = planned.shift;
    }
    const duration = Number(existing?.work_duration_hours ?? (shiftType === "off" ? 0 : 11));
    return { answer:dateTR(date)+" tarihli "+shiftLabel(shiftType)+" vardiyasını "+(attended?"işe gittim":"işe gitmedim")+" olarak işaretlemek üzere hazırladım.", action:{type:"attendance_update",payload:{work_date:date,attended,shift_type:shiftType,work_duration_hours:duration}} };
  }
  // Generic "mesai" with a duration means the user's worked shift, not overtime.
  // Overtime is recorded only when the user explicitly says "fazla mesai" / "ek mesai".
  if (/(mesai|calistim|calisma surem)/.test(q) && explicitAdd && !/(fazla mesai|ek mesai|fazla calisma)/.test(q)) {
    if (!date) return {answer:"Çalışma kaydı için tarih belirtin (ör. bugün, dün veya 22.12.2026).",action:null};
    const h = question.match(/(\d+(?:[.,]\d+)?)\s*(?:saat|sa)\b/i);
    const duration = h ? Number(h[1].replace(",", ".")) : 11;
    if (!Number.isFinite(duration) || duration <= 0 || duration > 24) return {answer:"Çalışma süresini 24 saati aşmayacak şekilde belirtin.",action:null};
    const existing = (context?.shift_records || []).find((item:any) => item.work_date === date);
    let shiftType = existing?.shift_type;
    if (!shiftType) {
      const planned = shiftOnDate(context, date);
      if (planned.error) return {answer:"Bu tarihin vardiyasını belirleyemedim. "+planned.error,action:null};
      shiftType = planned.shift;
    }
    return {answer:dateTR(date)+" tarihine "+duration+" saat fiili çalışma ve işe katılım kaydı hazırladım. Bu fazla mesai değil, normal çalışma süresi kaydıdır. Onayınızdan önce kaydedilmeyecek.",action:{type:"attendance_update",payload:{work_date:date,attended:true,shift_type:shiftType,work_duration_hours:duration}}};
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
  if (/vardiya/.test(q) && explicitAdd) {
    if (!date) return {answer:"Vardiya eklemek için tarihi yazın (ör. 25.12.2026).",action:null};
    const shift = /gece/.test(q) ? "night" : /gunduz/.test(q) ? "day" : /izin|bos gun|tatil/.test(q) ? "off" : null;
    if (!shift) return {answer:"Vardiya türünü belirtin: gündüz, gece veya izin.",action:null};
    const h = question.match(/(\d+(?:[.,]\d+)?)\s*saat/);
    const configuredHours = Number(context?.user_settings?.default_work_hours ?? context?.work_rule_profile?.defaultWorkHours ?? 8);
    const duration = shift==="off" ? 0 : (h ? Number(h[1].replace(",",".")) : (Number.isFinite(configuredHours) && configuredHours > 0 ? configuredHours : 8));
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

  // Explicit update/delete requests resolve only one unambiguous record on the supplied date.
  const isDelete = /\b(sil|silinsin|kaldir|kaldır|iptal et)\b/.test(q);
  const isUpdate = /\b(degistir|değiştir|guncelle|güncelle|duzelt|düzelt)\b/.test(q);
  if ((isDelete || isUpdate) && date) {
    const records = context?.shift_records || [], leaves = context?.leave_records || [], money = context?.income_expense_records || [];
    if (/vardiya|mesai|katilim|çalışma|calisma/.test(q)) {
      const row = records.find((x:any)=>x.work_date===date);
      if (isDelete && row) return {answer:dateTR(date)+" tarihli "+shiftLabel(row.shift_type)+" vardiyasını ("+Number(row.work_duration_hours||0)+" saat, ek mesai "+Number(row.extra_shift_hours||0)+" saat) silmek üzere hazırladım. Onaylamadan silinmez.",action:{type:"shift_delete",payload:{work_date:date}}};
      if (isUpdate) {
        const shift=/gece/.test(q)?"night":/gunduz|gündüz/.test(q)?"day":/izin|bos gun|boş gün/.test(q)?"off":row?.shift_type;
        const hm=question.match(/(\d+(?:[.,]\d+)?)\s*(?:saat|sa)\b/i);
        const duration=hm?Number(hm[1].replace(",",".")):Number(row?.work_duration_hours??(shift==="off"?0:11));
        if (shift && Number.isFinite(duration) && duration>=0 && duration<=24) return {answer:dateTR(date)+" tarihli vardiyayı "+shiftLabel(shift)+" / "+duration+" saat olarak güncellemek üzere hazırladım. Onaylamadan değişiklik yapılmaz.",action:{type:"shift_upsert",payload:{work_date:date,shift_type:shift,work_duration_hours:duration,extra_shift_hours:Number(row?.extra_shift_hours||0),extra_shift_type:row?.extra_shift_type||null,attended:row?.attended===true,note:row?.note||null}}};
      }
    }
    if (/izin/.test(q)) {
      const row=leaves.find((x:any)=>x.start_date<=date&&x.end_date>=date);
      if (isDelete && row) return {answer:dateTR(row.start_date)+" – "+dateTR(row.end_date)+" tarihli "+row.leave_type+" izin kaydını silmek üzere hazırladım. Onaylamadan silinmez.",action:{type:"leave_delete",payload:{id:row.id}}};
      if (isUpdate && row) {
        const ds=dateMatches(question,context?.today_istanbul).filter(validDate),nextType=/yillik|yıllık/.test(q)?"annual":/ucretsiz|ücretsiz/.test(q)?"unpaid":/mazeret|rapor/.test(q)?"excuse":row.leave_type,start=ds[0]||row.start_date,end=ds[1]||start;
        return {answer:"İzin kaydını "+dateTR(start)+" – "+dateTR(end)+" / "+nextType+" olarak güncellemek üzere hazırladım. Onaylamadan değişiklik yapılmaz.",action:{type:"leave_update",payload:{id:row.id,start_date:start,end_date:end,leave_type:nextType,note:row.note||null}}};
      }
    }
    if (/gelir|gider|harcama|kazanc|kazanç/.test(q)) {
      const matches=money.filter((x:any)=>x.entry_date===date&&(!/gelir/.test(q)||x.entry_type==="income")&&(!/gider/.test(q)||x.entry_type==="expense"));
      if(matches.length===1&&isDelete){const row=matches[0];return {answer:dateTR(date)+" tarihli "+row.category+" kaydını "+trMoney(Number(row.amount||0))+" TL olarak silmek üzere hazırladım. Onaylamadan silinmez.",action:{type:"income_expense_delete",payload:{id:row.id}}};}
      if(matches.length===1&&isUpdate){const row=matches[0],amount=moneyFrom(question)||Number(row.amount||0),period=payPeriodFor(date,context?.payroll_period_preference,context?.user_settings);return {answer:dateTR(date)+" tarihli "+row.category+" kaydını "+trMoney(amount)+" TL olarak güncellemek üzere hazırladım. Onaylamadan değişiklik yapılmaz.",action:{type:"income_expense_update",payload:{id:row.id,entry_type:row.entry_type,entry_date:date,category:row.category,description:row.description||null,amount,period_start:period.start,period_end:period.end}}};}
      if(matches.length>1)return {answer:dateTR(date)+" tarihinde birden fazla gelir/gider kaydı var. Kategori veya tutarı belirtin; yanlış kaydı seçmeyeceğim.",action:null};
    }
    if (/yemek/.test(q) && isUpdate) {const amount=moneyFrom(question);if(amount>0)return {answer:dateTR(date)+" tarihli yemek tutarını "+trMoney(amount)+" TL olarak güncellemek üzere hazırladım. Onaylamadan kaydedilmez.",action:{type:"meal_upsert",payload:{work_date:date,meal_allowance:amount}}};}
  }
  return null;
}


export function buildDeterministicReply(question:string,context:any,history:any[]=[]){
  const q=fold(question);
  const action=makeAction(question,context);
  if(action) return action;
  if(/270\s*saat|yillik.*fazla mesai|fazla mesai.*yillik|yillik.*fazla calisma|kalan.*mesai.*hak/.test(q))return {answer:annualOvertimeAnswer(context),action:null};
  if(/yemek.*(hak|hesap|tutar|para)|(hak|hesap).*yemek|yemek parasi/.test(q))return {answer:mealEntitlementAnswer(context,question),action:null};
  if(/225|brut.*net|net.*brut|fazla mesai.*ucret|saatlik.*ucret|maas.*hesap|ucret.*hesap/.test(q))return {answer:salaryAnswer(question,context),action:null};
  if(/vardiya dongu|vardiya takvim|vardiya plan|vardiya.*hesapla|14 gunluk.*vardiya|hangi vardiya|vardiyam ne|vardiyam(?:i)?.*(?:goster|listele)|bugun.*hangi vardiya|calisma dongu|nobet dongu/.test(q))return {answer:cycleAnswer(question,context),action:null};
  if(/(?:bugun )?izinliyim|izinli miyim|bugun izinli/.test(q)){
    const today=String(context?.today_istanbul||"");
    const leave=(context?.leave_records||[]).find((l:any)=>l.start_date<=today&&l.end_date>=today);
    const planned=shiftOnDate(context,today);
    if(leave){
      const typeLabel:Record<string,string>={annual:"yıllık izin",excuse:"mazeret izni",unpaid:"ücretsiz izin",other:"diğer izin"};
      return {answer:dateTR(today)+" tarihinde "+(typeLabel[leave.leave_type]||"izin")+" kaydınız var ("+dateTR(leave.start_date)+" – "+dateTR(leave.end_date)+"). Bu yalnızca kayıtlı izin bilgisidir; herhangi bir kayıt değiştirilmedi.",action:null};
    }
    return {answer:"Bugün ("+dateTR(today)+") için kayıtlı bir izin girişi görünmüyor."+(planned.error?"":" Planlı vardiya: "+shiftLabel(planned.shift)+".")+" İzin kaydı oluşturmamı isterseniz tarih ve izin türünü belirtin (ör. 'bugün için yıllık izin yaz'); önce onayınıza sunarım.",action:null};
  }
  if(/(mesaimi|mesai kayit|mesai giris|mesailerim|mesai durum).*(goster|listele|ozet|ne)|bugunku mesai/.test(q)){
    const records=(context?.shift_records||[]).slice().sort((a:any,b:any)=>String(a.work_date).localeCompare(String(b.work_date))).slice(-31);
    if(!records.length)return {answer:"Kayıtlı mesai/vardiya girişi bulunamadı. 'bugün işe gittim' yazabilir veya Mesailer sekmesinden giriş ekleyebilirsiniz.",action:null};
    const rows=records.map((s:any)=>dateTR(String(s.work_date))+": "+shiftLabel(String(s.shift_type))+", "+(s.attended===true?"işe gitti":"katılım teyidi yok")+", "+hours(s.work_duration_hours)+" saat"+(Number(s.extra_shift_hours||0)>0?", ek mesai "+hours(s.extra_shift_hours)+" saat":""));
    return {answer:"Son mesai kayıtlarınız ("+records.length+" kayıt):\n"+rows.join("\n")+"\n\nYalnızca kayıtlı günler gösterilir. Yeni kayıt için örn. 'bugün işe gittim' yazın; onayınız olmadan kayıt değiştirilmez.",action:null};
  }
  if(/denetle|incele|kontrol et|kayitlarimi|eksik kayit|mesai ve kayit/.test(q))return {answer:auditText(context?.proactive_audit||{}),action:null};
  if(/\b(kaç|kac) saat|toplam mesai|bu ay.*calis/.test(q)){
    const range=selectedRange(context,question),shifts=(context?.shift_records||[]).filter((s:any)=>s.attended===true&&s.work_date>=range.start&&s.work_date<=range.end);
    const total=shifts.reduce((sum:number,s:any)=>sum+Number(s.work_duration_hours||0)+Number(s.extra_shift_hours||0),0);
    return {answer:range.start+" – "+range.end+" döneminde işe gidildiği onaylanmış toplam "+hours(total)+" saat ("+shifts.length+" vardiya). İşaretlenmemiş vardiyalar dahil değildir.",action:null};
  }
  for(const item of legal){if(item.keys.some(k=>q.includes(fold(k))))return {answer:item.answer,action:null};}
  const knowledge=knowledgeBaseAnswer(question,String(context?.legal_knowledge||""));
  if(knowledge)return {answer:knowledge,action:null};
  if(/gelir|gider|harcama|kazanc/.test(q)){
    const range=selectedRange(context,question),entries=(context?.income_expense_records||[]).filter((e:any)=>e.entry_date>=range.start&&e.entry_date<=range.end);
    const income=entries.filter((e:any)=>e.entry_type==="income").reduce((s:number,e:any)=>s+Number(e.amount||0),0),expense=entries.filter((e:any)=>e.entry_type==="expense").reduce((s:number,e:any)=>s+Number(e.amount||0),0);
    return {answer:range.start+" – "+range.end+" döneminde gelir "+trMoney(income)+" TL, gider "+trMoney(expense)+" TL; fark "+trMoney(income-expense)+" TL. Yalnızca kayıtlı kalemler dahildir.",action:null};
  }
  if(/merhaba|selam|iyi gunler|iyi aksamlar/.test(q))return {answer:"Merhaba! Vardiya, mesai, yıllık 270 saat denetimi, brüt ücret ve yemek hakedişini inceleyebilirim. Kayıt ekleme, değiştirme ve silme taslaklarını önce onayınıza sunarım; siz onaylamadan hiçbir işlem yapmam.",action:null};
  return {answer:"Bu soruyu mevcut kurallarla eşleyemedim. Vardiya, mesai, yıllık 270 saat sınırı, brüt fazla mesai, yemek hakedişi ve mevzuat başlıklarında yardımcı olabilirim. Kayıt işlemlerini yalnızca açık onayınızdan sonra uygularım.",action:null};
}
