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

// Deterministic Turkish intent normalization for common inflections and everyday wording.
// This improves routing without external language-model or network calls.
function normalizeIntent(value: string) {
  let q = fold(value);
  const replacements: Array<[RegExp, string]> = [
    [/\b(?:ogle|oglen) yemeg(?:i|ini|ine|inden)\b/g, " yemek "],
    [/\byemek (?:paras(?:i|ini)|ucret(?:i|ini)|bedel(?:i|ini))\b/g, " yemek "],
    [/\b(?:ekleyebilir misin|ekler misin|eklesene|ekleyiver|kayda al|kayit et)\b/g, " ekle "],
    [/\b(?:yazabilir misin|yazar misin|yazsana)\b/g, " yaz "],
    [/\b(?:kaydedebilir misin|kaydetmen mumkun mu)\b/g, " kaydet "],
    [/\b(?:bugunun|bugunku)\b/g, " bugun "],
    [/\b(?:dunun|dunku)\b/g, " dun "],
    [/\b(?:mesai ucretim|fazla mesaim)\b/g, " fazla mesai "],
    [/\b(?:izin gunum|izin tarihimi)\b/g, " izin "],
  ];
  for (const [pattern, replacement] of replacements) q = q.replace(pattern, replacement);
  return q.replace(/\s+/g, " ").trim();
}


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
    const q = normalizeIntent(text);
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
      if (dayName) {
        const current = new Date(base).getUTCDay();
        const target = weekdays[dayName];
        const phrase = normalizeIntent(text);
        let offset = (target - current + 7) % 7;
        if (/\\b(?:gecen|onceki)\\b/.test(phrase)) {
          const daysBack = (current - target + 7) % 7 || 7;
          offset = -daysBack;
        } else if (/\\b(?:onumuzdeki hafta|gelecek hafta|sonraki hafta)\\b/.test(phrase)) {
          offset += 7;
        }
        found.unshift(addDays(offset));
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


const literatureKnowledge: Array<{keys:string[],answer:string}> = [
  {keys:["muphem","müphem"],answer:"Müphem: anlamı açık olmayan, belirsiz, kapalı."},
  {keys:["muteselsil"],answer:"Müteselsil: birbirini izleyen, zincirleme; hukukta bazı borç ilişkilerinde birlikte ve zincirleme sorumluluğu anlatır."},
  {keys:["mutemadi","mütemadi"],answer:"Mütemadi: sürekli, kesintisiz devam eden."},
  {keys:["mulahaza","mülahaza"],answer:"Mülahaza: düşünce, değerlendirme, göz önünde bulundurma."},
  {keys:["mukadder"],answer:"Mukadder: önceden yazılmış gibi görülen, kaçınılmaz kabul edilen."},
  {keys:["muktesebat"],answer:"Müktesebat: kazanılmış bilgi, deneyim veya haklar bütünü."},
  {keys:["muvazene"],answer:"Muvazene: denge, ölçü."},
  {keys:["mukayese"],answer:"Mukayese: karşılaştırma."},
  {keys:["muhteva"],answer:"Muhteva: içerik, kapsam."},
  {keys:["muhayyile"],answer:"Muhayyile: hayal kurma ve tasarlama gücü."},
  {keys:["tefekkür"],answer:"Tefekkür: derin düşünme, fikir yürütme."},
  {keys:["tecessus"],answer:"Tecessüs: merak edip araştırma, gizli olanı öğrenmeye çalışma."},
  {keys:["tebaruz"],answer:"Tebarüz: belirginleşme, öne çıkma."},
  {keys:["tevazu"],answer:"Tevazu: alçak gönüllülük."},
  {keys:["istiare"],answer:"İstiare (eğretileme): bir sözcüğün benzerlik ilişkisiyle başka bir sözcüğün yerine kullanılması."},
  {keys:["tesbih","teşbih"],answer:"Teşbih (benzetme): aralarında ortak özellik bulunan iki varlıktan birini diğerine benzetme sanatı."},
  {keys:["tezat"],answer:"Tezat (karşıtlık): karşıt duygu, düşünce veya kavramları birlikte kullanarak etki oluşturma."},
  {keys:["kinaye"],answer:"Kinaye: sözü hem gerçek hem mecaz anlamı düşündürecek biçimde kullanma; asıl amaç çoğunlukla mecaz anlamdır."},
  {keys:["telmih"],answer:"Telmih: herkesçe bilinen bir olaya, kişiye veya esere kısa ve dolaylı biçimde gönderme yapma."},
  {keys:["mecaz"],answer:"Mecaz: bir sözcüğün gerçek anlamından uzaklaşıp ilgi veya benzetme yoluyla kazandığı anlam."},
  {keys:["mazmun"],answer:"Mazmun: özellikle divan şiirinde gelenekleşmiş imge ve çağrışım kalıbı."},
  {keys:["alegori"],answer:"Alegori: soyut bir düşünceyi kişi, olay veya imgeler üzerinden baştan sona temsil ederek anlatma."},
  {keys:["sembol","simge"],answer:"Sembol (simge): kendisinden başka bir kavramı veya düşünceyi temsil eden işaret ya da varlık."},
  {keys:["redif"],answer:"Redif: şiirde dize sonlarında, görev ve anlamı aynı olan ek veya sözcüklerin tekrarı."},
  {keys:["kafiye","uyak"],answer:"Kafiye (uyak): dize sonlarında redif dışında kalan ses benzerliği."},
  {keys:["aruz"],answer:"Aruz ölçüsü: hecelerin uzunluk-kısalık değerlerine dayanan şiir ölçüsü; divan şiirinde yaygındır."},
  {keys:["hece olcusu","hece ölçüsü"],answer:"Hece ölçüsü: dizelerdeki hece sayısının eşitliğine dayanan ölçü; halk şiirinde yaygındır."},
  {keys:["gazel"],answer:"Gazel: divan edebiyatında çoğunlukla aşk, güzellik ve şarap gibi konuları işleyen, beyitlerle kurulan nazım biçimi."},
  {keys:["kaside"],answer:"Kaside: divan edebiyatında genellikle din veya devlet büyüklerini övmek amacıyla yazılan uzun nazım biçimi."},
  {keys:["mesnevi"],answer:"Mesnevi: her beyti kendi içinde kafiyeli olan; uzun hikâye ve öğretici konuları anlatmaya elverişli divan nazım biçimi."},
  {keys:["rubai"],answer:"Rubai: dört dizeden oluşan, çoğunlukla felsefi veya düşünsel konuları işleyen nazım biçimi."},
  {keys:["kosma","koşma"],answer:"Koşma: halk şiirinde çoğunlukla 11'li hece ölçüsüyle söylenen, genellikle 3–5 dörtlükten oluşan nazım biçimi."},
  {keys:["mani"],answer:"Mani: çoğunlukla yedi heceli, dört dizelik, uyak düzeni genellikle aaxa olan halk şiiri."},
  {keys:["destan"],answer:"Destan: bir milletin veya topluluğun hafızasında yer eden savaş, göç, kahramanlık ve kuruluş gibi olayları anlatan uzun anlatı."},
  {keys:["agıt","ağıt"],answer:"Ağıt: ölüm veya büyük bir felaket ardından duyulan acıyı dile getiren şiir ya da ezgili söz."},
  {keys:["lirik"],answer:"Lirik: duygu, coşku ve kişisel yaşantıyı öne çıkaran anlatım."},
  {keys:["epik"],answer:"Epik: kahramanlık, savaş ve mücadele gibi konuları coşkulu biçimde anlatan."},
  {keys:["pastoral"],answer:"Pastoral: kır, doğa ve çoban yaşamını konu alan edebî anlatım."},
  {keys:["satirik","yergi"],answer:"Satirik (yergi): kişi veya toplumdaki kusurları alay ve eleştiri yoluyla gösteren anlatım."},
  {keys:["tanzimat edebiyati"],answer:"Tanzimat edebiyatı (1860 sonrası): Batı etkisindeki modern Türk edebiyatının başlangıç dönemidir. Şinasi, Namık Kemal, Ziya Paşa; sonraki kuşakta Recaizade Mahmut Ekrem, Abdülhak Hamit Tarhan ve Samipaşazade Sezai öne çıkar."},
  {keys:["serveti funun","servetifunun"],answer:"Servet-i Fünun (Edebiyat-ı Cedide): 1896–1901 çevresinde gelişen, dil ve biçimde Batı etkisinin güçlendiği dönem. Tevfik Fikret, Cenap Şahabettin ve Halit Ziya Uşaklıgil başlıca isimlerdir."},
  {keys:["milli edebiyat"],answer:"Millî Edebiyat: 1911'de Genç Kalemler çevresinde güçlenen, sade Türkçe ve millî konuları öne çıkaran dönem. Ömer Seyfettin, Ziya Gökalp ve Ali Canip Yöntem; romanda Halide Edip ve Yakup Kadri önemli isimlerdir."},
  {keys:["cumhuriyet donemi edebiyati"],answer:"Cumhuriyet dönemi Türk edebiyatı tek bir akımdan oluşmaz. Beş Hececiler, toplumcu gerçekçiler, Garip, İkinci Yeni, köy edebiyatı, modernist ve postmodern anlatılar gibi farklı çizgiler içerir."}
];

function literatureReply(q: string) {
  const matches = literatureKnowledge.filter(item => item.keys.some(key => q.includes(fold(key))));
  if (matches.length) return matches.slice(0,4).map(item => item.answer).join("\n\n");
  if (/turk edebiyati|edebiyat donem|edebiyat akim|edebiyat tarihi/.test(q)) {
    return "Türk edebiyatı ana hatlarıyla şu dönemlerde incelenir: İslamiyet öncesi sözlü ve yazılı edebiyat; İslamiyet'e geçiş dönemi; Halk edebiyatı ve Divan edebiyatı; Tanzimat; Servet-i Fünun; Fecr-i Âti; Millî Edebiyat; Cumhuriyet dönemi. Bu dönemler kesin duvarlarla ayrılmaz; aynı yıllarda farklı gelenekler birlikte sürebilir. İstersen bir dönemi, sanatçıyı, eseri veya edebî terimi ayrı ayrı açıklayabilirim.";
  }
  if (/sozluk|soz(c|ç)uk|kelime|ne demek|ne anlama gelir|edebi sanat|nazim bicimi|siir olcusu/.test(q)) {
    return "Türkçe söz varlığı ve edebiyat terimleri için çevrimdışı, seçilmiş bir sözlük/bilgi tabanı kullanıyorum. Kelimeyi veya terimi doğrudan yaz; anlamını, köken notunu bildiğim ölçüde, örnek kullanımını ve edebiyattaki yerini açıklayayım. Bu derleme TDK'nin eksiksiz sözlüğü değildir.";
  }
  return null;
}

function legalKnowledgeReply(q: string, raw: unknown) {
  const source = typeof raw === "string" ? raw : "";
  if (!source) return null;
  const sections = source.split(/(?=^## )/m).filter(Boolean);
  const terms = q.split(/[^a-z0-9]+/).filter(word => word.length >= 4 && !["hakkim","nedir","nasil","icin","olan","gore","bana","benim","isler","kanunu"].includes(word));
  if (/is kanunu|is hukuku|mevzuat|calisan haklari|tum haklar/.test(q)) {
    const headings = sections.map(section => section.match(/^## .+/m)?.[0]).filter(Boolean);
    return "İş hukuku bilgi tabanım şu başlıkları kapsıyor:\n" + headings.join("\n") + "\n\nSorunu bu başlıklardan biriyle ilişkilendirerek yazarsan ilgili maddeyi, genel kuralı, istisnayı ve uygulama adımını açıklayabilirim. Genel kaynak: 4857 sayılı İş Kanunu ve ilgili yönetmelikler. Somut hak değerlendirmesinde işçi statüsü, sektör, sözleşme ve fiilî çalışma saatleri önemlidir.";
  }
  const ranked = sections.map(section => {
    const normalized = fold(section);
    const score = terms.reduce((sum, term) => sum + (normalized.includes(term) ? 1 : 0), 0);
    return {section,score};
  }).filter(x => x.score > 0).sort((a,b)=>b.score-a.score).slice(0,2);
  if (!ranked.length) return null;
  return "İş hukuku bilgi tabanından ilgili bölümler:\n\n" + ranked.map(x=>x.section.trim()).join("\n\n");
}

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
  const q = normalizeIntent(question);
  const dates = dateMatches(question, context?.today_istanbul).filter(validDate);
  const date = dates[0];
  const explicitAdd = /\b(ekle|olustur|yaz|kaydet|gir)\b/.test(q) || /\bmesai\b.*\bek\b/.test(q) || /\byemek\b.*\bek\b/.test(q);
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
  const q=normalizeIntent(question);
  if (/hatirla|aklinda tut|unutma/.test(q)) {
    const previousUser=[...history.slice(0,-1)].reverse().find((m:any)=>m?.role==="user" && typeof m.content==="string");
    const candidate=question.replace(/^(?:lutfen\s*)?(?:bunu\s*)?(?:hat[ıi]rla|akl[ıi]nda tut|unutma)\s*[:,-]?\s*/i,"").trim() || question.replace(/(?:\s+|^)(?:bunu\s*)?(?:hat[ıi]rla|akl[ıi]nda tut|unutma)\s*[:,-]?$/i,"").trim() || previousUser?.content?.trim();
    if (!candidate) return {answer:"Hafızaya almamı istediğin bilgiyi açıkça yaz. Örneğin: “Vardiya düzenim 2 gündüz, 2 gece, 2 izin; bunu hatırla.”",action:null};
    const existing=String(context?.work_rule_profile?.assistantMemory||"").trim();
    const entries=existing ? existing.split("\n").map((x:string)=>x.trim()).filter(Boolean) : [];
    if (!entries.some((x:string)=>fold(x)===fold(candidate))) entries.push(candidate.slice(0,700));
    const memory=entries.slice(-12).join("\n").slice(-3500);
    return {answer:"Şu bilgiyi kişisel asistan hafızana kaydetmek için onay taslağı hazırladım:\n“"+candidate.slice(0,700)+"”\nOnaylamadan kaydedilmeyecek.",action:{type:"work_rule_update",payload:{assistantMemory:memory}}};
  }
  if (/ne hatirliyorsun|hafizamda ne var|benim hakkimda ne biliyorsun/.test(q)) {
    const memory=String(context?.work_rule_profile?.assistantMemory||"").trim();
    return {answer:memory ? "Kayıtlı kişisel asistan notların:\n"+memory : "Henüz kişisel asistan hafızasına ayrıca kaydedilmiş not yok. Vardiya, mesai, izin, yemek ve gelir-gider verilerini ise uygulamadaki kayıtlarından okuyabiliyorum.",action:null};
  }
  let action=makeAction(question,context);
  if(!action && history.length > 1) {
    const previousUser=[...history.slice(0,-1)].reverse().find((m:any)=>m?.role==="user" && typeof m.content==="string");
    const previousAssistant=[...history.slice(0,-1)].reverse().find((m:any)=>m?.role==="assistant" && typeof m.content==="string");
    const askedForDetails=previousAssistant && /tarih|tutar|izin turu|vardiya turu|baslangic tarih/i.test(fold(previousAssistant.content));
    if(previousUser && askedForDetails) action=makeAction(previousUser.content+" "+question,context);
  }
  if(action) return action;
  if (/bugun.*(gunlerden ne|hangi gun|haftanin hangi gunu)|hangi gun.*bugun|bugun ne gun/.test(q)) {
    const today = String(context?.today_istanbul || "");
    if (!validDate(today)) return {answer:"Bugünün tarihini uygulama bağlamından alamadım. Tarih ayarını kontrol edin.",action:null};
    const weekday = ["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"][new Date(today+"T00:00:00Z").getUTCDay()];
    return {answer:"Bugün "+weekday+", "+dateTR(today)+".",action:null};
  }
  if (/(mesai|vardiya|calisma).*(verilmiyor|vermiyor|yazilmiyor|atanmiyor)|(?:is|vardiya|mesai) vermiyor|calistirmiyor/.test(q)) {
    return {answer:"Mesai veya vardiya verilmemesi durumunda önce bunun geçici planlama mı, ücretli/ücretsiz izin mi, yoksa işverenin seni çalışmaya hazır olduğun hâlde iş vermemesi mi olduğunu netleştir. Şunları yap:\\n1. Vardiya çizelgesini, önceki çalışma düzenini, puantajı ve bordroları sakla.\\n2. İşverene/İK'ya yazılı olarak hangi tarihlerde çalışmaya hazır olduğunu ve neden vardiya verilmediğini sor; yazılı yanıt iste.\\n3. Ücretsiz izin veya istifa dilekçesini baskı altında imzalama; devamsızlık oluşmaması için işe hazır olduğunu yazılı bildir ve verilen talimatları kayıt altında tut.\\n4. Ücret ve çalışma koşullarındaki değişiklikleri yazılı belgelerle karşılaştır. İşverenin iş vermemesi hâlinde ücret hakkı somut sözleşme ve olaylara göre doğabilir; otomatik olarak her durumda aynı sonuç çıkmaz.\\n5. Belgelerinle ALO 170'ten bilgi alabilir veya iş hukuku avukatına/ sendikana danışabilirsin.\\n\\nSana daha net yol gösterebilmem için: İşveren hiç vardiya mı yazmıyor, yoksa çalıştığın hâlde mesai ücretini mi ödemiyor?",action:null};
  }
  if (/vardiya dongu|vardiya takvim|vardiya plan|vardiya.*hesapla|14 gunluk.*vardiya|hangi vardiya|vardiyam ne|calisma dongu|nobet dongu/.test(q)) return {answer:cycleAnswer(question,context),action:null};
  if (/denetle|incele|kontrol et|kayitlarimi|eksik kayit|mesai ve kayit/.test(q)) return {answer:auditText(context?.proactive_audit||{}),action:null};
  if (/\b(kaç|kac) saat|toplam mesai|bu ay.*calis/.test(q)) {
    const range=selectedRange(context,question);
    const shifts=(context?.shift_records||[]).filter((s:any)=>s.attended===true && s.work_date>=range.start && s.work_date<=range.end);
    const total=shifts.reduce((sum:number,s:any)=>sum+Number(s.work_duration_hours||0)+Number(s.extra_shift_hours||0),0);
    return {answer:range.start+" – "+range.end+" döneminde kayıtlı ve işe gidildiği onaylanmış toplam "+hours(total)+" saat görünüyor ("+shifts.length+" vardiya). Bu toplam yalnızca seçili dönem ve mevcut kayıtlara dayanır; işaretlenmemiş vardiyalar dahil değildir.",action:null};
  }
  for(const item of legal){if(item.keys.some(k=>q.includes(fold(k))))return {answer:item.answer,action:null};}
  const legalAnswer=legalKnowledgeReply(q,context?.legal_knowledge);
  if(legalAnswer) return {answer:legalAnswer,action:null};
  const literaryAnswer=literatureReply(q);
  if(literaryAnswer) return {answer:literaryAnswer,action:null};
  if(/gelir|gider|harcama|kazanc/.test(q)){
    const range=selectedRange(context,question);
    const entries=(context?.income_expense_records||[]).filter((e:any)=>e.entry_date>=range.start && e.entry_date<=range.end);
    const income=entries.filter((e:any)=>e.entry_type==="income").reduce((s:number,e:any)=>s+Number(e.amount||0),0);
    const expense=entries.filter((e:any)=>e.entry_type==="expense").reduce((s:number,e:any)=>s+Number(e.amount||0),0);
    return {answer:range.start+" – "+range.end+" döneminde kayıtlı gelir toplamı "+trMoney(income)+" TL, gider toplamı "+trMoney(expense)+" TL; fark "+trMoney(income-expense)+" TL. Bu, yalnızca seçili döneme girilmiş kayıtların toplamıdır.",action:null};
  }
  if (/neler yapabilirsin|ne yapabilirsin|hangi konularda yardim|yeteneklerin|nasil yardimci olabilirsin|nasil kullanabilirim/.test(q)) return {answer:"Mesai Takip Asistanı olarak şu konularda yardımcı olabilirim:\n\n• Mesai ve katılım denetimi: İşe gidildi olarak işaretlediğiniz kayıtları inceler, eksik veya tutarsız kayıtları gösteririm.\n• Çalışma saati özeti: Seçtiğiniz dönemde toplam çalışma ve kayıtlı fazla mesai saatlerini hesaplarım.\n• Vardiya: Vardiya döngünüzü ve tarih bazlı vardiya planınızı açıklarım.\n• İzin: İzin hakları hakkında genel bilgi verir, istediğiniz tarihler için izin taslağı hazırlarım.\n• İş hukuku: Fazla çalışma, gece çalışması, hafta tatili ve yıllık izin gibi konularda genel bilgi sunarım.\n• Gelir-gider: Kayıtlı gelir, gider ve dönem farkını özetlerim.\n• Kayıt taslağı: Vardiya, katılım, yemek, izin ve gelir-gider girişi hazırlarım; yalnızca sizin açık onayınızla kaydederim.\n\nÖrnek sorular: “Bu ay kaç saat çalıştım?”, “Mesai kayıtlarımı denetle”, “Yıllık izin hakkım kaç gün?”, “Bugün 535 TL yemek ekle”, “25 Aralık için yıllık izin taslağı oluştur”.\n\nNot: Bu sürümde yanıtlar henüz kural tabanlıdır; serbest sohbet için gerçek dil modeli bağlantısı ayrıca hazırlanıyor.",action:null};
  if(/merhaba|selam|iyi gunler|iyi aksamlar/.test(q)) return {answer:"Merhaba! Vardiya, mesai, izin, yemek ve gelir-gider kayıtlarını inceleyebilirim. Örneğin “mesai kayıtlarımı denetle” veya “fazla mesai hakkım nedir?” yazabilirsiniz.",action:null};
  return {answer:"Bu isteği mevcut yardımcı motorun tanıdığı bir konuya eşleyemedim. Mesai, katılım, vardiya, izin, fazla çalışma, yemek ve gelir-gider kayıtlarıyla ilgili örnek bir soru sorabilirsiniz. Serbest sohbet ve gerçek dil modeli bağlantısı henüz tamamlanmadı.",action:null};
}