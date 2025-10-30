# CrackerMain Log Extractor - Web Version

Modern ve profesyonel tasarımlı web tabanlı log ayıklayıcı uygulaması. TXT dosyalarından belirli servislere ait hesapları (kullanıcıadı:şifre veya eposta:şifre formatında) otomatik olarak ayıklar.

## Özellikler

- 🎨 Modern ve responsive web arayüzü
- 📁 Drag & drop dosya yükleme
- 🔍 Özel arama terimi ile ayıklama
- ⚡ Otomatik servis ayıklama (Microsoft, Netflix, Google, vb.)
- 📊 Gerçek zamanlı ilerleme çubuğu
- 📱 Mobil uyumlu tasarım
- 💾 Sonuçları indirme ve kopyalama
- 🌙 Dark theme tasarım

## Kullanım

1. `index.html` dosyasını web tarayıcınızda açın
2. TXT dosyasını sürükleyip bırakın veya "Dosya Seç" butonuna tıklayın
3. Arama çevresini ayarlayın (1-10 satır)
4. İstediğiniz servisi seçin veya özel arama yapın
5. Sonuçları görüntüleyin, indirin veya kopyalayın

## Desteklenen Servisler

- Microsoft (microsoft.com)
- Netflix (netflix.com)
- Google (gmail.com)
- Facebook (facebook.com)
- Instagram (instagram.com)
- Twitter (twitter.com)
- Discord (discord.com)
- Steam (steam.com)
- Spotify (spotify.com)
- Amazon (amazon.com)
- PayPal (paypal.com)
- GitHub (github.com)
- LinkedIn (linkedin.com)
- YouTube (youtube.com)
- TikTok (tiktok.com)

## Teknik Detaylar

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Tasarım**: Modern dark theme, responsive layout
- **Dosya İşleme**: Client-side file processing
- **Animasyonlar**: CSS transitions ve JavaScript animations
- **Tarayıcı Desteği**: Modern tarayıcılar (Chrome, Firefox, Safari, Edge)

## Dosya Yapısı

```
site/
├── index.html      # Ana HTML dosyası
├── styles.css      # CSS stilleri
├── script.js       # JavaScript fonksiyonları
└── README.md       # Bu dosya
```

## Nasıl Çalışır

1. **Dosya Yükleme**: TXT dosyası tarayıcıda okunur
2. **Metin İşleme**: Dosya içeriği satır satır analiz edilir
3. **Credential Extraction**: Username:password formatındaki hesaplar bulunur
4. **Servis Eşleştirme**: Belirtilen servis adına göre hesaplar filtrelenir
5. **Sonuç Gösterimi**: Bulunan hesaplar kategorize edilerek gösterilir

## Güvenlik

- Tüm işlemler client-side gerçekleşir
- Dosyalar sunucuya gönderilmez
- Veriler tarayıcıda kalır
- İşlem tamamlandıktan sonra dosya içeriği bellekte tutulur

## Geliştirme

Bu web versiyonu, orijinal Python GUI uygulamasının tüm özelliklerini modern web teknolojileri ile sunar. Responsive tasarım sayesinde hem masaüstü hem de mobil cihazlarda mükemmel çalışır.

