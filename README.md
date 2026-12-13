# Derviş CV — Ücretsiz, Sunucusuz & ATS Uyumlu CV Oluşturucu

![Derviş CV Kapak](assets/cover.png)

> **Canlı Kullan (Kurulum Gerektirmez):** https://koddervisi.github.io/dervis-cv/

20 dakika CV yazdırıp indirme tuşunda kredi kartı ve otomatik abonelik isteyen sitelere karşı geliştirilmiş **%100 tarayıcı içi, sunucusuz, üyeliksiz, filigransız ve açık kaynak (0 TL)** ATS uyumlu vektörel PDF CV oluşturucu.

## Neden Derviş CV?

- **Gerçek Vektörel PDF (`@react-pdf/renderer`):** Gömülü `IBM Plex Sans`, `IBM Plex Serif` ve `IBM Plex Mono` TTF fontlarıyla tüm Türkçe karakterler (`ğ, ü, ş, ı, ö, ç, İ, Ğ, Ş, Ü, Ö, Ç`) seçilebilir metin olarak dışa aktarılır — ekran görüntüsü değil, ATS sistemlerinin %100 okuyabildiği temiz PDF üretir.
- **Canlı ATS Sağlık Skoru (0–100):** İletişim bilgisi, ölçülebilir metrikler, özet uzunluğu, bölüm doluluğu ve A4 sayfa taşma tahmini anlık puanlanır.
- **3 ATS Uyumlu Şablon:** Klasik ATS, Editoryal ve Minimal Teknik arasında tek tıkla geçiş.
- **Sürükle-Bırak Bölüm Sıralama:** Bölümleri ve maddeleri sürükleyerek veya ok butonlarıyla düzenle.
- **%100 Gizlilik (Sunucu Yok):** Verilerin cihazından dışarı çıkmaz. Tüm değişiklikler `localStorage` içine otomatik kaydedilir; dilediğin zaman JSON yedeği indirip geri yükleyebilirsin.
- **TR / EN Desteği:** Tek tıkla CV başlıklarını Türkçe ↔ İngilizce arasında değiştir.

## Bilgisayarında Nasıl Çalıştırırsın?

Gereksinim: **Node.js 18+**

```bash
# 1. Repoyu indir
git clone https://github.com/koddervisi/dervis-cv.git
cd dervis-cv

# 2. Bağımlılıkları kur
npm install

# 3. Geliştirme sunucusunu başlat
npm run dev
```

Terminalde görünen yerel adresi (varsayılan: `http://localhost:5173`) tarayıcında açman yeterli.

## Derleme ve Doğrulama

```bash
# Production paketi üret (dist/)
npm run build

# Üretilen paketi yerel önizle
npm run preview

# Vektörel PDF ve Türkçe karakter doğrulamasını çalıştır
npm run verify
```

## Lisans

MIT — dilediğin gibi kullan, değiştir ve paylaş.
