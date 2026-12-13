# Karaköy FPS karşılaştırması

13 Aralık 2026. Aynı Karaköy yaklaşması, Apple M1 MacBook Air, Chrome 158, ANGLE Metal ve 1280 × 800. Her yapı için aynı yerel statik sunucu ayarlarıyla üç koşu alındı. Her koşuda 10 saniye ısınma ve 20 saniye ölçüm kullanıldı. Tablodaki FPS değerleri üç koşunun ortancası.

| Sürüm | Medyan FPS | En yavaş %1 FPS | Tepe üçgen | Eş açı | Ham ölçüm |
|---|---:|---:|---:|---|---|
| V1 | 62,5 | 62,5 | 58.387 | [Görüntü](screenshots/karakoy-fps-v1.png) | [JSON](karakoy-fps-v1.json) |
| V2 · düzeltme öncesi | 62,5 | 54,2 | 1.792.103 | [Görüntü](screenshots/karakoy-fps-v2-once.png) | [JSON](karakoy-fps-v2-once.json) |
| V2 · yerel düzeltme | 62,5 | 58,0 | 1.327.667 | [Görüntü](screenshots/karakoy-fps-v2-sonra.png) | [JSON](karakoy-fps-v2-sonra.json) |

Kamera dışında kalan uzak arazi ve binaları çizimden çıkarmak tepe üçgen sayısını %26 azalttı. V2’nin en yavaş %1 değeri 54,2’den 58,0 FPS’ye çıktı. V1 ile 4,5 FPS fark kaldı. Yerel V2 değişikliğinde 17 testin tamamı geçti. Fiziksel mobil ölçüm yapılmadı. Performans düzeltmesi canlı V2’ye alındı. Tablodaki sonuçlar yayın öncesi, aynı yerel sunucu koşullarında alınan ölçümlerdir.
