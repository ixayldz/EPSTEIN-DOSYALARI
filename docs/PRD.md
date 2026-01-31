# PRD — EFTA Çeviri Masası

## 1. Amaç
DOJ Epstein disclosure PDF listesini veritabanı kullanmadan tarayan, orijinal PDF’yi solda, Türkçe çeviri ve özetini sağda gösteren bir web arayüzü sağlamak.

## 2. Hedef Kullanıcı
- İngilizce DOJ PDF belgelerini Türkçe okumak isteyen araştırmacılar
- Tek bir ekranda kaynak PDF ve çeviri/özet görmek isteyen kullanıcılar

## 3. Kapsam ve Temel Akışlar
1) Kullanıcı Data Set 1/2 seçer › PDF listesi DOJ sayfasından çekilir.
2) Kullanıcı PDF seçer › orijinal PDF sol panelde gösterilir.
3) Kullanıcı sayfa değiştirir › sayfa metni alınır.
4) “Sayfayı çevir” › Gemini 3.0 preview ile Türkçe çeviri sağ panelde görünür.
5) “Türkçe özeti çıkar” › Gemini 3.0 pro preview ile özet oluşturulur.
6) “PDF içinde arama” › PDF sayfaları taranır, sonuçlar listelenir, tıkla-sayfa atlama yapılır.

## 4. Fonksiyonel Gereksinimler
- DOJ sayfalarından PDF linklerini ve isimlerini canlı çekmek.
- PDF listesinde seçilen dosyayı orijinal linkiyle göstermek.
- Çift panel (orijinal/çeviri) görünümü sağlamak.
- Gemini ile çeviri ve özet API çağrısı yapmak.
- PDF içinde arama desteği.

## 5. Fonksiyonel Olmayan Gereksinimler
- Veritabanı kullanılmayacak.
- Yanıtlar sayfa bazlı işlenecek (performans kontrolü).
- UI: yüksek kontrast, okunabilir tipografi, masaüstü ve mobil uyumluluk.

## 6. Teknik Mimari
- Next.js App Router (frontend + API routes)
- API route: `/api/disclosures` DOJ sayfalarını tarar.
- API route: `/api/translate` Gemini çeviri çağrısı.
- API route: `/api/summarize` Gemini özet çağrısı.
- PDF render + metin çıkarma: `pdfjs-dist` (istemci tarafında)

## 7. Dış Bağımlılıklar
- DOJ PDF liste sayfaları
- Google Gemini API (GEMINI_API_KEY)

## 8. Riskler / Varsayımlar
- DOJ sayfa HTML yapısı değişirse listeleme bozulabilir.
- Gemini API token limitleri uzun sayfalarda çeviri uzunluğunu kısıtlayabilir.
- PDF metin çıkarma kalitesi düşük taramalarda eksik olabilir.

## 9. Başarı Metrikleri
- İlk yüklemede liste ve PDF görüntüleme başarı oranı.
- Çeviri/özet çağrılarında hata oranı.
- Kullanıcı başına ortalama sayfa çeviri sayısı.

