# MARTI · V1 ve V2 canlı iskele karşılaştırması

13 Aralık 2026, İstanbul saati. V1 `9042e9b`, V2 Pages `a127a32`, dünya verisi `6dac6d11a822c02b`. [Rubrik](rubric-method.md) · [V1](https://aatabarezz.github.io/marti-play/) · [V2](https://aatabarezz.github.io/marti-play-v2/)

## Canlı Karaköy FPS · yayın sonrası

13 Aralık 2026. Canlı V1 `9042e9b` ve canlı V2 `56d6551`. Aynı Karaköy kamera rotası, Apple M1 MacBook Air, Chrome 158, ANGLE Metal, 1280 × 800 ve DPR 1. Her sürümde 10 saniye ısınma sonrası üç kez 20 saniye ölçüldü. Tablodaki her değer üç koşunun ortancası. Uçuş kamerası ve ölçüm araçları sadece test oturumunda çalıştı.

| Sürüm | Medyan FPS | En yavaş %1 FPS | Eş açı |
|---|---:|---:|---|
| Canlı V1 | 62,5 | 54,2 | [Karaköy](screenshots/karakoy-fps-live-v1.png) |
| Canlı V2 | 62,5 | 47,8 | [Karaköy](screenshots/karakoy-fps-live-v2.png) |

En yavaş %1 sonucunda V1 6,4 FPS önde. Tam FPS rubriği ikinci rotayı ve fiziksel mobil cihazı kapsar. Canlı rubrik toplamı V1 için **32,5/80**, V2 için **53,5/80**. [Ham ölçümler](karakoy-fps-live.json)

## Yayın öncesi Karaköy karşılaştırması

**Canlı V1 32,5/80 · canlı V2 53,5/80 · V2 +21 puan.** Arayüz ve deneyim iki sürümde 11,25/15. V2’nin farkına en büyük katkı tarihî detaydan (+4,50), kod kalitesinden (+3,75) ve harita ile konumlardan (+3,50) geliyor.

| Eş Karaköy uçuşu | Medyan FPS | En yavaş %1 FPS |
|---|---:|---:|
| V1 yayın kopyası | 62,5 | 62,5 |
| V2 yayın kopyası | 62,5 | 54,2 |
| V2 yerel performans düzeltmesi | 62,5 | 58,0 |

Her sonuç aynı Mac ve tarayıcıda üç 20 saniyelik koşunun ortancası. Yerel V2 yavaş karelerde 3,8 FPS kazandı. V1 ile 4,5 FPS fark kaldı. Üç yapı da bu rotada masaüstü 4/4 eşiğini karşıladı. Kısa tek rota testi, iki rota ve fiziksel mobil ölçüm gerektiren FPS satırını tamamlamıyor. Bu nedenle canlı rubrik toplamı 80 ağırlık üzerinden kalıyor. Düzeltme canlı V2’ye alındı. Yukarıdaki 58,0 FPS sonucu yayın öncesi yerel ölçüme aittir.

[Eş açılar ve ham Karaköy ölçümleri](karakoy-fps.md)

## Rubrik puanları

Puanlar ham / ağırlıklı biçimde verilir. Bu turda iskele ve kıyı gözlemleri güncellendi. Diğer satırlar önceki değerlendirmeden devralındı. Fiziksel mobil ölçüm eksik olduğu için FPS satırı ve 100 üzerinden kesin toplam açık.

| Ölçüt | Ağırlık | V1 | V2 |
|---|---:|---:|---:|
| Kod kalitesi | 15 | 2 / 7,50 | 3 / 11,25 |
| Arayüz ve deneyim | 15 | 3 / 11,25 | 3 / 11,25 |
| Oynama performansı | 20 | Ölçülmedi | Ölçülmedi |
| Tarihî modeller ve detay | 18 | 1 / 4,50 | 2 / 9,00 |
| Harita ve konumlar | 14 | 2 / 7,00 | 3 / 10,50 |
| Rüzgâr | 3 | 0 / 0 | 3 / 2,25 |
| Deniz | 3 | 1 / 0,75 | 2 / 1,50 |
| Gündüz ve güneş | 2 | 0 / 0 | 3 / 1,50 |
| Gece ve ay | 2 | 0 / 0 | 3 / 1,50 |
| Bulutlar | 2 | 0 / 0 | 2 / 1,00 |
| Sis ve sis düdükleri | 3 | 1 / 0,75 | 2 / 1,50 |
| İstanbul silüeti | 3 | 1 / 0,75 | 3 / 2,25 |
| **Ölçülebilen toplam** | **80** | **32,5** | **53,5** |

V2 farkı **21 ağırlıklı puan**. Beş ayrı iskele özellikle Kadıköy’de kıyı boyunca yön bulmayı iyileştiriyor. Tarihî model satırı Ayasofya, Sultanahmet, Topkapı ve Haydarpaşa gibi ortak örnekleri de kapsıyor. İskele güncellemesi bu satırın tamamını bir üst kademeye taşımıyor. Harita satırında on bağımsız yatay konum ölçümü eksik. Eminönü cephesi yaklaşık ve Karaköy’de iskele ölçüsü işletmeci kaynağına dayanıyor. [Şehir Hatları Karaköy İskelesi](https://sehirhatlari.istanbul/tr/iskeleler/karakoy-29)

## Yanaşma

Önceki denetimde öncelik olan İDO yavaşlama düzeltmesi bu yayında yer alıyor. Önceki canlı doğrulamada Yenikapı ve Kadıköy’de son 60 saniyede 5 knot, son 10 saniyede 2,57 knot, yanaşmada sıfır hız ve iki durakta da 600 saniye sabit bekleme ölçüldü. Bu dağıtımın hareket ve tarife dosyaları önceki canlı V2 ile aynı. Bu turdaki canlı yanaşma kontrolü Karaköy Şehir Hatları vapurunu kapsıyor.

## Öncelik

İlk görsel öncelik, iskelelerin kıyıyla birleştiği cephe ve zemin. Vapur rıhtımda durduğunda alçak yaklaşmada özellikle Kadıköy Eski İskelesi’nin cephesi kısmen kapanıyor. Eminönü’nde dış cephe ölçülerini ve saçak oranlarını eş açılı dış referansla doğrulamak gerekiyor. Sonraki doğrulama önceliği fiziksel mobil FPS.

## Aynı sahnelerde masaüstü FPS

Apple M1 MacBook Air, Chrome, ANGLE Metal, 1280 × 800 ve DPR 1. Aynı iki rota için bu turda 10 saniye ısınma ve tek 20 saniyelik kayıt alındı. Hücreler medyan FPS / en yavaş %1 ortalamasına karşılık gelen FPS biçiminde. Bu kısa kontrol, önceki tam masaüstü ölçümü ve fiziksel mobil ölçüm gereksinimiyle birlikte okunmalı.

| Sahne | V1 | V2 | Eş açı |
|---|---:|---:|---|
| Sarayburnu | 62,5 / 62,5 | 62,5 / 58,0 | [V1](screenshots/V1-sarayburnu-matched.png) · [V2](screenshots/V2-sarayburnu-matched.png) |
| Karaköy | 62,5 / 62,5 | 62,5 / 45,1 | [V1](screenshots/V1-karakoy-matched.png) · [V2](screenshots/V2-karakoy-matched.png) |

Her iki sürüm iki sahnede 62,5 medyan FPS verdi. V2’de en belirgin fark Karaköy’ün yavaş karelerinde görüldü. En yavaş %1 değeri V1’de 62,5 FPS, V2’de 45,1 FPS.

[Ölçüm kaydı](desktop-fps.json) · [Tekrar ölçüm betiği](replay-fps-smoke.cjs)

## Canlı iskele görüntüleri

- **Kadıköy Eski** · [Gündüz](screenshots/kadikoy-eski-pier-day.png) · [Gece](screenshots/kadikoy-eski-pier-night.png)
- **Kadıköy Yeni** · [Gündüz](screenshots/kadikoy-yeni-pier-day.png) · [Gece](screenshots/kadikoy-yeni-pier-night.png)
- **Kadıköy İDO** · [Gündüz](screenshots/kadikoy-ido-pier-day.png) · [Gece](screenshots/kadikoy-ido-pier-night.png)
- **Karaköy** · [Gündüz](screenshots/karakoy-iskele-pier-day.png) · [Gece](screenshots/karakoy-iskele-pier-night.png)
- **Eminönü** · [Gündüz](screenshots/eminonu-iskele-pier-day.png) · [Gece](screenshots/eminonu-iskele-pier-night.png)

Beş yaklaşımın tamamında gündüz ve gece modu çalıştı. Karaköy’de vapur yanaşma noktasında sıfır hızda görüldü.
