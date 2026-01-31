# PRD — EFTA Çeviri Masası

## 1) Amaç
DOJ Epstein disclosure PDF listesini veritabanı kullanmadan tarayan, sol panelde orijinal PDF’yi, sağ panelde Türkçe çeviri ve özetini gösteren web arayüzü sağlamak.

## 2) Hedef Kullanıcı
- İngilizce DOJ PDF belgelerini Türkçe okumak isteyen araştırmacılar
- Tek bir ekranda kaynak PDF ve çeviri/özet görmek isteyen kullanıcılar

## 3) Kapsam
- Data Set 1–6 PDF linklerini doğrudan üretmek (link sırası `docs/links.md` içeriğine göre)
- PDF seçimi, sayfa görüntüleme ve sayfa metni çıkarma
- Sayfa bazlı Türkçe çeviri (Gemini 3.0 preview)
- Türkçe metin üzerinden özet çıkarma (Gemini 3.0 pro preview)
- PDF içi arama ve sonuçlardan sayfaya atlama

## 4) Kapsam Dışı
- Veritabanı, kullanıcı hesapları, kalıcı depolama
- Tam otomatik tüm PDF çevirisi (varsayılan: sayfa bazlı)

## 5) Veri Kaynağı ve Link Sıralaması
`docs/links.md` dosyası, her dataset için başlangıç ve bitiş PDF numaralarını verir. PDF’ler şu formatta üretilir:

```
https://www.justice.gov/epstein/files/DataSet%20{DATASET}/EFTA{NNNNNNNN}.pdf
```

- `DATASET`: 1–6
- `NNNNNNNN`: 8 haneli, sıfır doldurulmuş EFTA numarası
- Sıralama: her dataset içinde küçükten büyüğe artan sırada

### Dataset aralıkları (docs/links.md)
- Data Set 1: `EFTA00000001` → `EFTA00003158`
- Data Set 2: `EFTA00003159` → `EFTA00003857`
- Data Set 3: `EFTA00003858` → `EFTA00005586`
- Data Set 4: `EFTA00005705` → `EFTA00008320`
- Data Set 5: `EFTA00008409` → `EFTA00008528`
- Data Set 6: `EFTA00008529` → `EFTA00008998`

Not: Dataset aralıkları arasında boşluklar vardır (ör. 05587–05704, 08321–08408). UI yalnızca `docs/links.md` aralıklarını baz alır ve bu aralıkların dışındaki numaraları listelemez.

## 6) Ana Kullanıcı Akışları
1) Kullanıcı Data Set seçer → ilgili aralıktan PDF listesi üretilir.
2) Kullanıcı PDF seçer → sol panelde PDF görüntülenir.
3) Kullanıcı sayfa değiştirir → sayfa metni çıkarılır.
4) Kullanıcı “Sayfayı çevir” → sağ panelde Türkçe çeviri oluşur.
5) Kullanıcı “Türkçe özeti çıkar” → özet oluşturulur.
6) Kullanıcı “PDF içinde arama” → sonuç listesi görüntülenir, tıkla-sayfaya geçilir.

## 7) PDF Görüntüleme Kurgusu
- Kullanıcı seçtiği PDF için orijinal DOJ linki korunur.
- Tarayıcıda CORS problemi yaşamamak için PDF, `/api/pdf?url=...` üzerinden proxy ile çekilir.
- İstemcide `pdfjs-dist` ile render edilir.
- Sayfa metni `getTextContent()` ile çıkarılır ve istemci belleğinde cache edilir.

## 8) Çeviri / Özetleme Kurgusu
- Çeviri, sayfa bazlıdır (performans + maliyet kontrolü).
- `/api/translate` → Gemini 3.0 preview modeli ile Türkçe çeviri üretir.
- `/api/summarize` → Türkçe metni Gemini 3.0 pro preview ile 6–10 madde özetler.
- Kullanıcı isterse otomatik çeviri modu ile sayfa değiştikçe çeviri alabilir.

## 9) Fonksiyonel Gereksinimler
- Dataset listelerini `docs/links.md` aralıklarına göre üretmek
- PDF’yi orijinal bağlantı ile açma seçeneği sunmak
- Sayfa bazlı çeviri ve özetleme
- PDF içi arama (metin çıkarma tabanlı)

## 10) Fonksiyonel Olmayan Gereksinimler
- Veritabanı kullanılmayacak
- Sayfa bazlı işlem, performans ve maliyet kontrolü için zorunlu
- UI: yüksek kontrast, okunabilir tipografi, masaüstü ve mobil uyumlu

## 11) Teknik Mimari
- Next.js App Router (frontend + API routes)
- `/api/pdf`: DOJ PDF dosyalarını CORS için proxyleme
- `/api/translate`: Gemini çeviri çağrısı
- `/api/summarize`: Gemini özet çağrısı
- `pdfjs-dist`: istemci tarafında PDF render + metin çıkarma

## 12) Dış Bağımlılıklar
- DOJ PDF dosyaları (justice.gov)
- Google Gemini API

## 13) Riskler / Varsayımlar
- DOJ PDF’lerde taranmış görseller metin çıkarımını zorlaştırabilir
- Gemini API token limitleri uzun sayfalarda kısıt yaratabilir
- PDF listesi aralıkları `docs/links.md` güncellenmezse yeni dosyalar kaçabilir

## 14) Başarı Metrikleri
- PDF görüntüleme başarı oranı
- Çeviri/özet çağrısı hata oranı
- Kullanıcı başına ortalama sayfa çeviri sayısı
