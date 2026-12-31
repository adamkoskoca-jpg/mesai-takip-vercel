import { createClient } from "npm:@supabase/supabase-js@2.95.0";
import { buildDeterministicReply } from "./assistant-engine.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_ANON_KEY = Deno.env.get("SUPABASE_ANON_KEY")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const LEGAL_KNOWLEDGE = "# Türkiye İş Hukuku — Mesai Takip Asistanı Bilgi Tabanı\nSon mevzuat kontrolü: 27.12.2026. Kaynaklar resmî mevzuat ve Bakanlık yayınlarıdır; yıllık tutarlar yürürlük tarihleriyle sınırlıdır. Genel çerçeve 4857 sayılı İş Kanunu ve ilgili yönetmeliklerdir. Bu bilgi 4857 kapsamındaki işçiler içindir; kamu görevlileri, deniz işçileri, basın işçileri, bazı özel sektörler ve özel statüler farklı kanunlara tabi olabilir. Sözleşme, toplu iş sözleşmesi (TİS), işyeri uygulaması ve daha elverişli haklar ayrıca değerlendirilmelidir.\n\n## 1. Normal çalışma, mola ve dinlenme\n- Genel normal çalışma süresi haftada en çok 45 saattir (4857 m.63). Sözleşmede daha düşük süre belirlenebilir. Günlük dağılım kural olarak 11 saati aşamaz; özel iş/meslek istisnaları ayrıca incelenir.\n- Ara dinlenmesi çalışma süresinden sayılmaz. Günlük çalışma 4 saat veya daha azsa en az 15 dk; 4 saati aşan–7,5 saate kadarsa en az 30 dk; 7,5 saati aşarsa en az 1 saat ara dinlenmesi verilir (m.68). Mola gerçekten kullandırılmadıysa otomatik düşülmüş varsayma; fiili başlangıç/bitiş ve mola kaydı iste.\n- Haftada 7 günlük dönem içinde kesintisiz en az 24 saat hafta tatili gerekir (m.46). Tatilin mutlaka pazar olması gerekmez. Turizm işletmesi belgeli konaklama tesisleri için 10.07.2025 tarihli 7553 sayılı Kanunla getirilen, yazılı talep/onay ve sonraki dört gün içinde kullandırma şartlı özel istisnayı tüm sektörlere uygulama.\n- Vardiya/post değişiminde kural olarak en az 11 saat dinlenme gerekir (Postalar Halinde İşçi Çalıştırılarak Yürütülen İşlerde Çalışmalara İlişkin Özel Usul ve Esaslar Hakkında Yönetmelik m.9). Tarih bazlı vardiya kaydı kesin saatleri içermiyorsa dinlenme süresini kesin hesapladığını iddia etme.\n\n## 2. Fazla çalışma ve fazla sürelerle çalışma\n- 45 saati aşan haftalık çalışma, geçerli denkleştirme yoksa fazla çalışmadır; her saat normal saatlik ücretin %50 artırılmasıyla (1,5 kat) ödenir (m.41).\n- Sözleşmedeki haftalık süre 45 saatin altındaysa, sözleşme süresini aşan ve 45 saate kadar kalan çalışma “fazla sürelerle çalışma”dır; her saat %25 zamlı (1,25 kat) ödenir.\n- Fazla çalışma/fazla sürelerle çalışma için kural olarak işçinin yazılı onayı gerekir. Yıllık toplam fazla çalışma 270 saati aşamaz. Bazı işlerde/işçilerde fazla çalışma yasaktır (Fazla Çalışma Yönetmeliği m.7–9). Kısmi süreli çalışanlara fazla çalışma yaptırılamaz; fazla sürelerle çalışma da yasaktır.\n- İşçi isterse zamlı ücret yerine fazla çalışma saati başına 1 saat 30 dk; fazla sürelerle çalışma saati başına 1 saat 15 dk serbest zaman kullanabilir. 6 ay içinde, çalışma süresi içinde ve ücret kesilmeden kullandırılmalıdır.\n- 180 saat/160 saat gibi aylık hedef veya bildirim eşiği tek başına kanuni fazla mesai hesabı değildir. Kanuni değerlendirme haftalık süre, sözleşme ve varsa geçerli denkleştirme üzerinden yapılır. Uygulama/işveren hedefini ayrı raporla.\n- İşveren fazla çalışma saatlerini belgelemeli; fazla çalışma ücreti bordro/ücret hesap pusulasında ayrı gösterilmelidir.\n\n## 3. Denkleştirme ve telafi çalışması — birbirine karıştırma\n- Denkleştirme tarafların anlaşmasını gerektirir. Genel denkleştirme süresi 2 ay, TİS ile 4 aya kadar; turizm sektöründe 4 ay, TİS ile 6 aya kadar olabilir. Günlük 11 saat sınırı korunur. Sadece işveren “denkleştirme var” dedi diye varsayma; yazılı/anlaşma ve dönem bilgisi sor.\n- Telafi çalışması (m.64) farklıdır: kanunda sayılan nedenlerle çalışılmayan süre için 4 ay içinde yaptırılabilir; günlük en çok 3 saat ve toplam günlük çalışma 11 saati aşamaz; tatil günlerinde yaptırılamaz. Telafi çalışmasını fazla mesai diye sayma.\n\n## 4. Gece çalışması ve vardiya\n- Gece dönemi kural olarak 20:00–06:00 arasıdır (m.69); gece sayılan çalışma için özel sınırlar ve sağlık koşulları vardır.\n- Gece çalışması genel olarak 7,5 saati aşamaz. Turizm, özel güvenlik, sağlık hizmetleri ve petrol araştırma/arama/sondaj faaliyetlerinde, kanundaki şartlar ve yazılı onayla istisnalar bulunabilir. İstisnayı kullanıcının sektörünü ve yazılı onayını doğrulamadan uygulama.\n- Gece döneminde fazla çalışma yasağı ve özel sektör istisnaları ayrıca değerlendirilmelidir. Vardiya başlangıç/bitiş saati yoksa yalnızca “gece vardiyası” etiketinden gerçek gece saatini veya fazla çalışmayı kesin hesaplama.\n\n## 5. Eksik çalışma, ücret kesintisi ve kısa çalışma\n- “Eksik çalışma” tek başına tek bir hukuki kategori değildir. Önce şu ayrımı yap: (a) işçi kendi isteğiyle/mazeretiyle çalışmadı mı; (b) işveren vardiya vermedi veya işçiyi çalıştırmadı mı; (c) işçi işyerinde çalışmaya hazır olduğu halde işveren işi mi sağlamadı; (d) kısmi süreli sözleşme mi var; (e) geçerli telafi çalışması/denkleştirme mi uygulanıyor; (f) İŞKUR kısa çalışma ödeneği süreci mi söz konusu?\n- Çalışma koşullarındaki esaslı değişiklik (ör. çalışma süresi/ücret/vardiya düzeni) m.22 uyarınca yazılı bildirim ve işçinin 6 işgünü içinde yazılı kabulü koşullarını gerektirebilir; geçmişe etkili değişikliği otomatik geçerli sayma.\n- İşçi çalışmaya hazır olduğu halde işverenin işi kabul etmemesi/iş sağlamaması durumunda ücret sonucu somut olay, sözleşme ve işverenin temerrüdüne göre değerlendirilir; yalnızca “puantajda az saat var” diye otomatik ücret kesintisi veya alacak hükmü verme.\n- Ücretin ödeme gününden itibaren mücbir neden dışında 20 gün içinde ödenmemesi halinde m.34 kapsamındaki çalışmaktan kaçınma ve en yüksek mevduat faizi hakları gündeme gelebilir. Bu hakkı kullanmadan önce olgular ve hukuki şartlar doğrulanmalıdır.\n- Ücret hesap pusulasında (m.37) dönem, ödeme günü, fazla çalışma, hafta tatili, bayram/genel tatil ekleri ve kesintiler ayrı gösterilmelidir. İşçi bordro, banka dekontu, puantaj, vardiya çizelgesi, mesaj/e-posta ve giriş-çıkış kayıtlarını saklamalıdır.\n- Kısa çalışma ödeneği, işverenin kısa çalışma başvurusu ve İŞKUR değerlendirmesi ile mevzuattaki güncel koşullara bağlıdır; her eksik saat otomatik kısa çalışma ödeneği doğurmaz. Güncel uygunluk ve başvuru için İŞKUR'un resmi açıklaması kontrol edilmeli.\n\n## 6. Resmî tatil, hafta tatili ve ücret\n- Ulusal bayram/genel tatilde çalışılıp çalışılmayacağı sözleşme/TİS'e göre belirlenir; hüküm yoksa çalışma için işçinin onayı gerekir (m.44). Çalışılmayan tatil günü ücreti saklıdır; çalışılırsa m.47 uyarınca ayrıca bir günlük ücret ödenir.\n- Hafta sonu kendiliğinden ulusal bayram/genel tatil değildir. 2429 sayılı Kanun ve ilgili yılın resmî takvimini kullan.\n- Resmî tatil çalışması, normal haftalık fazla çalışma hesabıyla aynı kalem değildir; tatil ücreti ve fazla çalışma değerlendirmesini ayrı göster, aynı saat için mükerrer/yanlış hesap yapma.\n\n## 7. Yıllık ücretli izin ve diğer izinler\n- Yıllık izin için en az 1 yıl kıdem gerekir (m.53). Asgari süre: 1–5 yıl (5 dahil) 14 gün; 5 yıldan fazla–15 yıldan az 20 gün; 15 yıl ve üzeri 26 gün. 18 yaş ve altı ile 50 yaş ve üzerindekiler için en az 20 gün; yer altı işlerinde 4 gün ilave. Sözleşme/TİS daha fazla hak verebilir.\n- Yıllık izin gün bazında takip edilir. Hafta tatili ve ulusal bayram/genel tatil günleri yıllık izin süresinden sayılmaz (m.56). Vardiya boş günlerini otomatik yıllık izin olarak düşme. Bölünme ve en az 10 günlük parça kuralını açıkla.\n- İş sözleşmesi bittiğinde kullanılmamış yıllık izin ücreti m.59 uyarınca ödenir.\n- Mazeret, ücretsiz izin, hastalık raporu, doğum/ebeveynlik izinleri farklı hukuki rejimlere sahiptir. Birini diğerine dönüştürme; kişinin statüsü, tarih ve belgeye göre ayır.\n- 01.05.2026 tarihli ve 33240 sayılı Resmî Gazete’de yayımlanan 7578 sayılı Kanun m.15 ile 4857 m.74 değişti: doğumdan önce 8 hafta + doğumdan sonra 16 hafta olmak üzere toplam 24 hafta analık izni esastır. Sağlık durumu uygunsa doktor onayıyla doğumdan önceki son 2 haftaya kadar çalışma mümkündür; çalışılan süre doğum sonrasına eklenir. Çoğul gebelikte doğum öncesi süreye 2 hafta eklenir. Koruyucu aile olan işçiye çocuğun tesliminden sonra isteği üzerine 10 gün ücretsiz izin verilir. Bu hükümler 4857 kapsamındaki işçiler içindir; 657 kapsamındaki memurlara doğrudan aynı madde uygulanmaz.\n- 2026 yılı için Bakanlığın yayımladığı asgari ücret: brüt 33.030 TL, net 28.075,50 TL; dönem 01.01.2026–31.12.2026. Bu tutarları sonraki yıllara taşıma; yeni yıl için Bakanlık/Resmî Gazete verisini kontrol et. Asgari ücret tutarı kişisel net maaş veya fazla mesai saat ücreti değildir; ücret hesabında brüt/net ayrımını ve yasal kesintileri açıkla.\n\n## 8. Ücret, kesinti, eşit davranma ve fesih\n- Ücret en geç ayda bir ödenir (m.32; sözleşmeyle süre kısaltılabilir). Ücretin geç ödenmesi m.34; ücret hesap pusulası m.37; ücret kesme cezası m.38 şartlarına tabidir. İşveren keyfî kesinti yapamaz; ücret kesme cezası için kanuni sınırlar ve bildirim şartları vardır.\n- Eşit davranma borcu m.5 kapsamındadır; ayrımcılık iddiası için karşılaştırılabilir durum ve deliller önemlidir.\n- İşçinin haklı nedenle derhal feshi m.24; işverenin haklı nedenle feshi m.25 ve iş güvencesi/fesih prosedürleri m.17–21 çerçevesinde ayrı değerlendirilir. Sadece tek bir puantaj farkına dayanarak “istifa et”, “hemen feshet” veya “kesin tazminat alırsın” deme.\n- İş uyuşmazlığında zorunlu arabuluculuk, süreler ve görevli yargı yolu gündeme gelebilir; güncel resmî usulü kontrol et.\n\n## 9. Asistanın analiz ve müdahale standardı\n1. Önce kullanıcının işçi statüsünü/uygulanacak kanunu, sektörünü, sözleşmedeki haftalık süreyi, ücret türünü, vardiya saatlerini, mola süresini, denkleştirme anlaşmasını ve fazla çalışma onayını kontrol et. Bilinmeyenleri uydurma; en fazla bir kritik soru sor.\n2. Kullanıcının kayıtlarını sadece kendi hesabı için incele. Planlanan vardiya, fiilen çalışılan vardiya, “işe gittim” işareti, izin ve ödeme kaydını ayrı tut.\n3. Haftalık gerçek çalışma saatini hesapla; 45 saati ve sözleşme haftalığını ayrı göster. Geçerli denkleştirme varsa kesin fazla mesai hükmü verme; dönem ortalaması ve anlaşma şartlarını kontrol et.\n4. Aylık işyeri hedefini kanuni eşik gibi sunma. Aylık hedef aşımı, haftalık fazla çalışma, fazla sürelerle çalışma, resmî tatil ve hafta tatili çalışmalarını ayrı başlıklarda göster.\n5. Eksik kayıt, işaretlenmemiş katılım, bordro/ödeme farkı, 11 saat dinlenme riski, 24 saat hafta tatili riski, günlük 11 saat aşımı ve gece çalışması riski varsa “kontrol edilmesi gereken” olarak işaretle. Tarih/saat kanıtı yoksa ihlal var diye kesin hüküm verme.\n6. Kullanıcı “kontrol et/incele/denetle” dediğinde yalnızca cevap verme: tespitleri önem sırasına göre, kanuni dayanak, hesaplama, eksik belge/veri ve yapılacak işlemle listele. Kayıt eksiği için hangi ekran/bölüme ne girileceğini açıkça tarif et.\n7. Kullanıcı açıkça kayıt ekleme/düzeltme/silme isterse önce tam tarih, tür, saat/tutar ve eski-yeni değerleri içeren bir taslak oluştur; yalnızca açık onaydan sonra uygula. Onay olmadan kayıt değiştirme/silme.\n8. Her bulguda “kesin hesap”, “ön tespit” veya “veri eksik” seviyesini belirt. İş hukuku danışmanlığı/mahkeme kararı gibi davranma; gerektiğinde Çalışma ve Sosyal Güvenlik Bakanlığı ALO 170, İŞKUR, sendika veya iş hukuku uzmanına yönlendir.\n9. Kullanıcıya gereksiz genel mevzuat yığma; soruyla ilgili hakkı, şartı, istisnayı ve pratik adımı anlat. İstenirse daha ayrıntılı mevzuat açıklaması yap.\n\n## Resmî kaynaklar\n- 4857 sayılı İş Kanunu: https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4857.htm\n- Çalışma ve Sosyal Güvenlik Bakanlığı İş Kanunu SSS: https://www.csgb.gov.tr/sikca-sorulan-sorular/calisma-genel-mudurlugu/is-kanunu/\n- 2026 asgari ücret (ÇSGB): https://www.csgb.gov.tr/poco-pages/asgari-ucret/\n- 7578 sayılı Kanun, Resmî Gazete 01.05.2026, Sayı 33240: https://www.resmigazete.gov.tr/eskiler/2026/05/20260501-1.htm\n- Fazla Çalışma ve Fazla Sürelerle Çalışma Yönetmeliği: https://www.mevzuat.gov.tr/MevzuatMetin/1.5.6249.pdf\n- Çalışma Süreleri Yönetmeliği: https://www.mevzuat.gov.tr/MevzuatMetin/1.5.5447.pdf\n- Postalar Halinde Çalışma Yönetmeliği: https://www.mevzuat.gov.tr/MevzuatMetin/1.5.6252.pdf\n- 2429 sayılı Ulusal Bayram ve Genel Tatiller Hakkında Kanun: https://www.mevzuat.gov.tr/mevzuatmetin/1.5.2429.htm\n- İŞKUR: https://www.iskur.gov.tr/";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: cors });
const isoDate = (v: unknown) => { if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false; const d = new Date(v + "T00:00:00Z"); return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === v; };
const isDate = isoDate;
const validNumber = (v: unknown, min = 0, max = 24) => typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;

function cleanAction(raw: any) {
  if (!raw || typeof raw !== "object") return null;
  const type = raw.type;
  const p = raw.payload;
  if (!p || typeof p !== "object") return null;
  if (type === "leave_create") {
    if (!isoDate(p.start_date) || !isoDate(p.end_date) || p.end_date < p.start_date) return null;
    if (!["annual", "excuse", "unpaid", "other", "sick"].includes(p.leave_type)) return null;
    return { type, payload: { start_date: p.start_date, end_date: p.end_date, leave_type: p.leave_type, note: p.leave_type === "sick" ? null : (typeof p.note === "string" ? p.note.slice(0, 500) : null) } };
  }
  if (type === "overtime_add") {
    if (!isoDate(p.work_date) || !validNumber(p.hours, 0.01, 24) || !["day","night","off"].includes(p.shift_type) || !validNumber(p.work_duration_hours, 0, 24)) return null;
    return { type, payload: { work_date:p.work_date, hours:p.hours, shift_type:p.shift_type, work_duration_hours:p.work_duration_hours } };
  }
  if (type === "shift_move_preview") {
    if (!isoDate(p.effective_from) || !Number.isInteger(p.offset_days) || Math.abs(p.offset_days) < 1 || Math.abs(p.offset_days) > 3 || p.include_following !== true || p.preview_only !== true) return null;
    return { type, payload: { effective_from:p.effective_from, offset_days:p.offset_days, include_following:true, preview_only:true } };
  }
  if (type === "shift_upsert") {
    if (!isoDate(p.work_date) || !["day", "night", "off"].includes(p.shift_type)) return null;
    const duration = p.work_duration_hours == null ? (p.shift_type === "off" ? 0 : 11) : p.work_duration_hours;
    const extra = p.extra_shift_hours == null ? 0 : p.extra_shift_hours;
    if (!validNumber(duration, 0, 24) || !validNumber(extra, 0, 24) || (p.extra_shift_type != null && !["overtime","contract_extra","other"].includes(p.extra_shift_type))) return null;
    return { type, payload: { work_date: p.work_date, shift_type: p.shift_type, work_duration_hours: duration, extra_shift_hours: extra, extra_shift_type: p.extra_shift_type || null, attended: p.attended === true, note: typeof p.note === "string" ? p.note.slice(0, 500) : null } };
  }
  if (type === "meal_upsert") {
    if (!isoDate(p.work_date) || !validNumber(p.meal_allowance, 0, 1000000)) return null;
    return { type, payload: { work_date: p.work_date, meal_allowance: p.meal_allowance } };
  }
  if (type === "income_expense_create") {
    if (!["income","expense"].includes(p.entry_type) || !isDate(p.entry_date) || !isDate(p.period_start) || !isDate(p.period_end) || p.period_end < p.period_start || !validNumber(p.amount,0.01,100000000)) return null;
    return { type, payload: { entry_type:p.entry_type, entry_date:p.entry_date, category:typeof p.category==="string"?p.category.slice(0,100):"Diğer", description:typeof p.description==="string"?p.description.slice(0,500):null, amount:p.amount, period_start:p.period_start, period_end:p.period_end } };
  }
  if (type === "attendance_update") {
    if (!isoDate(p.work_date) || typeof p.attended !== "boolean") return null;
    const payload: Record<string, unknown> = { work_date:p.work_date, attended:p.attended };
    if (p.shift_type != null) {
      if (!["day","night","off"].includes(p.shift_type)) return null;
      const duration = p.work_duration_hours == null ? (p.shift_type === "off" ? 0 : 11) : p.work_duration_hours;
      if (!validNumber(duration,0,24)) return null;
      payload.shift_type = p.shift_type;
      payload.work_duration_hours = duration;
    }
    return { type, payload };
  }
  if (type === "shift_delete") {
    if (!isoDate(p.work_date)) return null;
    return { type, payload: { work_date:p.work_date } };
  }
  if (type === "leave_update") {
    if (typeof p.id !== "string" || !/^[0-9a-f-]{36}$/i.test(p.id) || !isoDate(p.start_date) || !isoDate(p.end_date) || p.end_date < p.start_date || !["annual","excuse","unpaid","other","sick"].includes(p.leave_type)) return null;
    return { type, payload: { id:p.id, start_date:p.start_date, end_date:p.end_date, leave_type:p.leave_type, note:typeof p.note==="string"?p.note.slice(0,500):null } };
  }
  if (type === "leave_delete") {
    if (typeof p.id !== "string" || !/^[0-9a-f-]{36}$/i.test(p.id)) return null;
    return { type, payload: { id:p.id } };
  }
  if (type === "income_expense_update") {
    if (typeof p.id !== "string" || !/^[0-9a-f-]{36}$/i.test(p.id) || !["income","expense"].includes(p.entry_type) || !isDate(p.entry_date) || !isDate(p.period_start) || !isDate(p.period_end) || p.period_end < p.period_start || !validNumber(p.amount,0.01,100000000)) return null;
    return { type, payload: { id:p.id, entry_type:p.entry_type, entry_date:p.entry_date, category:typeof p.category==="string"?p.category.slice(0,100):"Diğer", description:typeof p.description==="string"?p.description.slice(0,500):null, amount:p.amount, period_start:p.period_start, period_end:p.period_end } };
  }
  if (type === "income_expense_delete") {
    if (typeof p.id !== "string" || !/^[0-9a-f-]{36}$/i.test(p.id)) return null;
    return { type, payload: { id:p.id } };
  }
  if (type === "work_rule_update") {
    const allowed = ["weeklyHours","monthlyTargetHours","payrollStartDay","breakMinutes","salaryType","monthlySalary","hourlyDivisor","divisorMode","overtimeRate","contractExtraRate","averagingEnabled","averagingMonths","sector","nightStart","nightEnd","nightLimit","nightException","monthlyThresholdEnabled","monthlyThresholdHours"];
    const patch: Record<string, unknown> = {};
    for (const key of allowed) if (Object.prototype.hasOwnProperty.call(p,key)) patch[key] = p[key];
    if (!Object.keys(patch).length) return null;
    if (patch.weeklyHours !== undefined && !validNumber(patch.weeklyHours,1,90)) return null;
    if (patch.monthlyTargetHours !== undefined && !validNumber(patch.monthlyTargetHours,0,744)) return null;
    if (patch.payrollStartDay !== undefined && !validNumber(patch.payrollStartDay,1,28)) return null;
    if (patch.breakMinutes !== undefined && !validNumber(patch.breakMinutes,0,240)) return null;
    if (patch.salaryType !== undefined && !["gross","net","hourly","daily"].includes(String(patch.salaryType))) return null;
    if (patch.monthlySalary !== undefined && !(typeof patch.monthlySalary==="string" || validNumber(patch.monthlySalary,0,100000000))) return null;
    if (patch.hourlyDivisor !== undefined && !validNumber(patch.hourlyDivisor,1,744)) return null;
    if (patch.overtimeRate !== undefined && !validNumber(patch.overtimeRate,1,3)) return null;
    if (patch.contractExtraRate !== undefined && !validNumber(patch.contractExtraRate,1,3)) return null;
    if (patch.averagingEnabled !== undefined && typeof patch.averagingEnabled!=="boolean") return null;
    if (patch.averagingMonths !== undefined && ![2,4,6].includes(Number(patch.averagingMonths))) return null;
    if (patch.nightLimit !== undefined && !validNumber(patch.nightLimit,0,24)) return null;
    if (patch.nightException !== undefined && typeof patch.nightException!=="boolean") return null;
    if (patch.monthlyThresholdEnabled !== undefined && typeof patch.monthlyThresholdEnabled!=="boolean") return null;
    if (patch.monthlyThresholdHours !== undefined && !validNumber(patch.monthlyThresholdHours,0,744)) return null;
    return { type, payload: patch };
  }
  return null;
}



function buildAudit(shifts: any[], leaves: any[], today: string, settings: any, rules: any, money: any[] = []) {
  const completedOrPast = shifts.filter((row: any) => row && typeof row.work_date === "string" && row.work_date <= today);
  const attendanceNeedsConfirmation = completedOrPast.filter((row: any) => ["day", "night"].includes(row.shift_type) && row.attended !== true).map((row: any) => ({ date: row.work_date, shift: row.shift_type }));
  const invalidDurationDates = shifts.filter((row: any) => ["day", "night"].includes(row.shift_type) && (row.work_duration_hours == null || !Number.isFinite(Number(row.work_duration_hours)) || Number(row.work_duration_hours) < 0)).map((row: any) => row.work_date);
  const attended = completedOrPast.filter((row: any) => row.attended === true);
  const weekly = new Map<string, number>();
  for (const row of attended) {
    const date = new Date(row.work_date + "T00:00:00Z"); const day = date.getUTCDay();
    date.setUTCDate(date.getUTCDate() - ((day + 6) % 7));
    const weekStart = date.toISOString().slice(0, 10);
    weekly.set(weekStart, (weekly.get(weekStart) || 0) + Number(row.work_duration_hours || 0) + Number(row.extra_shift_hours || 0));
  }
  const weeklyWorkReview = [...weekly.entries()].sort(([a],[b]) => a.localeCompare(b)).map(([week_start, recorded_hours]) => {
    const end = new Date(week_start + "T00:00:00Z"); end.setUTCDate(end.getUTCDate() + 6);
    const hours = Number(recorded_hours.toFixed(2));
    return { week_start, week_end: end.toISOString().slice(0,10), recorded_hours: hours, contract_hours_overrun: Math.max(0, Number((hours - Number(rules?.weeklyHours || rules?.weekly_hours || 45)).toFixed(2))), hours_over_45: Math.max(0, Number((hours - 45).toFixed(2))), legal_overtime_status: "Kayıtlı vardiya saatlerine dayalı ön tarama; denkleştirme ve sözleşme doğrulanmalı." };
  });
  const dailyOver11 = attended.filter((row: any) => Number(row.work_duration_hours || 0) + Number(row.extra_shift_hours || 0) > 11).map((row: any) => ({ date: row.work_date, hours: Number((Number(row.work_duration_hours || 0) + Number(row.extra_shift_hours || 0)).toFixed(2)) }));
  const attendedDuringLeave = attended.filter((row: any) => leaves.some((leave: any) => row.work_date >= leave.start_date && row.work_date <= leave.end_date)).map((row: any) => ({ date: row.work_date }));
  return {
    status: attendanceNeedsConfirmation.length || invalidDurationDates.length || dailyOver11.length || attendedDuringLeave.length ? "needs_review" : "no_obvious_record_gaps",
    weekly_work_review: weeklyWorkReview, attendance_needs_confirmation: attendanceNeedsConfirmation,
    daily_over_11_hours: dailyOver11, attended_during_recorded_leave: attendedDuringLeave,
    invalid_duration_dates: invalidDurationDates, shift_record_count: shifts.length,
    confirmed_attendance_count: attended.length, leave_record_count: leaves.length, finance_record_count: money.length,
    user_settings_configured: Object.keys(settings || {}).length > 0,
    work_rule_profile_configured: Object.keys(rules || {}).length > 0,
    monthly_target_hours: settings?.monthly_target_hours ?? null,
    employer_monthly_target_hours: settings?.monthly_target_hours ?? null,
    averaging_enabled: rules?.averagingEnabled === true || rules?.averaging_enabled === true,
    note: "Bu otomatik ön kontroldür; katılım işareti olmayan günler kesin devamsızlık anlamına gelmez."
  };
}
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Yalnızca POST isteği kabul edilir." }, 405);
  try {
    const bearer = req.headers.get("authorization") || "";
    const token = bearer.startsWith("Bearer ") ? bearer.slice(7) : "";
    if (!token) return json({ error: "Oturum doğrulanamadı. Yeniden giriş yapın." }, 401);

    const authClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) return json({ error: "Oturum geçersiz veya süresi dolmuş. Yeniden giriş yapın." }, 401);
    const userId = authData.user.id;
    const admin = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });

    const body = await req.json().catch(() => ({}));
    if (body.action !== "cancel") {
      const { data: consent, error: consentError } = await admin.from("privacy_consent_events")
        .select("granted,notice_version").eq("user_id", userId).eq("purpose", "gemini_ai")
        .order("created_at", { ascending: false }).limit(1).maybeSingle();
      if (consentError) throw consentError;
      if (consent?.granted !== true || consent?.notice_version !== "2026-12-29-v5") return json({ error: "Gemini asistanı için güncel açık rıza metnini henüz onaylamadınız veya izninizi geri aldınız. Kullanmak isterseniz Ayarlar bölümünden güncel Gemini iznine yeniden onay verebilirsiniz." }, 403);
    }
    if (body.action === "cancel" || body.action === "confirm") {
      const pendingId = typeof body.pendingId === "string" ? body.pendingId : "";
      if (!pendingId) return json({ error: "İşlem kimliği eksik." }, 400);
      if (body.action === "cancel") {
        const { data, error } = await admin.from("ai_pending_actions").update({ status: "cancelled" }).eq("id", pendingId).eq("user_id", userId).eq("status", "pending").select("id").maybeSingle();
        if (error) throw error;
        return data ? json({ answer: "İşlem iptal edildi; hiçbir kayıt değiştirilmedi." }) : json({ error: "İşlem bulunamadı, süresi dolmuş veya daha önce sonuçlandırılmış." }, 409);
      }

      const { data: pending, error: claimError } = await admin.from("ai_pending_actions")
        .update({ status: "executing" }).eq("id", pendingId).eq("user_id", userId).eq("status", "pending")
        .gt("expires_at", new Date().toISOString()).select("id,action").maybeSingle();
      if (claimError) throw claimError;
      if (!pending) return json({ error: "İşlem bulunamadı, süresi dolmuş veya daha önce kullanılmış." }, 409);

      try {
        const item = pending.action as any;
        const p = item?.payload || {};
        if (item?.type === "shift_move_preview") {
          // A confirmed preview is intentionally a no-op on schedule data.
          if (p.preview_only !== true || !isoDate(p.effective_from) || !Number.isInteger(p.offset_days)) throw new Error("Vardiya kaydırma test taslağı geçersiz.");
          await admin.from("ai_pending_actions").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", pendingId).eq("user_id", userId);
          return json({ answer: "Vardiya kaydırma komutu doğru tanındı. Test tamamlandı; gerçek vardiya kayıtları ve vardiya ayarları değiştirilmedi." });
        } else if (item?.type === "leave_create") {
          const { error } = await admin.from("planned_leaves").insert({ user_id: userId, ...p });
          if (error) throw error;
        } else if (item?.type === "shift_upsert") {
          if (p.start_time && !/^\d{2}:\d{2}(:\d{2})?$/.test(p.start_time)) throw new Error("Başlangıç saati geçersiz.");
          if (p.end_time && !/^\d{2}:\d{2}(:\d{2})?$/.test(p.end_time)) throw new Error("Bitiş saati geçersiz.");
          if (!!p.start_time !== !!p.end_time) throw new Error("Başlangıç ve bitiş saatlerini birlikte belirtin.");
          const shiftRow:any = { user_id: userId, work_date: p.work_date, shift_type: p.shift_type, work_duration_hours: p.work_duration_hours, extra_shift_hours: p.extra_shift_hours, extra_shift_type: p.extra_shift_type || null, attended: p.attended, note: p.note };
          if (p.start_time) { shiftRow.start_time=p.start_time; shiftRow.end_time=p.end_time; shiftRow.crosses_midnight=p.crosses_midnight===true; }
          const result = await admin.from("shift_days").upsert(shiftRow, { onConflict: "user_id,work_date" });
          if (result.error) throw result.error;
        } else if (item?.type === "overtime_add") {
          const { data: existing, error: findError } = await admin.from("shift_days")
            .select("id,shift_type,work_duration_hours,extra_shift_hours,extra_shift_type,attended,note")
            .eq("user_id", userId).eq("work_date", p.work_date).maybeSingle();
          if (findError) throw findError;
          if (existing) {
            const { error } = await admin.from("shift_days").update({
              extra_shift_hours: Number(existing.extra_shift_hours || 0) + p.hours,
              extra_shift_type: p.shift_type,
              attended: true
            }).eq("id", existing.id).eq("user_id", userId);
            if (error) throw error;
          } else {
            const { error } = await admin.from("shift_days").insert({
              user_id: userId, work_date: p.work_date, shift_type: p.shift_type,
              work_duration_hours: p.work_duration_hours, extra_shift_hours: p.hours,
              extra_shift_type: p.shift_type, attended: true, note: null
            });
            if (error) throw error;
          }
        } else if (item?.type === "meal_upsert") {
          const { data: existing, error: findError } = await admin.from("shift_days").select("id").eq("user_id", userId).eq("work_date", p.work_date).maybeSingle();
          if (findError) throw findError;
          if (!existing) throw new Error("Bu tarihte vardiya kaydı yok. Önce vardiyayı ekleyin.");
          const result = await admin.from("shift_days").update({ meal_allowance: p.meal_allowance }).eq("id", existing.id).eq("user_id", userId);
          if (result.error) throw result.error;
        } else if (item?.type === "income_expense_create") {
          const { error } = await admin.from("income_expense_entries").insert({ user_id: userId, ...p });
          if (error) throw error;
        } else if (item?.type === "attendance_update") {
          const { data: existing, error: findError } = await admin.from("shift_days").select("id").eq("user_id", userId).eq("work_date", p.work_date).maybeSingle();
          if (findError) throw findError;
          if (p.start_time && !/^\d{2}:\d{2}(:\d{2})?$/.test(p.start_time)) throw new Error("Başlangıç saati geçersiz.");
          if (p.end_time && !/^\d{2}:\d{2}(:\d{2})?$/.test(p.end_time)) throw new Error("Bitiş saati geçersiz.");
          if (!!p.start_time !== !!p.end_time) throw new Error("Başlangıç ve bitiş saatlerini birlikte belirtin.");
          if (existing) {
            const patch:any = { attended:p.attended };
            if (validNumber(p.work_duration_hours,0,24)) patch.work_duration_hours=p.work_duration_hours;
            if (p.shift_type && ["day","night","off"].includes(p.shift_type)) patch.shift_type=p.shift_type;
            if (p.start_time !== undefined) patch.start_time=p.start_time||null;
            if (p.end_time !== undefined) patch.end_time=p.end_time||null;
            if (p.crosses_midnight !== undefined) patch.crosses_midnight=p.crosses_midnight===true;
            const { error } = await admin.from("shift_days").update(patch).eq("id", existing.id).eq("user_id", userId);
            if (error) throw error;
          } else {
            if (!["day","night","off"].includes(p.shift_type) || !validNumber(p.work_duration_hours,0,24)) {
              throw new Error("Bu tarih için vardiya kaydı yok ve planlı vardiya bilgisi eksik.");
            }
            const { error } = await admin.from("shift_days").insert({
              user_id:userId, work_date:p.work_date, shift_type:p.shift_type,
              work_duration_hours:p.work_duration_hours, extra_shift_hours:0,
              extra_shift_type:null, attended:p.attended, note:null,
              start_time:p.start_time||null,end_time:p.end_time||null,crosses_midnight:p.crosses_midnight===true
            });
            if (error) throw error;
          }
        } else if (item?.type === "shift_delete") {
          const { data, error } = await admin.from("shift_days").delete().eq("user_id", userId).eq("work_date", p.work_date).select("id").maybeSingle();
          if (error) throw error;
          if (!data) throw new Error("Silinecek vardiya kaydı bulunamadı.");
        } else if (item?.type === "leave_update") {
          const { data, error } = await admin.from("planned_leaves").update({ start_date:p.start_date,end_date:p.end_date,leave_type:p.leave_type,note:p.note }).eq("id",p.id).eq("user_id",userId).select("id").maybeSingle();
          if (error) throw error;
          if (!data) throw new Error("Güncellenecek izin kaydı bulunamadı.");
        } else if (item?.type === "leave_delete") {
          const { data, error } = await admin.from("planned_leaves").delete().eq("id",p.id).eq("user_id",userId).select("id").maybeSingle();
          if (error) throw error;
          if (!data) throw new Error("Silinecek izin kaydı bulunamadı.");
        } else if (item?.type === "income_expense_update") {
          const { data, error } = await admin.from("income_expense_entries").update({ entry_type:p.entry_type,entry_date:p.entry_date,category:p.category,description:p.description,amount:p.amount,period_start:p.period_start,period_end:p.period_end }).eq("id",p.id).eq("user_id",userId).select("id").maybeSingle();
          if (error) throw error;
          if (!data) throw new Error("Güncellenecek gelir-gider kaydı bulunamadı.");
        } else if (item?.type === "income_expense_delete") {
          const { data, error } = await admin.from("income_expense_entries").delete().eq("id",p.id).eq("user_id",userId).select("id").maybeSingle();
          if (error) throw error;
          if (!data) throw new Error("Silinecek gelir-gider kaydı bulunamadı.");
        } else if (item?.type === "work_rule_update") {
          const { data: current, error: readError } = await admin.from("work_rule_profiles").select("profile").eq("user_id",userId).maybeSingle();
          if (readError) throw readError;
          const nextProfile = { ...(current?.profile || {}), ...p };
          const { error } = await admin.from("work_rule_profiles").upsert({ user_id:userId, profile:nextProfile, updated_at:new Date().toISOString() }, { onConflict:"user_id" });
          if (error) throw error;
        } else {
          throw new Error("Desteklenmeyen işlem türü.");
        }
        await admin.from("ai_pending_actions").update({ status: "completed", completed_at: new Date().toISOString() }).eq("id", pendingId).eq("user_id", userId);
        return json({ answer: "Onayladığınız kayıt başarıyla kaydedildi." });
      } catch (e) {
        await admin.from("ai_pending_actions").update({ status: "failed" }).eq("id", pendingId).eq("user_id", userId);
        throw e;
      }
    }

    const messages = Array.isArray(body.messages) ? body.messages.slice(-8) : [];
    const safeMessages = messages.filter((m: any) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string")
      .map((m: any) => ({ role: m.role, content: m.content.slice(0, 1200) }));
    if (!safeMessages.length || safeMessages[safeMessages.length - 1].role !== "user") return json({ error: "Bir soru veya istek yazın." }, 400);

    const question = safeMessages[safeMessages.length - 1].content;
    const intentText = question.toLocaleLowerCase("tr-TR");
    const auditIntent = /(genel kontrol|sistem kontrol|sistemi kontrol|genel denetim|tum kayitlar|tüm kayıtlar|hesabimi kontrol|hesabımı kontrol|kayitlarimi kontrol|kayıtlarımı kontrol|kontrol yap|kontrol et|kontrol edebilir misin|kontrol eder misin|inceleyebilir misin|veri.{0,24}kontrol|kontrol.{0,24}veri|verilerimi|verileri incele|denetle|incele)/i.test(intentText);
    const needsWork = auditIntent || /(mesai|vardiya|çalış|fazla mesai|işe gittim|devam|puantaj|takvim|çalışma süresi|resmî tatil|resmi tatil)/i.test(intentText);
    const needsLeave = auditIntent || /(izin|rapor|istirahat|mazeret|yıllık izin|ücretsiz izin)/i.test(intentText);
    const needsMealOrPay = auditIntent || /(yemek|hakediş|maaş|ücret|bordro|kazanç|fazla mesai ücreti|ödeme dönemi)/i.test(intentText);
    const needsLedger = auditIntent || /(gelir|gider|harcama|bütçe|borç|alacak|finans kaydı)/i.test(intentText);
    const needsSettings = auditIntent || needsWork || needsLeave || needsMealOrPay || /(ayar|kural|hedef|döngü)/i.test(intentText);
    const needsRules = auditIntent || /(kural|hesapla|hesaplama|fazla mesai|ücret|bordro|maaş|mevzuat)/i.test(intentText);
    const needsPayroll = /(maaş|bordro|ödeme dönemi|hakediş|ücret)/i.test(intentText);
    const today = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Istanbul" }).format(new Date());
    const from = new Date(Date.UTC(Number(today.slice(0,4)),0,1)-6*86400000).toISOString().slice(0,10);
    const to = new Date(Date.now() + 180 * 86400000).toISOString().slice(0,10);
    const empty = { data: null, error: null };
    const [settingsR, shiftsR, leavesR, moneyR, rulesR, holidaysR, payrollR] = await Promise.all([
      needsSettings ? admin.from("user_settings").select("cycle_anchor_date,cycle_anchor_shift,payroll_start_day,monthly_target_hours,default_work_hours,schedule_model,schedule_pattern,schedule_start_date,day_shift_start,day_shift_end,night_shift_start,night_shift_end,schedule_workdays,schedule_break_minutes").eq("user_id", userId).maybeSingle() : Promise.resolve(empty),
      (needsWork || needsMealOrPay) ? admin.from("shift_days").select("work_date,shift_type,work_duration_hours,extra_shift_hours,extra_shift_type,meal_allowance,lunch_allowance,evening_allowance,night_allowance,attended,note").eq("user_id", userId).gte("work_date", from).lte("work_date", to).order("work_date", { ascending: true }).limit(400) : Promise.resolve(empty),
      needsLeave ? admin.from("planned_leaves").select("id,start_date,end_date,leave_type").eq("user_id", userId).gte("end_date", from).lte("start_date", to).order("start_date", { ascending: true }).limit(80) : Promise.resolve(empty),
      needsLedger ? admin.from("income_expense_entries").select("id,entry_type,entry_date,category,description,amount,period_start,period_end").eq("user_id", userId).gte("entry_date", from).lte("entry_date", to).order("entry_date", { ascending: false }).limit(80) : Promise.resolve(empty),
      needsRules ? admin.from("work_rule_profiles").select("profile").eq("user_id", userId).maybeSingle() : Promise.resolve(empty),
      needsWork ? admin.from("public_holidays").select("holiday_date,title,deduction_hours").gte("holiday_date", from).lte("holiday_date", to).order("holiday_date", { ascending: true }).limit(100) : Promise.resolve(empty),
      needsPayroll ? admin.from("payroll_period_preferences").select("start_date,end_date,updated_at").eq("user_id", userId).maybeSingle() : Promise.resolve(empty),
    ]);
    for (const r of [settingsR, shiftsR, leavesR, moneyR, rulesR, holidaysR, payrollR]) if (r.error) throw r.error;
    const settings = settingsR.data || {};
    const shiftRecords = shiftsR.data || [];
    const leaveRecords = (leavesR.data || []).filter((leave: any) => leave.leave_type !== "sick");
    const workRules = rulesR.data?.profile || {};
    const context = {
      today_istanbul: today,
      user_settings: settings,
      work_rule_profile: workRules,
      shift_records: shiftRecords,
      meal_allowance_sum: shiftRecords.reduce((sum: number, row: any) => sum + Number(row.meal_allowance || 0), 0),
      lunch_allowance_sum: shiftRecords.reduce((sum: number, row: any) => sum + Number(row.lunch_allowance || 0), 0),
      evening_allowance_sum: shiftRecords.reduce((sum: number, row: any) => sum + Number(row.evening_allowance || 0), 0),
      night_allowance_sum: shiftRecords.reduce((sum: number, row: any) => sum + Number(row.night_allowance || 0), 0),
      leave_records: leaveRecords,
      income_expense_records: moneyR.data || [],
      public_holidays: holidaysR.data || [],
      payroll_period_preference: payrollR.data || null,
      proactive_audit: (auditIntent || needsWork || needsLeave) ? buildAudit(shiftRecords, leaveRecords, today, settings, workRules, moneyR.data || []) : null,
      legal_knowledge: LEGAL_KNOWLEDGE,
    };

    // Gemini free tier only. Recognized Mesai Takip queries are handled deterministically; no paid-model fallback is permitted.
    let parsed: any = null;
    let geminiFreeQuotaExhausted = false;
    // Recognized record intents use the deterministic engine immediately.
    // This avoids making users wait for an external model before preparing safe, confirmable actions.
    const deterministicIntent = buildDeterministicReply(question, context, safeMessages);
    if (auditIntent && deterministicIntent) {
      parsed = deterministicIntent;
      console.log("Deterministic account audit prepared; Gemini skipped to prevent unsupported generic answers.");
    } else if (deterministicIntent?.action) {
      parsed = deterministicIntent;
      console.log("Deterministic action prepared; Gemini skipped for recognized intent.");
    }
    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");
    if (!parsed && geminiApiKey) {
      // Start with the model that recent production logs confirmed can answer.
      // Keep a short overall budget so Gemini outages do not stall the app.
      const models = ["gemini-3.5-flash-lite"]; // Free-tier model only; never fall back to a paid model.
      const geminiDeadline = Date.now() + 18000;
      for (const model of models) {
        const remainingMs = geminiDeadline - Date.now();
        if (remainingMs <= 0) {
          console.error("Gemini fallback budget exhausted; deterministic fallback activated.");
          break;
        }
        try {
          const systemRules = [
            "Sen Mesai Takip uygulamasında Gemini API üzerinden çalışan Google Gemini tabanlı yapay zekâ asistanısın. Kullanıcı “Gemini misin?” diye sorarsa açıkça “Evet, Gemini yapay zekâ modelini kullanıyorum; Mesai Takip için yapılandırılmış Gemini destekli asistanım” diye yanıt ver. Kendini yalnızca uygulamanın yerel/kurallı asistanı olarak tanıtma. OpenAI veya ChatGPT olduğunu iddia etme.",
            "Yalnızca şu JSON biçiminde yanıt ver: {\"answer\": string, \"action\": object|null}. JSON dışında metin yazma.",
            "Doğal, kısa ve doğru Türkçe kullan. Kullanıcının niyetini bilgi sorusu ile kayıt ekleme/değiştirme/silme isteği olarak ayır.",
            "Maaş/kazanç sorusunu izin sorusuyla karıştırma. İzin türünü yalnızca kullanıcı açıkça izin kaydı oluşturmak/değiştirmek istediğinde ve tür eksikse sor.",
            "Kullanıcı 'bugün izinliyim' gibi açık bir izin bildiriminde bulunursa bugünün tarihine normal izin (other) taslağı hazırla; kullanıcı normal izin derse other türünü kullan. Kullanıcı 'bugün raporluyum', 'rapor ekle' veya hastalık/istirahat raporu derse sick türünde raporlu izin taslağı hazırla. Yıllık, mazeret veya ücretsiz izin türlerini ayrı tut.",
            "Yalnızca verilen kullanıcı bağlamını kullan; sayı veya kayıt uydurma. Tarihleri YYYY-MM-DD biçiminde üret.",
            "İşlem için bilgi eksikse tek net soru sor ve action=null döndür.",
            "Desteklenen action türleri: leave_create, overtime_add, shift_move_preview, shift_upsert, meal_upsert, income_expense_create, attendance_update, shift_delete, leave_update, leave_delete, income_expense_update, income_expense_delete, work_rule_update.",
            "Vardiya türleri day/night/off; izin türleri annual/excuse/unpaid/other/sick olmalı.",
            "Kayıt işlemini kendin yapma. Yalnızca taslak action üret; uygulama kullanıcı onayı isteyecek. Kullanıcı açıkça istemedikçe action=null döndür.",
            "Yemek hakedişi sorularında ham kayıtları zihinden toplama; yalnızca sunulan meal_allowance_sum ve kategori toplamlarını kullan. Katılımı attended=true olmayan vardiyaları fiilî çalışma saatine dahil etme. Kayıtlı saat, fiilî saat ve fazla mesaiyi ayrı göster; eksik tarihleri vardiya türü tahmin etmeden listele.",
            "Aylık hedefi kanuni fazla mesai sınırı gibi sunma. Hukuki konularda verilen mevzuat bağlamını kullan; kesin olmayan konuda kesin hüküm verme."
          ].join("\n");
          const prompt = [
            systemRules,
            "KULLANICI VE UYGULAMA BAĞLAMI:",
            JSON.stringify(context),
            "SON KONUŞMA:",
            JSON.stringify(safeMessages.slice(-4)),
            "YALNIZCA JSON DÖNDÜR."
          ].join("\n\n");
          const geminiResponse = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", {
            method: "POST",
            headers: { "Content-Type": "application/json", "x-goog-api-key": geminiApiKey },
            body: JSON.stringify({ model, store: false, input: prompt }),
            signal: AbortSignal.timeout(Math.min(7000, remainingMs))
          });
          if (!geminiResponse.ok) {
            const detail = await geminiResponse.text();
            throw new Error("Gemini " + model + " HTTP " + geminiResponse.status + ": " + detail.slice(0, 350));
          }
          const geminiData = await geminiResponse.json();
          const outputText = typeof geminiData.output_text === "string"
            ? geminiData.output_text
            : (Array.isArray(geminiData.steps) ? geminiData.steps
                .filter((step: any) => step?.type === "model_output")
                .flatMap((step: any) => Array.isArray(step.content) ? step.content : [])
                .filter((part: any) => part?.type === "text" && typeof part.text === "string")
                .map((part: any) => part.text)
                .join("\n") : "");
          if (!outputText) throw new Error("Gemini " + model + " boş yanıt döndürdü.");
          const jsonText = outputText.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
          const firstBrace = jsonText.indexOf("{");
          const lastBrace = jsonText.lastIndexOf("}");
          if (firstBrace < 0 || lastBrace <= firstBrace) throw new Error("Gemini " + model + " yanıtında JSON bulunamadı.");
          const candidate = JSON.parse(jsonText.slice(firstBrace, lastBrace + 1));
          if (!candidate || typeof candidate.answer !== "string") throw new Error("Gemini " + model + " yanıt şeması geçersiz.");
          parsed = candidate;
          console.log("Gemini model response succeeded:", model);
          break;
        } catch (geminiError) {
          const errorText = geminiError instanceof Error ? geminiError.message : String(geminiError);
          if (/429|quota|resource_exhausted|rate.?limit/i.test(errorText)) geminiFreeQuotaExhausted = true;
          console.error("Gemini free-tier request failed; no paid fallback will be attempted:", model, errorText);
        }
      }
    } else if (!parsed && !geminiApiKey) {
      console.error("GEMINI_API_KEY is not configured; deterministic fallback activated.");
    }

    if (!parsed && geminiFreeQuotaExhausted) parsed = { answer: "Gemini ücretsiz kullanım kotası dolmuş veya hız sınırına ulaşılmış. Ücretli modele geçiş yapılmadı; ücretsiz kota yenilendiğinde tekrar deneyebilirsiniz.", action: null };
    if (!parsed) parsed = deterministicIntent || buildDeterministicReply(question, context, safeMessages);
    const answer = typeof parsed?.answer === "string" ? parsed.answer.slice(0, 3500) : "İsteğinizi anlayamadım. Lütfen daha açık yazın.";
    const action = cleanAction(parsed?.action);
    if (!action) return json({ answer });
    const { data: pending, error: insertError } = await admin.from("ai_pending_actions")
      .insert({ user_id: userId, action, status: "pending", expires_at: new Date(Date.now() + 15 * 60000).toISOString() })
      .select("id").single();
    if (insertError) throw insertError;
    return json({ answer, pendingAction: { id: pending.id, type: action.type, description: answer.slice(0, 700) } });
  } catch (error) {
    console.error("ai-assistant error", error instanceof Error ? error.message : String(error));
    return json({ error: "Asistan isteği işlenirken bir hata oluştu. Lütfen tekrar deneyin." }, 500);
  }
});