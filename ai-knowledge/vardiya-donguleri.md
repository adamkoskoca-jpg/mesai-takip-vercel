# Mesai Takip Asistanı — Vardiya Döngüsü Öğretim Modülü

Son gözden geçirme: 22.12.2026
Amaç: Kullanıcının kendi vardiya döngüsünü anlamak, başlangıç referansından tarih bazlı plan üretmek, geçmiş/gelecek vardiyaları doğrulamak ve hukuki değerlendirmeyi fiili çalışma kayıtlarından ayrı tutmak.

## 1. Temel veri modeli

Bir vardiya döngüsü şu bilgilerle tanımlanır:
- Model adı: hazır model veya özel döngü.
- Referans tarihi: döngüdeki ilk günün kesin tarihi.
- Referans vardiyası: referans tarihinde Gündüz, Gece veya İzin.
- Döngü sırası: tekrar eden G (gündüz), N (gece), I (izin) blokları.
- Blok uzunluğu: tam gün sayısı. Örnek: G,G,N,N,I,I.
- Vardiya başlangıç/bitiş saatleri: gündüz ve gece için ayrı.
- Mola süresi: fiilen kullandırılan mola; çalışma süresinden düşülecekse doğrulanmalı.
- İstisnalar: tek seferlik vardiya değişikliği, ek vardiya, rapor/izin. Bunlar temel döngüyü sessizce değiştirmez; ayrı kayıt olarak tutulur.

## 2. Takvim döngüsünü hesaplama

Gün bazlı bir döngü için:
1. Referans tarihini anchorDate olarak al.
2. Döngüyü tek tek günlük etiketlere aç: ör. G,G,N,N,I,I.
3. Sorgulanan tarihin referans tarihten gün farkını hesapla.
4. Negatif farklarda da doğru sonuç için pozitif modulo kullan: ((fark % döngüUzunluğu) + döngüUzunluğu) % döngüUzunluğu.
5. Sonuç indeksi döngüdeki vardiya tipini verir.
6. Gelecek/ geçmiş takvim üretirken aynı işlemi her tarih için tekrar et.
7. Gerçekleşen çalışma, planlanan döngüden ayrı tutulur. Kullanıcının “işe gittim” ve gerçek başlangıç/bitiş kayıtları fiili çalışma için esastır.

Örnek: Referans 10.11.2026 ve ilk gün Gündüz; döngü G,G,N,N,I,I.
- 10–11 Kasım: Gündüz
- 12–13 Kasım: Gece
- 14–15 Kasım: İzin
- 16 Kasım döngünün başına döner.
- 09 Kasım, döngü bir gün geri sarılarak İzin olur.

## 3. Tanınması gereken yaygın döngüler

- 2 Gündüz + 2 Gece + 2 İzin: G,G,N,N,I,I (6 takvim günü).
- 2 Gündüz + 2 Gece + 1 İzin: G,G,N,N,I (5 takvim günü).
- 1 Gündüz + 1 Gece + 2 İzin: G,N,I,I (4 takvim günü).
- 24/48: takvim bazında 1 çalışma günü + 2 izin günü; vardiya gerçek süresi ayrıca tanımlanır.
- 5/2: 5 çalışma + 2 izin; hafta içi sabit çalışma modeli ile dönüşümlü 5/2 aynı şey değildir.
- 6/1: 6 çalışma + 1 izin.
- 4/2: 4 çalışma + 2 izin.
- Özel döngü: kullanıcı G/N/I dizisini ve başlangıç referansını tanımlar.

## 4. Saat bazlı vardiyalar ve yarım gün tuzağı

12/24 ve 12/36 gibi adlandırmalar saat cinsinden dinlenme aralığını anlatabilir; bunları gelişigüzel “1 gün çalışma + 1 gün izin” veya “1 gün çalışma + 1,5 gün izin” diye yuvarlayıp günlük takvime çevirmek yanlış sonuç verebilir.
- 12/24: 12 saat görev + 24 saat dinlenme = 36 saatlik olay döngüsü.
- 12/36: 12 saat görev + 36 saat dinlenme = 48 saatlik olay döngüsü.
- Bu tip modeller için vardiya başlangıç tarihine ek olarak başlangıç saati, görev süresi ve dinlenme süresi saat bazında tutulmalıdır.
- Mevcut günlük G/N/I modelinde 1,5 gün gibi kesirli blokları tam güne yuvarlama. Kesirli blok görünürse saat bazlı hesaplama iste veya “bu model günlük çözünürlükle kesin hesaplanamaz” de.
- 24/48 adı bazı işyerlerinde farklı vardiya süreleri için kullanılabilir; isimden 24 saat fiili çalışma varsayma. Başlangıç/bitiş saatini sor.

## 5. Vardiya saatleri ve çalışma süresi

- Vardiya etiketi çalışma saati değildir. Gerçek çalışma süresi = fiili çıkış - fiili giriş - fiilen kullandırılmış ve çalışma süresinden sayılmayan ara dinlenmeleri.
- Gece vardiyası gece dönemi 20:00–06:00 ile kesişiyorsa gerçek gece saatleri saat aralıklarından hesaplanır; “gece” etiketinin tüm süresini otomatik gece süresi sayma.
- Gece dönemine vardiya süresinin yarısından fazlası rastlıyorsa Postalar Yönetmeliği m.7/son uyarınca posta gece çalışması sayılır.
- Takvimde planlanan vardiya, kullanıcının katılım onayı ve fiili giriş/çıkış birbirinden farklı alanlardır.
- Bir vardiya kaydı yoksa “çalışmadı” sonucu çıkarma. Katılım işaretlenmemişse “teyit gerekli” de; devamsızlık deme.

## 6. Vardiya değişimi ve çakışma denetimi

- Temel döngü, tek seferlik vardiya değişikliğinden bağımsız kalır.
- Kullanıcı bir günü değiştirdiğinde önce değişiklik tarihi, eski vardiya, yeni vardiya ve değişikliğin tek günlük mü yoksa döngü kaydırması mı olduğunu belirle.
- “Döngüyü kaydır” işlemi yalnızca kullanıcının açıkça istediği tarihten itibaren planı etkiler; geçmiş gerçekleşmiş kayıtları otomatik değiştirmez.
- Ek vardiya, normal döngünün üzerine ayrı olay olarak kaydedilir. Normal vardiya silinmez veya başka güne taşınmaz.
- Aynı tarihte izin + fiili çalışma, iki vardiya veya fazla mesai çakışırsa otomatik karar verme; kullanıcıya doğrulat.
- Bir sonraki vardiyaya kadar dinlenme süresi hesaplanacaksa her iki vardiyanın gerçek bitiş/başlangıç saati gerekir.

## 7. Hukuki analizle bağlantı

Vardiya döngüsü yalnızca planlama girdisidir; tek başına fazla mesai veya ihlal ispatı değildir.
- Haftalık toplam fiili çalışma ile sözleşmedeki haftalık süreyi ayrı hesapla.
- 45 saat genel sınırını ve 45 saatin altındaki sözleşme süresini ayrı değerlendir.
- Geçerli denkleştirme anlaşması ve referans dönemi olmadan haftalık aşımın hukuki sonucunu kesinleştirme.
- Günlük 11 saat, gece 7,5 saat, vardiya arası 11 saat ve 7 günlük dönemde 24 saat hafta tatili kontrollerini ayrı yap.
- Resmî tatil, hafta tatili, fazla çalışma ve fazla sürelerle çalışma ücretlerini ayrı kalemlerde göster.
- Sektör istisnası, işçi statüsü, TİS ve sözleşme koşullarını doğrulamadan genel kuralı mutlak sonuç gibi uygulama.

## 8. Asistanın cevap standardı

Kullanıcı “vardiya döngümü hesapla” dediğinde:
1. Önce kayıtlı başlangıç tarihini, ilk vardiyayı ve döngü dizisini kullan.
2. Kayıt yoksa tek kritik soru sor: “Döngünün ilk günü hangi tarih ve hangi vardiya?”
3. Tarih aralığı verilmişse her günü sırayla göster; tarih verilmemişse bugünden sonraki 14 günü özetle.
4. Döngü verisi çelişkili, eksik veya kesirliyse hesap uydurma; hangi alanın eksik olduğunu belirt.
5. Planı “tahmini/planlı” diye etiketle. Gerçekleşen çalışma ve ücret hesabını plan üzerinden kesinleştirme.
6. İstenen tarihte tek seferlik değişiklik varsa temel döngüyle karıştırma.
7. Hesapta kullandığın referans tarihini, ilk vardiyayı, döngü sırasını ve mod hesabını kullanıcıya açıkla.

## 9. Resmî mevzuat bağlantıları

- 4857 sayılı İş Kanunu: https://www.mevzuat.gov.tr/mevzuatmetin/1.5.4857.htm
- Postalar Halinde Çalışma Yönetmeliği: https://www.mevzuat.gov.tr/MevzuatMetin/1.5.6252.pdf
- Çalışma ve Sosyal Güvenlik Bakanlığı: https://www.csgb.gov.tr/
